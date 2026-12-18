(() => {
  'use strict';

  function sanitizeName(raw) {
    return String(raw || '')
      .replace(/[\r\n\t]+/g, ' ')
      .trim()
      .slice(0, 12) || '플레이어';
  }

  function sanitizeRoomCode(raw) {
    return String(raw || '')
      .replace(/[^0-9]/g, '')
      .slice(0, 4);
  }

  function generateRoomCode() {
    return String(Math.floor(1000 + Math.random() * 9000));
  }

  function generatePlayerId() {
    return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  class BattleManager {
    constructor() {
      this.client = null;
      this.channel = null;
      this.callbacks = {};

      this.playerId = generatePlayerId();
      this.nickname = '플레이어';
      this.roomCode = '';
      this.isHost = false;
      this.joinedAt = 0;

      // idle | connecting | waiting | countdown | playing | spectating | finished
      this.phase = 'idle';
      this.matchId = 0;
      this.myState = this.createEmptyPlayerState();
      this.opponent = null; // { id, nickname, floors, combo, maxCombo, status, reason, rematchReady }
      this.rematchReady = false;
      this.countdownTimer = null;
      this.heartbeatTimer = null;
    }

    createEmptyPlayerState() {
      return {
        floors: 0,
        combo: 0,
        maxCombo: 0,
        perfectCount: 0,
        status: 'alive', // alive | out
        reason: '',
      };
    }

    setCallbacks(cbs) {
      this.callbacks = cbs || {};
    }

    emit(name, payload) {
      if (typeof this.callbacks[name] === 'function') {
        this.callbacks[name](payload);
      }
    }

    getConfig() {
      const cfg = window.APP_CONFIG || {};
      const url = String(cfg.SUPABASE_URL || '').trim().replace(/\/+$/, '');
      const key = String(cfg.SUPABASE_ANON_KEY || '').trim();
      return { url, key };
    }

    isAvailable() {
      const { url, key } = this.getConfig();
      return Boolean(url && key && window.supabase && typeof window.supabase.createClient === 'function');
    }

    ensureClient() {
      if (this.client) return this.client;
      const { url, key } = this.getConfig();
      if (!url || !key) {
        throw new Error('온라인 서버(Supabase) 설정이 연결되지 않았습니다.');
      }
      if (!window.supabase || typeof window.supabase.createClient !== 'function') {
        throw new Error('실시간 통신 라이브러리 로드에 실패했습니다. 새로고침 후 다시 시도해 주세요.');
      }
      this.client = window.supabase.createClient(url, key, {
        realtime: {
          params: { eventsPerSecond: 15 },
        },
      });
      return this.client;
    }

    getInviteUrl() {
      try {
        const u = new URL(window.location.href);
        u.searchParams.set('room', this.roomCode);
        return u.toString();
      } catch {
        return `${window.location.origin}${window.location.pathname}?room=${this.roomCode}`;
      }
    }

    async createRoom(nickname) {
      const code = generateRoomCode();
      return this.joinRoom(code, nickname, true);
    }

    async joinRoom(rawCode, nickname, asHost = false) {
      const code = sanitizeRoomCode(rawCode);
      if (code.length !== 4) {
        throw new Error('4자리 숫자 방 코드를 입력해 주세요.');
      }

      await this.leaveRoom(false);

      const client = this.ensureClient();
      this.nickname = sanitizeName(nickname);
      this.roomCode = code;
      this.isHost = asHost;
      this.joinedAt = Date.now();
      this.phase = 'connecting';
      this.opponent = null;
      this.rematchReady = false;
      this.myState = this.createEmptyPlayerState();

      if (window.rankingService) {
        window.rankingService.saveNickname(this.nickname);
      }

      const topic = `apartment-battle-${code}`;
      const channel = client.channel(topic, {
        config: {
          broadcast: { self: false },
          presence: { key: this.playerId },
        },
      });
      this.channel = channel;

      channel
        .on('presence', { event: 'sync' }, () => this.handlePresenceSync())
        .on('presence', { event: 'leave' }, ({ key }) => this.handlePresenceLeave(key))
        .on('broadcast', { event: 'match_start' }, ({ payload }) => this.handleMatchStart(payload))
        .on('broadcast', { event: 'player_update' }, ({ payload }) => this.handlePlayerUpdate(payload))
        .on('broadcast', { event: 'rematch_vote' }, ({ payload }) => this.handleRematchVote(payload))
        .on('broadcast', { event: 'room_full_reject' }, ({ payload }) => {
          if (payload && payload.targetId === this.playerId) {
            this.leaveRoom(false);
            this.emit('onError', '이미 2명이 대결 중인 방입니다. 다른 코드를 입력해 주세요.');
          }
        });

      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          reject(new Error('방 연결 시간이 초과되었습니다. 네트워크를 확인해 주세요.'));
        }, 9000);

        channel.subscribe(async (status, err) => {
          if (status === 'SUBSCRIBED') {
            clearTimeout(timeout);
            try {
              await channel.track({
                id: this.playerId,
                nickname: this.nickname,
                isHost: this.isHost,
                joinedAt: this.joinedAt,
              });
              this.phase = 'waiting';
              this.emit('onRoomJoined', {
                roomCode: this.roomCode,
                isHost: this.isHost,
                inviteUrl: this.getInviteUrl(),
              });
              this.handlePresenceSync();
              resolve();
            } catch (trackErr) {
              reject(trackErr);
            }
          } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
            clearTimeout(timeout);
            reject(err || new Error('실시간 방 연결에 실패했습니다.'));
          }
        });
      });
    }

    handlePresenceSync() {
      if (!this.channel) return;
      const state = this.channel.presenceState();
      const players = [];

      Object.keys(state).forEach((key) => {
        const entries = state[key];
        if (Array.isArray(entries) && entries.length > 0) {
          players.push(entries[0]);
        }
      });

      players.sort((a, b) => {
        if ((a.joinedAt || 0) !== (b.joinedAt || 0)) {
          return (a.joinedAt || 0) - (b.joinedAt || 0);
        }
        return String(a.id).localeCompare(String(b.id));
      });

      // 방 인원 2명 초과 방지
      if (players.length > 2) {
        const myRank = players.findIndex((p) => p.id === this.playerId);
        if (myRank >= 2) {
          this.leaveRoom(false);
          this.emit('onError', '이미 2명이 접속 중인 방입니다. 새 방을 만들어 주세요.');
          return;
        }
      }

      // 가장 먼저 들어온 사람이 방장 권한을 가짐 (방장 이탈 시 자동 위임)
      if (players.length > 0) {
        this.isHost = players[0].id === this.playerId;
      }

      const other = players.find((p) => p.id !== this.playerId) || null;
      if (other) {
        if (!this.opponent || this.opponent.id !== other.id) {
          this.opponent = {
            id: other.id,
            nickname: sanitizeName(other.nickname),
            floors: 0,
            combo: 0,
            maxCombo: 0,
            status: 'alive',
            reason: '',
            rematchReady: false,
          };
        } else {
          this.opponent.nickname = sanitizeName(other.nickname);
        }
      } else if (this.phase === 'waiting') {
        this.opponent = null;
      }

      this.emit('onLobbyUpdate', {
        roomCode: this.roomCode,
        isHost: this.isHost,
        myNickname: this.nickname,
        opponent: this.opponent,
        readyToStart: Boolean(this.opponent),
      });
    }

    handlePresenceLeave(leftKey) {
      if (!this.opponent || this.opponent.id !== leftKey) return;

      if (this.phase === 'playing' || this.phase === 'spectating' || this.phase === 'countdown') {
        this.clearTimers();
        this.phase = 'finished';
        this.opponent.status = 'out';
        this.opponent.reason = 'disconnect';
        this.emit('onBattleFinish', {
          outcome: 'win',
          subtitle: '상대방이 대결에서 나갔습니다!',
          myState: { ...this.myState },
          opponent: { ...this.opponent },
          myNickname: this.nickname,
        });
      } else {
        this.opponent = null;
        this.rematchReady = false;
        this.emit('onLobbyUpdate', {
          roomCode: this.roomCode,
          isHost: this.isHost,
          myNickname: this.nickname,
          opponent: null,
          readyToStart: false,
        });
        if (this.phase === 'finished') {
          this.emit('onOpponentLeftAfterMatch');
        }
      }
    }

    requestStartMatch() {
      if (!this.channel || !this.opponent) return;
      const matchId = Date.now();
      const startAt = Date.now() + 3100;
      const payload = { matchId, startAt, hostId: this.playerId };

      this.channel.send({
        type: 'broadcast',
        event: 'match_start',
        payload,
      });

      this.handleMatchStart(payload);
    }

    handleMatchStart(payload) {
      if (!payload || !this.opponent) return;
      if (this.matchId === payload.matchId && (this.phase === 'countdown' || this.phase === 'playing')) {
        return;
      }

      this.clearTimers();
      this.matchId = payload.matchId;
      this.phase = 'countdown';
      this.rematchReady = false;
      this.myState = this.createEmptyPlayerState();
      this.opponent.floors = 0;
      this.opponent.combo = 0;
      this.opponent.maxCombo = 0;
      this.opponent.status = 'alive';
      this.opponent.reason = '';
      this.opponent.rematchReady = false;

      let count = 3;
      this.emit('onCountdown', { count, opponent: { ...this.opponent } });

      this.countdownTimer = setInterval(() => {
        count -= 1;
        if (count > 0) {
          this.emit('onCountdown', { count, opponent: { ...this.opponent } });
        } else {
          this.clearTimers();
          this.phase = 'playing';
          this.emit('onBattleBegin', {
            myNickname: this.nickname,
            opponent: { ...this.opponent },
          });
          this.broadcastState();
          // 혹시 패킷 누락을 대비해 2초마다 상태 동기화
          this.heartbeatTimer = setInterval(() => {
            if (this.phase === 'playing' || this.phase === 'spectating') {
              this.broadcastState();
            }
          }, 2000);
        }
      }, 900);
    }

    broadcastState() {
      if (!this.channel) return;
      this.channel.send({
        type: 'broadcast',
        event: 'player_update',
        payload: {
          matchId: this.matchId,
          playerId: this.playerId,
          nickname: this.nickname,
          floors: this.myState.floors,
          combo: this.myState.combo,
          maxCombo: this.myState.maxCombo,
          status: this.myState.status,
          reason: this.myState.reason,
        },
      });
    }

    reportMyProgress({ floors, combo, maxCombo, perfectCount }) {
      if (this.phase !== 'playing') return;
      this.myState.floors = floors;
      this.myState.combo = combo;
      this.myState.maxCombo = maxCombo;
      this.myState.perfectCount = perfectCount;

      this.broadcastState();
      this.emit('onStateSync', {
        myState: { ...this.myState },
        opponent: this.opponent ? { ...this.opponent } : null,
      });
      this.evaluateSurvival();
    }

    reportMyOut({ floors, maxCombo, perfectCount, reason }) {
      if (this.phase !== 'playing') return;
      this.myState.floors = floors;
      this.myState.combo = 0;
      this.myState.maxCombo = maxCombo;
      this.myState.perfectCount = perfectCount;
      this.myState.status = 'out';
      this.myState.reason = reason || 'miss';

      this.broadcastState();
      this.emit('onStateSync', {
        myState: { ...this.myState },
        opponent: this.opponent ? { ...this.opponent } : null,
      });

      const resolved = this.evaluateSurvival();
      if (!resolved) {
        // 상대가 아직 살아있고 내 층수 이하인 경우: 관전 대기
        this.phase = 'spectating';
        this.emit('onSpectating', {
          myState: { ...this.myState },
          opponent: this.opponent ? { ...this.opponent } : null,
        });
      }
    }

    handlePlayerUpdate(payload) {
      if (!payload || payload.playerId === this.playerId) return;
      if (payload.matchId && this.matchId && payload.matchId !== this.matchId) return;
      if (!this.opponent) return;

      this.opponent.nickname = sanitizeName(payload.nickname || this.opponent.nickname);
      this.opponent.floors = Number(payload.floors || 0);
      this.opponent.combo = Number(payload.combo || 0);
      this.opponent.maxCombo = Number(payload.maxCombo || 0);
      this.opponent.status = payload.status === 'out' ? 'out' : 'alive';
      this.opponent.reason = payload.reason || '';

      this.emit('onStateSync', {
        myState: { ...this.myState },
        opponent: { ...this.opponent },
      });

      if (this.phase === 'playing' || this.phase === 'spectating') {
        this.evaluateSurvival();
      }
    }

    // 규칙 1번: 서바이벌 승패 판정
    evaluateSurvival() {
      if (!this.opponent) return false;
      if (this.phase === 'finished') return true;

      const meOut = this.myState.status === 'out';
      const oppOut = this.opponent.status === 'out';
      const myF = this.myState.floors;
      const oppF = this.opponent.floors;

      // Case 1: 상대는 탈락, 나는 생존 중이고 이미 상대 층수를 넘김 → 즉시 승리!
      if (oppOut && !meOut && myF > oppF) {
        this.finishMatch('win', `상대가 ${oppF}층에서 탈락! 더 높은 층을 쌓아 승리했습니다!`);
        return true;
      }

      // Case 2: 나는 탈락, 상대는 생존 중이고 이미 내 층수를 넘김 → 즉시 패배!
      if (meOut && !oppOut && oppF > myF) {
        this.finishMatch('lose', `상대가 ${oppF}층에 도달하며 역전했습니다.`);
        return true;
      }

      // Case 3: 둘 다 탈락 → 최종 층수 비교, 동점이면 최대 콤보 비교
      if (meOut && oppOut) {
        if (myF > oppF) {
          this.finishMatch('win', `최종 ${myF}층 vs ${oppF}층으로 승리했습니다!`);
        } else if (oppF > myF) {
          this.finishMatch('lose', `최종 ${myF}층 vs ${oppF}층으로 아쉽게 패배했습니다.`);
        } else if (this.myState.maxCombo > this.opponent.maxCombo) {
          this.finishMatch('win', `${myF}층 동점! 최대 콤보(${this.myState.maxCombo}회 vs ${this.opponent.maxCombo}회)로 승리!`);
        } else if (this.opponent.maxCombo > this.myState.maxCombo) {
          this.finishMatch('lose', `${myF}층 동점! 최대 콤보(${this.myState.maxCombo}회 vs ${this.opponent.maxCombo}회) 차이로 패배!`);
        } else {
          this.finishMatch('draw', `${myF}층 · 콤보까지 완벽한 무승부입니다!`);
        }
        return true;
      }

      return false;
    }

    finishMatch(outcome, subtitle) {
      this.clearTimers();
      this.phase = 'finished';
      this.rematchReady = false;
      if (this.opponent) this.opponent.rematchReady = false;

      this.emit('onBattleFinish', {
        outcome,
        subtitle,
        myState: { ...this.myState },
        opponent: this.opponent ? { ...this.opponent } : null,
        myNickname: this.nickname,
      });
    }

    requestRematch() {
      if (!this.channel || !this.opponent || this.phase !== 'finished') return;
      this.rematchReady = true;
      this.channel.send({
        type: 'broadcast',
        event: 'rematch_vote',
        payload: { playerId: this.playerId, ready: true },
      });

      this.emit('onRematchUpdate', {
        myReady: this.rematchReady,
        oppReady: Boolean(this.opponent.rematchReady),
      });

      if (this.rematchReady && this.opponent.rematchReady && this.isHost) {
        this.requestStartMatch();
      }
    }

    handleRematchVote(payload) {
      if (!payload || payload.playerId === this.playerId || !this.opponent) return;
      this.opponent.rematchReady = Boolean(payload.ready);
      this.emit('onRematchUpdate', {
        myReady: this.rematchReady,
        oppReady: this.opponent.rematchReady,
      });

      if (this.rematchReady && this.opponent.rematchReady && this.isHost) {
        this.requestStartMatch();
      }
    }

    clearTimers() {
      if (this.countdownTimer) {
        clearInterval(this.countdownTimer);
        this.countdownTimer = null;
      }
      if (this.heartbeatTimer) {
        clearInterval(this.heartbeatTimer);
        this.heartbeatTimer = null;
      }
    }

    async leaveRoom(notify = true) {
      this.clearTimers();
      if (this.channel) {
        try {
          await this.channel.untrack();
        } catch {
          // ignore
        }
        try {
          if (this.client) {
            await this.client.removeChannel(this.channel);
          }
        } catch {
          // ignore
        }
        this.channel = null;
      }
      this.roomCode = '';
      this.opponent = null;
      this.phase = 'idle';
      this.rematchReady = false;
      this.myState = this.createEmptyPlayerState();

      if (notify) {
        this.emit('onRoomLeft');
      }
    }
  }

  window.battleManager = new BattleManager();
})();
