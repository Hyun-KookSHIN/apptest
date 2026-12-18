(() => {
  'use strict';

  const LOCAL_RANK_KEY = 'apartment_stack_local_rankings_v1';
  const LAST_NICKNAME_KEY = 'apartment_stack_last_nickname_v1';
  const MAX_RANKINGS = 20;

  function safeGet(key, fallback = null) {
    try {
      const val = window.localStorage.getItem(key);
      return val !== null ? val : fallback;
    } catch {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // ignore storage errors
    }
  }

  function sanitizeNickname(raw) {
    return String(raw || '')
      .replace(/[\r\n\t]+/g, ' ')
      .trim()
      .slice(0, 12);
  }

  function sortRankings(list) {
    return [...list].sort((a, b) => {
      if (b.floors !== a.floors) return b.floors - a.floors;
      if ((b.max_combo || 0) !== (a.max_combo || 0)) return (b.max_combo || 0) - (a.max_combo || 0);
      return new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
    });
  }

  function loadLocalRankings() {
    try {
      const parsed = JSON.parse(safeGet(LOCAL_RANK_KEY, '[]'));
      if (!Array.isArray(parsed)) return [];
      return sortRankings(parsed).slice(0, MAX_RANKINGS);
    } catch {
      return [];
    }
  }

  function saveLocalRanking(entry) {
    const list = loadLocalRankings();
    list.push(entry);
    const sorted = sortRankings(list).slice(0, MAX_RANKINGS);
    safeSet(LOCAL_RANK_KEY, JSON.stringify(sorted));
    return sorted;
  }

  class RankingService {
    constructor() {
      this.lastSubmittedId = null;
    }

    getConfig() {
      const cfg = window.APP_CONFIG || {};
      const url = String(cfg.SUPABASE_URL || '').trim().replace(/\/+$/, '');
      const key = String(cfg.SUPABASE_ANON_KEY || '').trim();
      return { url, key };
    }

    isOnlineConfigured() {
      const { url, key } = this.getConfig();
      return Boolean(url && key);
    }

    buildHeaders(key, extra = {}) {
      const headers = { apikey: key, ...extra };
      // 레거시 JWT 기반 anon 키(eyJ...)일 때만 Authorization 헤더 포함
      // 최신 sb_publishable_ 키는 JWT가 아니므로 apikey 헤더만 전송해야 401 오류가 나지 않음
      if (key.startsWith('eyJ')) {
        headers.Authorization = `Bearer ${key}`;
      }
      return headers;
    }

    getSavedNickname() {
      return safeGet(LAST_NICKNAME_KEY, '') || '';
    }

    saveNickname(name) {
      safeSet(LAST_NICKNAME_KEY, sanitizeNickname(name));
    }

    async fetchTopRankings(limit = MAX_RANKINGS) {
      if (!this.isOnlineConfigured()) {
        return {
          mode: 'local',
          items: loadLocalRankings().slice(0, limit),
          error: null,
        };
      }

      const { url, key } = this.getConfig();
      const endpoint =
        `${url}/rest/v1/rankings` +
        `?select=id,nickname,floors,max_combo,perfect_count,created_at` +
        `&order=floors.desc,max_combo.desc,created_at.asc` +
        `&limit=${limit}`;

      try {
        const res = await fetch(endpoint, {
          method: 'GET',
          headers: this.buildHeaders(key, {
            Accept: 'application/json',
          }),
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const data = await res.json();
        return {
          mode: 'online',
          items: Array.isArray(data) ? data : [],
          error: null,
        };
      } catch (err) {
        return {
          mode: 'local-fallback',
          items: loadLocalRankings().slice(0, limit),
          error: err instanceof Error ? err.message : '네트워크 오류',
        };
      }
    }

    async submitScore({ nickname, floors, maxCombo, perfectCount }) {
      const cleanName = sanitizeNickname(nickname);
      if (!cleanName) {
        throw new Error('닉네임을 입력해 주세요 (1~12자).');
      }
      if (!Number.isFinite(floors) || floors < 1) {
        throw new Error('1층 이상 쌓아야 랭킹에 등록할 수 있습니다.');
      }

      this.saveNickname(cleanName);

      const safeFloors = Math.min(300, Math.floor(floors));
      const safeCombo = Math.min(safeFloors, Math.max(0, Math.floor(maxCombo || 0)));
      const safePerfect = Math.min(safeFloors, Math.max(0, Math.floor(perfectCount || 0)));

      const localEntry = {
        id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        nickname: cleanName,
        floors: safeFloors,
        max_combo: safeCombo,
        perfect_count: safePerfect,
        created_at: new Date().toISOString(),
      };

      // 로컬에도 항상 백업 저장
      const localList = saveLocalRanking(localEntry);

      if (!this.isOnlineConfigured()) {
        this.lastSubmittedId = localEntry.id;
        const rank = localList.findIndex((item) => item.id === localEntry.id) + 1;
        return {
          mode: 'local',
          entry: localEntry,
          rank: rank > 0 ? rank : null,
        };
      }

      const { url, key } = this.getConfig();
      const res = await fetch(`${url}/rest/v1/rankings`, {
        method: 'POST',
        headers: this.buildHeaders(key, {
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        }),
        body: JSON.stringify({
          nickname: cleanName,
          floors: safeFloors,
          max_combo: safeCombo,
          perfect_count: safePerfect,
        }),
      });

      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`온라인 등록 실패 (${res.status})${text ? `: ${text.slice(0, 80)}` : ''}`);
      }

      const inserted = await res.json();
      const saved = Array.isArray(inserted) && inserted[0] ? inserted[0] : localEntry;
      this.lastSubmittedId = saved.id;

      // 내 순위 확인
      const top = await this.fetchTopRankings(MAX_RANKINGS);
      const rank = top.items.findIndex((item) => item.id === saved.id) + 1;

      return {
        mode: 'online',
        entry: saved,
        rank: rank > 0 ? rank : null,
      };
    }
  }

  window.rankingService = new RankingService();
})();
