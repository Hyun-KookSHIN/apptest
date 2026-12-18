(() => {
  'use strict';

  // ===== DOM 요소 =====
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  const rankingHudBtn = document.getElementById('rankingHudBtn');
  const bestScoreText = document.getElementById('bestScoreText');
  const currentFloorText = document.getElementById('currentFloorText');
  const timerWrap = document.getElementById('timerWrap');
  const timerFill = document.getElementById('timerFill');
  const timerText = document.getElementById('timerText');
  const comboBadge = document.getElementById('comboBadge');
  const bgmToggleBtn = document.getElementById('bgmToggleBtn');
  const bgmIcon = document.getElementById('bgmIcon');
  const soundToggleBtn = document.getElementById('soundToggleBtn');
  const soundIcon = document.getElementById('soundIcon');
  const quitBtn = document.getElementById('quitBtn');

  const startOverlay = document.getElementById('startOverlay');
  const startBtn = document.getElementById('startBtn');
  const startBattleBtn = document.getElementById('startBattleBtn');
  const startRankBtn = document.getElementById('startRankBtn');
  const startQuitBtn = document.getElementById('startQuitBtn');
  const startBestHint = document.getElementById('startBestHint');
  const startBestVal = document.getElementById('startBestVal');

  const gameOverOverlay = document.getElementById('gameOverOverlay');
  const gameOverTitle = document.getElementById('gameOverTitle');
  const newRecordBadge = document.getElementById('newRecordBadge');
  const rankBadge = document.getElementById('rankBadge');
  const finalFloorText = document.getElementById('finalFloorText');
  const overBestText = document.getElementById('overBestText');
  const maxComboText = document.getElementById('maxComboText');
  const perfectCountText = document.getElementById('perfectCountText');
  const rankSubmitBox = document.getElementById('rankSubmitBox');
  const nicknameInput = document.getElementById('nicknameInput');
  const submitRankBtn = document.getElementById('submitRankBtn');
  const rankSubmitMsg = document.getElementById('rankSubmitMsg');
  const restartBtn = document.getElementById('restartBtn');
  const overRankBtn = document.getElementById('overRankBtn');
  const overQuitBtn = document.getElementById('overQuitBtn');
  const playHint = document.getElementById('playHint');

  const quitOverlay = document.getElementById('quitOverlay');
  const resumeBtn = document.getElementById('resumeBtn');
  const toMenuBtn = document.getElementById('toMenuBtn');
  const confirmQuitBtn = document.getElementById('confirmQuitBtn');

  const closedOverlay = document.getElementById('closedOverlay');
  const reopenBtn = document.getElementById('reopenBtn');

  const rankingOverlay = document.getElementById('rankingOverlay');
  const rankModeBadge = document.getElementById('rankModeBadge');
  const rankingStatus = document.getElementById('rankingStatus');
  const rankingList = document.getElementById('rankingList');
  const rankRefreshBtn = document.getElementById('rankRefreshBtn');
  const rankCloseBtn = document.getElementById('rankCloseBtn');
  const rankBackBtn = document.getElementById('rankBackBtn');

  // 1:1 실시간 대결 DOM 요소
  const battleHudBar = document.getElementById('battleHudBar');
  const battleMeName = document.getElementById('battleMeName');
  const battleMeFloor = document.getElementById('battleMeFloor');
  const battleDiffBadge = document.getElementById('battleDiffBadge');
  const battleOppPill = document.getElementById('battleOppPill');
  const battleOppName = document.getElementById('battleOppName');
  const battleOppFloor = document.getElementById('battleOppFloor');
  const battleOppState = document.getElementById('battleOppState');
  const battleLiveBanner = document.getElementById('battleLiveBanner');

  const battleLobbyOverlay = document.getElementById('battleLobbyOverlay');
  const battleEntryView = document.getElementById('battleEntryView');
  const battleNicknameInput = document.getElementById('battleNicknameInput');
  const createRoomBtn = document.getElementById('createRoomBtn');
  const roomCodeInput = document.getElementById('roomCodeInput');
  const joinRoomBtn = document.getElementById('joinRoomBtn');
  const battleErrorMsg = document.getElementById('battleErrorMsg');
  const battleLobbyCloseBtn = document.getElementById('battleLobbyCloseBtn');

  const battleWaitView = document.getElementById('battleWaitView');
  const waitRoomCode = document.getElementById('waitRoomCode');
  const copyInviteBtn = document.getElementById('copyInviteBtn');
  const waitMeName = document.getElementById('waitMeName');
  const waitOppCard = document.getElementById('waitOppCard');
  const waitOppName = document.getElementById('waitOppName');
  const waitOppStatus = document.getElementById('waitOppStatus');
  const waitHintText = document.getElementById('waitHintText');
  const battleStartMatchBtn = document.getElementById('battleStartMatchBtn');
  const leaveRoomBtn = document.getElementById('leaveRoomBtn');

  const battleCountdownOverlay = document.getElementById('battleCountdownOverlay');
  const countdownVsLabel = document.getElementById('countdownVsLabel');
  const countdownNumber = document.getElementById('countdownNumber');

  const battleSpectateOverlay = document.getElementById('battleSpectateOverlay');
  const spectateSummaryText = document.getElementById('spectateSummaryText');
  const spectateMyFloor = document.getElementById('spectateMyFloor');
  const spectateOppLabel = document.getElementById('spectateOppLabel');
  const spectateOppFloor = document.getElementById('spectateOppFloor');
  const spectateLeaveBtn = document.getElementById('spectateLeaveBtn');

  const battleResultOverlay = document.getElementById('battleResultOverlay');
  const battleOutcomeTitle = document.getElementById('battleOutcomeTitle');
  const battleOutcomeSub = document.getElementById('battleOutcomeSub');
  const resultMyBox = document.getElementById('resultMyBox');
  const resultMyName = document.getElementById('resultMyName');
  const resultMyFloor = document.getElementById('resultMyFloor');
  const resultMyCombo = document.getElementById('resultMyCombo');
  const resultOppBox = document.getElementById('resultOppBox');
  const resultOppName = document.getElementById('resultOppName');
  const resultOppFloor = document.getElementById('resultOppFloor');
  const resultOppCombo = document.getElementById('resultOppCombo');
  const battleRematchStatus = document.getElementById('battleRematchStatus');
  const battleRematchBtn = document.getElementById('battleRematchBtn');
  const battleRegisterRankBtn = document.getElementById('battleRegisterRankBtn');
  const battleExitBtn = document.getElementById('battleExitBtn');

  // ===== 상수 & 설정 =====
  const STORAGE_BEST_KEY = 'apartment_stack_best_v1';
  const STORAGE_MUTE_KEY = 'apartment_stack_mute_v1';
  const STORAGE_BGM_KEY = 'apartment_stack_bgm_v1';

  function safeStorageGet(key, fallback = null) {
    try {
      const val = window.localStorage.getItem(key);
      return val !== null ? val : fallback;
    } catch {
      return fallback;
    }
  }

  function safeStorageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // file:// 제한 환경에서도 게임이 중단되지 않도록 무시
    }
  }

  const FLOOR_HEIGHT = 34;
  const LOBBY_HEIGHT = 56;
  const PERFECT_TOLERANCE = 6.5;
  const MIN_OVERLAP_WIDTH = 3;
  const COMBO_GROW_THRESHOLD = 5;
  const COMBO_GROW_AMOUNT = 12;
  const FLOOR_TIME_LIMIT = 3.0;
  const GRAVITY = 1250;

  // ===== 공용 AudioContext =====
  let sharedAudioCtx = null;

  function getSharedAudioContext() {
    if (!sharedAudioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  }

  // ===== 사운드 엔진 (Web Audio API - 외부 파일 불필요) =====
  class SoundEngine {
    constructor() {
      this.muted = safeStorageGet(STORAGE_MUTE_KEY) === '1';
      this.updateIcon();
    }

    ensureContext() {
      if (this.muted) return null;
      return getSharedAudioContext();
    }

    toggleMute() {
      this.muted = !this.muted;
      safeStorageSet(STORAGE_MUTE_KEY, this.muted ? '1' : '0');
      this.updateIcon();
      if (!this.muted) this.playClick();
    }

    updateIcon() {
      soundIcon.textContent = this.muted ? '🔇' : '🔊';
      soundToggleBtn.classList.toggle('is-off', this.muted);
    }

    playClick() {
      const ac = this.ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.085);
    }

    playPlace(sliceRatio) {
      const ac = this.ensureContext();
      if (!ac) return;
      const now = ac.currentTime;

      // 묵직한 콘크리트 안착음
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      const baseFreq = 165 + (1 - sliceRatio) * 55;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(78, now + 0.11);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.14);

      // 잘려 나가는 유리/석재 타격감
      if (sliceRatio > 0.02) {
        const snap = ac.createOscillator();
        const snapGain = ac.createGain();
        snap.type = 'sine';
        snap.frequency.setValueAtTime(420, now);
        snap.frequency.exponentialRampToValueAtTime(220, now + 0.06);
        snapGain.gain.setValueAtTime(0.06, now);
        snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        snap.connect(snapGain);
        snapGain.connect(ac.destination);
        snap.start(now);
        snap.stop(now + 0.075);
      }
    }

    playPerfect(combo, grew) {
      const ac = this.ensureContext();
      if (!ac) return;
      const now = ac.currentTime;

      // 콤보에 따라 펜타토닉 스케일로 음이 올라감
      const pentatonic = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
      const idx = Math.min(combo - 1, pentatonic.length - 1);
      const semitone = pentatonic[Math.max(0, idx)];
      const freq = 392 * Math.pow(2, semitone / 12); // G4 기준

      const osc = ac.createOscillator();
      const overtone = ac.createOscillator();
      const gain = ac.createGain();

      osc.type = 'sine';
      overtone.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      overtone.frequency.setValueAtTime(freq * 1.5, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

      osc.connect(gain);
      overtone.connect(gain);
      gain.connect(ac.destination);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + 0.36);
      overtone.stop(now + 0.36);

      if (grew) {
        // 너비 보너스 아르페지오
        [1, 1.25, 1.5, 2].forEach((mult, i) => {
          const o = ac.createOscillator();
          const g = ac.createGain();
          const t = now + 0.04 * i;
          o.type = 'sine';
          o.frequency.setValueAtTime(freq * mult, t);
          g.gain.setValueAtTime(0.07, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
          o.connect(g);
          g.connect(ac.destination);
          o.start(t);
          o.stop(t + 0.24);
        });
      }
    }

    playTimerWarn(urgent = false) {
      const ac = this.ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(urgent ? 980 : 820, now);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    }

    playGameOver() {
      const ac = this.ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      const notes = [330, 277, 220];
      notes.forEach((freq, i) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        const t = now + i * 0.11;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.92, t + 0.22);
        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(t);
        osc.stop(t + 0.26);
      });
    }
  }

  const sound = new SoundEngine();

  // ===== 오리지널 야경 Lo-Fi 시티팝 배경음악 엔진 (저작권 없음 · Web Audio 실시간 합성) =====
  class BgmEngine {
    constructor() {
      this.enabled = safeStorageGet(STORAGE_BGM_KEY, '1') !== '0';
      this.running = false;
      this.mood = 'READY'; // READY | PLAYING | GAMEOVER
      this.timerId = null;

      this.bpm = 94;
      this.stepDuration = 60 / this.bpm / 4; // 16분음표 길이
      this.nextStepTime = 0;
      this.stepIndex = 0;
      this.barCount = 0;

      this.masterGain = null;
      this.busGain = null;
      this.mainFilter = null;
      this.delaySend = null;
      this.noiseBuffer = null;

      // C장조 기반 8마디 야경 시티팝 코드 진행 (퍼펙트 G펜타토닉 효과음과 완벽 조화)
      this.progression = [
        { bass: 87.31, chord: [174.61, 220.00, 261.63, 329.63, 392.00] }, // Fmaj9
        { bass: 98.00, chord: [196.00, 246.94, 293.66, 329.63, 440.00] }, // G6/9
        { bass: 82.41, chord: [164.81, 196.00, 246.94, 293.66, 392.00] }, // Em7
        { bass: 110.00, chord: [220.00, 261.63, 329.63, 392.00, 493.88] }, // Am9
        { bass: 73.42, chord: [146.83, 174.61, 220.00, 261.63, 329.63] }, // Dm9
        { bass: 98.00, chord: [196.00, 261.63, 293.66, 329.63, 440.00] }, // G13sus4
        { bass: 65.41, chord: [130.81, 164.81, 196.00, 246.94, 293.66] }, // Cmaj9
        { bass: 82.41, chord: [164.81, 196.00, 246.94, 293.66, 392.00] }, // Cmaj9/E
      ];

      // 8마디마다 번갈아 연주되는 잔잔한 밤하늘 벨 멜로디 (step: frequency)
      this.melodyPhrases = [
        [
          { 0: 659.25, 6: 587.33, 12: 523.25 },
          { 2: 587.33, 8: 659.25, 14: 783.99 },
          { 0: 783.99, 6: 659.25, 10: 587.33 },
          { 0: 523.25, 8: 659.25, 12: 587.33 },
          { 0: 587.33, 6: 523.25, 12: 440.00 },
          { 2: 523.25, 8: 587.33, 14: 659.25 },
          { 0: 783.99, 6: 659.25, 12: 523.25 },
          { 4: 587.33, 10: 659.25 },
        ],
        [
          { 0: 783.99, 4: 659.25, 10: 587.33, 14: 523.25 },
          { 4: 587.33, 10: 783.99 },
          { 0: 880.00, 6: 783.99, 12: 659.25 },
          { 2: 587.33, 8: 523.25, 14: 493.88 },
          { 0: 523.25, 6: 587.33, 12: 659.25 },
          { 0: 783.99, 8: 659.25, 12: 587.33 },
          { 0: 659.25, 8: 523.25 },
          { 2: 587.33, 6: 659.25, 12: 783.99 },
        ],
      ];

      this.updateIcon();
    }

    initNodes(ac) {
      if (this.masterGain) return;

      this.masterGain = ac.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, ac.currentTime);
      this.masterGain.connect(ac.destination);

      this.mainFilter = ac.createBiquadFilter();
      this.mainFilter.type = 'lowpass';
      this.mainFilter.frequency.setValueAtTime(1100, ac.currentTime);
      this.mainFilter.Q.setValueAtTime(0.7, ac.currentTime);
      this.mainFilter.connect(this.masterGain);

      this.busGain = ac.createGain();
      this.busGain.gain.setValueAtTime(1.0, ac.currentTime);
      this.busGain.connect(this.mainFilter);

      // 밤하늘 공간감을 살리는 은은한 에코 딜레이
      this.delaySend = ac.createGain();
      this.delaySend.gain.setValueAtTime(0.24, ac.currentTime);

      const delay = ac.createDelay(1.0);
      delay.delayTime.setValueAtTime(this.stepDuration * 3, ac.currentTime);

      const delayFilter = ac.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.setValueAtTime(1500, ac.currentTime);

      const feedback = ac.createGain();
      feedback.gain.setValueAtTime(0.28, ac.currentTime);

      this.delaySend.connect(delay);
      delay.connect(delayFilter);
      delayFilter.connect(this.mainFilter);
      delayFilter.connect(feedback);
      feedback.connect(delay);

      // 퍼커션용 화이트 노이즈 버퍼 (1회 생성)
      const bufLen = Math.floor(ac.sampleRate * 0.25);
      this.noiseBuffer = ac.createBuffer(1, bufLen, ac.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }

    updateIcon() {
      bgmIcon.textContent = this.enabled ? '🎵' : '🔇';
      bgmToggleBtn.classList.toggle('is-off', !this.enabled);
    }

    toggle() {
      this.enabled = !this.enabled;
      safeStorageSet(STORAGE_BGM_KEY, this.enabled ? '1' : '0');
      this.updateIcon();
      if (this.enabled) {
        this.start();
      } else {
        this.stop();
      }
    }

    setMood(mood) {
      this.mood = mood;
      if (!this.mainFilter || !sharedAudioCtx) return;
      const now = sharedAudioCtx.currentTime;
      const targetCutoff = mood === 'PLAYING' ? 2800 : 1050;
      const targetVol = this.enabled && this.running
        ? (mood === 'PLAYING' ? 0.34 : 0.24)
        : 0.0001;

      this.mainFilter.frequency.cancelScheduledValues(now);
      this.mainFilter.frequency.setTargetAtTime(targetCutoff, now, 0.35);

      if (this.masterGain && this.running) {
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(targetVol, now, 0.35);
      }
    }

    start() {
      if (!this.enabled) return;
      const ac = getSharedAudioContext();
      if (!ac) return;
      this.initNodes(ac);

      const now = ac.currentTime;
      const targetVol = this.mood === 'PLAYING' ? 0.34 : 0.24;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(targetVol, now, 0.45);
      this.mainFilter.frequency.setTargetAtTime(
        this.mood === 'PLAYING' ? 2800 : 1050,
        now,
        0.35
      );

      if (this.running) return;
      this.running = true;
      this.nextStepTime = now + 0.08;
      this.timerId = setInterval(() => this.scheduler(), 75);
    }

    stop() {
      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
      this.running = false;
      if (this.masterGain && sharedAudioCtx) {
        const now = sharedAudioCtx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.12);
      }
    }

    scheduler() {
      if (!this.running || !this.enabled || !sharedAudioCtx) return;
      if (sharedAudioCtx.state !== 'running') return;

      const lookahead = 0.22;
      if (this.nextStepTime < sharedAudioCtx.currentTime - 0.1) {
        this.nextStepTime = sharedAudioCtx.currentTime + 0.05;
      }
      while (this.nextStepTime < sharedAudioCtx.currentTime + lookahead) {
        this.scheduleStep(this.stepIndex, this.nextStepTime);
        this.nextStepTime += this.stepDuration;
        this.stepIndex = (this.stepIndex + 1) % 16;
        if (this.stepIndex === 0) {
          this.barCount += 1;
        }
      }
    }

    scheduleStep(step, time) {
      const ac = sharedAudioCtx;
      const barIdx = this.barCount % this.progression.length;
      const chordData = this.progression[barIdx];
      const isPlaying = this.mood === 'PLAYING';

      // 1. 따뜻한 로즈 일렉트릭 피아노 코드 (1박 & 싱코페이션)
      if (step === 0) {
        this.playRhodesChord(ac, chordData.chord, time, 1.85, 0.11);
        this.playWarmPad(ac, chordData.chord.slice(0, 3), time, this.stepDuration * 16.5, 0.055);
      } else if (step === 10 && isPlaying) {
        this.playRhodesChord(ac, chordData.chord.slice(1), time, 0.9, 0.068);
      }

      // 2. 따뜻한 서브+배음 베이스
      if (step === 0) {
        this.playBass(ac, chordData.bass, time, this.stepDuration * 9.5, 0.22);
      } else if (step === 10 && isPlaying) {
        this.playBass(ac, chordData.bass * 1.5, time, this.stepDuration * 5.2, 0.14);
      }

      // 3. 플레이 중 잔잔한 Lo-Fi 리듬 비트
      if (isPlaying) {
        if (step === 0 || step === 10) {
          this.playSoftKick(ac, time, step === 0 ? 0.22 : 0.16);
        } else if (step === 7 && barIdx % 2 === 1) {
          this.playSoftKick(ac, time, 0.1);
        }

        if (step === 4 || step === 12) {
          this.playBrushSnare(ac, time, 0.095);
        }

        if (step % 2 === 0) {
          const swingOffset = (step % 4 === 2) ? 0.016 : 0;
          const accent = (step % 4 === 0) ? 0.042 : 0.024;
          this.playHiHat(ac, time + swingOffset, accent);
        }

        // 4. 밤하늘 별빛 멜로디 (8마디마다 프레이즈 전환)
        const phraseIdx = Math.floor(this.barCount / 8) % this.melodyPhrases.length;
        const barMelody = this.melodyPhrases[phraseIdx][barIdx];
        if (barMelody && barMelody[step]) {
          this.playBellNote(ac, barMelody[step], time, 0.72, 0.075);
        }

        // 10층 이상 고층 진입 시 은은한 고음 스파클 추가
        if (score >= 10 && step === 0) {
          const shimmerFreq = chordData.chord[chordData.chord.length - 1] * 2;
          this.playBellNote(ac, shimmerFreq, time + 0.04, 1.1, 0.042);
        }
      }
    }

    playRhodesChord(ac, notes, time, duration, volume) {
      notes.forEach((freq, idx) => {
        const t = time + idx * 0.016; // 부드러운 스트럼
        const osc = ac.createOscillator();
        const tine = ac.createOscillator();
        const gain = ac.createGain();
        const tineGain = ac.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        tine.type = 'triangle';
        tine.frequency.setValueAtTime(freq * 2, t);

        const perNoteVol = volume / Math.sqrt(notes.length);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(perNoteVol, t + 0.025);
        gain.gain.exponentialRampToValueAtTime(perNoteVol * 0.35, t + duration * 0.55);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

        tineGain.gain.setValueAtTime(0.0001, t);
        tineGain.gain.linearRampToValueAtTime(perNoteVol * 0.22, t + 0.01);
        tineGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);

        osc.connect(gain);
        tine.connect(tineGain);
        tineGain.connect(gain);
        gain.connect(this.busGain);
        gain.connect(this.delaySend);

        osc.start(t);
        tine.start(t);
        osc.stop(t + duration + 0.04);
        tine.stop(t + 0.22);
      });
    }

    playWarmPad(ac, notes, time, duration, volume) {
      notes.forEach((freq) => {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);
        osc.detune.setValueAtTime((Math.random() - 0.5) * 8, time);

        const v = volume / notes.length;
        gain.gain.setValueAtTime(0.0001, time);
        gain.gain.linearRampToValueAtTime(v, time + 0.55);
        gain.gain.setValueAtTime(v * 0.9, time + duration - 0.6);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

        osc.connect(gain);
        gain.connect(this.busGain);
        osc.start(time);
        osc.stop(time + duration + 0.05);
      });
    }

    playBass(ac, freq, time, duration, volume) {
      const sub = ac.createOscillator();
      const body = ac.createOscillator();
      const gain = ac.createGain();
      const bodyGain = ac.createGain();

      sub.type = 'sine';
      sub.frequency.setValueAtTime(freq, time);

      // 노트북 스피커에서도 따뜻하게 들리도록 1옥타브 위 은은한 배음 추가
      body.type = 'triangle';
      body.frequency.setValueAtTime(freq * 2, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(volume, time + 0.02);
      gain.gain.exponentialRampToValueAtTime(volume * 0.6, time + duration * 0.6);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      bodyGain.gain.setValueAtTime(0.22, time);

      sub.connect(gain);
      body.connect(bodyGain);
      bodyGain.connect(gain);
      gain.connect(this.busGain);

      sub.start(time);
      body.start(time);
      sub.stop(time + duration + 0.04);
      body.stop(time + duration + 0.04);
    }

    playSoftKick(ac, time, volume) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(108, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(volume, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.18);

      osc.connect(gain);
      gain.connect(this.busGain);
      osc.start(time);
      osc.stop(time + 0.2);
    }

    playBrushSnare(ac, time, volume) {
      if (!this.noiseBuffer) return;
      const src = ac.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1700, time);
      filter.Q.setValueAtTime(1.1, time);

      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(volume, time + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.busGain);
      src.start(time);
      src.stop(time + 0.12);
    }

    playHiHat(ac, time, volume) {
      if (!this.noiseBuffer) return;
      const src = ac.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ac.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(6800, time);

      const gain = ac.createGain();
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.036);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.busGain);
      src.start(time);
      src.stop(time + 0.042);
    }

    playBellNote(ac, freq, time, duration, volume) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(volume, time + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc.connect(gain);
      gain.connect(this.busGain);
      gain.connect(this.delaySend);

      osc.start(time);
      osc.stop(time + duration + 0.04);
    }
  }

  const bgm = new BgmEngine();

  // ===== 배경 이미지 로드 (저작권 없는 오리지널 생성 야경 아파트) =====
  const bgImage = new Image();
  let bgLoaded = false;
  bgImage.onload = () => {
    bgLoaded = true;
  };
  bgImage.src = 'assets/bg-apartment.jpg';

  // ===== 별 배경 데이터 =====
  const stars = Array.from({ length: 75 }, (_, i) => ({
    nx: ((i * 73 + 19) % 100) / 100,
    ny: ((i * 41 + 11) % 85) / 100,
    size: 0.9 + (i % 3) * 0.65,
    phase: i * 1.17,
    speed: 1.2 + (i % 4) * 0.55,
  }));

  // ===== 게임 상태 =====
  let viewW = 460;
  let viewH = 800;
  let baseWidth = 220;
  let dpr = 1;

  let gameState = 'READY'; // READY | PLAYING | GAMEOVER | CLOSED
  let gameMode = 'solo'; // solo | battle
  let isPaused = false;
  let isRankingOpen = false;
  let isBattleModalOpen = false;
  let pausedByRanking = false;
  let scoreSubmitted = false;
  let battleRankSubmitted = false;
  let rafId = null;
  let score = 0;
  let bestScore = parseInt(safeStorageGet(STORAGE_BEST_KEY, '0') || '0', 10) || 0;
  let combo = 0;
  let maxCombo = 0;
  let perfectCount = 0;
  let isNewRecord = false;
  let gameOverTimer = null;
  let floorTimeLeft = FLOOR_TIME_LIMIT;
  let lastWarnStage = 0;

  let blocks = []; // 쌓인 블록들 (index 0 = 1F 로비 기단)
  let currentBlock = null;
  let debris = [];
  let particles = [];
  let floatingTexts = [];
  let shockwaves = [];

  let cameraY = 0;
  let targetCameraY = 0;
  let cameraZoom = 1;
  let targetCameraZoom = 1;
  let shakeTime = 0;
  let shakeIntensity = 0;
  let elapsed = 0;
  let lastTimestamp = 0;

  // ===== 유틸리티 =====
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  // 결정적 난수 (층 번호 + 창문 번호로 고정된 아파트 조명 패턴 생성)
  function hash2D(a, b) {
    let n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function getGroundScreenY() {
    return viewH - 54;
  }

  function worldToScreenY(worldY) {
    return getGroundScreenY() - (worldY - cameraY);
  }

  function getRankTitle(floors) {
    if (floors >= 70) return '우주 궤도 펜트하우스';
    if (floors >= 50) return '초고층 스카이 랜드마크';
    if (floors >= 35) return '프리미엄 하이엔드 타워';
    if (floors >= 22) return '시그니처 고층 아파트';
    if (floors >= 12) return '야경 명소 중층 아파트';
    if (floors >= 5) return '아늑한 신축 아파트';
    return '아담한 저층 빌라';
  }

  // ===== 창문 패턴 생성 =====
  function generateWindowPattern(floorIndex, fullWidth) {
    const bayWidth = 22;
    const count = Math.max(4, Math.floor((fullWidth - 14) / bayWidth));
    const windows = [];

    for (let i = 0; i < count; i++) {
      const r = hash2D(floorIndex + 7, i + 13);
      let kind = 'off';
      if (r < 0.38) kind = 'warm';
      else if (r < 0.62) kind = 'cool';
      else if (r < 0.77) kind = 'dim';
      else kind = 'off';

      windows.push({
        kind,
        flickerPhase: hash2D(floorIndex + 31, i + 5) * Math.PI * 2,
      });
    }
    return windows;
  }

  // ===== 리사이즈 대응 =====
  function handleResize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const prevW = viewW;
    viewW = Math.max(300, Math.round(rect.width));
    viewH = Math.max(480, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    baseWidth = clamp(Math.round(viewW * 0.54), 175, 240);

    // 화면 가로 크기가 바뀌면 타워를 중앙에 유지
    if (blocks.length > 0 && prevW > 0) {
      const dx = (viewW - prevW) / 2;
      for (const b of blocks) b.x += dx;
      if (currentBlock) currentBlock.x += dx;
      for (const d of debris) d.x += dx;
    }
  }

  // ===== 게임 초기화 =====
  function initWorld() {
    if (gameOverTimer) {
      clearTimeout(gameOverTimer);
      gameOverTimer = null;
    }

    score = 0;
    combo = 0;
    maxCombo = 0;
    perfectCount = 0;
    isNewRecord = false;
    debris = [];
    particles = [];
    floatingTexts = [];
    shockwaves = [];

    cameraY = 0;
    targetCameraY = 0;
    cameraZoom = 1;
    targetCameraZoom = 1;
    shakeTime = 0;

    // 1층 로비/기단 블록
    const startX = (viewW - baseWidth) / 2;
    blocks = [
      {
        floor: 0,
        isLobby: true,
        isSpecial: false,
        x: startX,
        y: 0,
        w: baseWidth,
        h: LOBBY_HEIGHT,
        fullWidth: baseWidth,
        textureOffset: 0,
        windows: [],
        landFlash: 0,
      },
    ];

    currentBlock = null;
    floorTimeLeft = FLOOR_TIME_LIMIT;
    lastWarnStage = 0;
    updateHud();
    updateTimerUi();
  }

  function spawnNextBlock() {
    const prev = blocks[blocks.length - 1];
    const nextFloor = score + 1;
    const y = prev.y + prev.h;
    const fromLeft = nextFloor % 2 === 1;

    // 층수에 따른 자연스러운 속도 곡선
    const baseSpeed = Math.max(175, viewW * 0.43);
    const speedIncrease = Math.min(nextFloor * 6.8, 225) + (nextFloor > 32 ? (nextFloor - 32) * 1.6 : 0);
    const maxSpeed = Math.max(460, viewW * 1.02);
    const speed = Math.min(baseSpeed + speedIncrease, maxSpeed);

    const margin = 14;
    const startX = fromLeft ? margin : viewW - prev.w - margin;

    currentBlock = {
      floor: nextFloor,
      isLobby: false,
      isSpecial: nextFloor % 10 === 0,
      x: startX,
      y,
      w: prev.w,
      h: FLOOR_HEIGHT,
      fullWidth: prev.fullWidth,
      textureOffset: prev.textureOffset,
      dir: fromLeft ? 1 : -1,
      speed,
      windows: generateWindowPattern(nextFloor, prev.fullWidth),
      landFlash: 0,
    };

    // 층별 3초 타이머 초기화
    floorTimeLeft = FLOOR_TIME_LIMIT;
    lastWarnStage = 0;
    updateTimerUi();

    // 카메라 목표 높이 조정 (건물 상단이 화면 아래~중앙 사이 쾌적한 위치에 오도록)
    const desiredTopHeight = viewH * 0.46;
    targetCameraY = Math.max(0, y + FLOOR_HEIGHT - desiredTopHeight);
  }

  function startGame() {
    sound.ensureContext();
    sound.playClick();
    gameMode = 'solo';
    hideAllBattleOverlays();
    initWorld();
    gameState = 'PLAYING';
    bgm.setMood('PLAYING');
    bgm.start();
    startOverlay.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
    playHint.classList.remove('hidden');
    spawnNextBlock();
  }

  // ===== HUD 업데이트 =====
  function updateHud() {
    bestScoreText.textContent = `${bestScore}층`;
    currentFloorText.textContent = `${score}`;

    if (bestScore > 0) {
      startBestHint.classList.remove('hidden');
      startBestVal.textContent = `${bestScore}층`;
    } else {
      startBestHint.classList.add('hidden');
    }

    if (combo >= 2 && gameState === 'PLAYING') {
      comboBadge.textContent = combo >= COMBO_GROW_THRESHOLD
        ? `PERFECT x${combo} 🔥`
        : `PERFECT x${combo}`;
      comboBadge.classList.remove('hidden');
      comboBadge.style.animation = 'none';
      // 리플로우 강제해 콤보 팝 애니메이션 재생
      void comboBadge.offsetWidth;
      comboBadge.style.animation = '';
    } else {
      comboBadge.classList.add('hidden');
    }
  }

  function updateTimerUi() {
    if (gameState !== 'PLAYING' || !currentBlock) {
      timerWrap.classList.add('hidden');
      timerWrap.classList.remove('urgent');
      return;
    }

    timerWrap.classList.remove('hidden');
    const ratio = clamp(floorTimeLeft / FLOOR_TIME_LIMIT, 0, 1);
    timerFill.style.transform = `scaleX(${ratio})`;
    timerText.textContent = `${floorTimeLeft.toFixed(1)}s`;
    timerWrap.classList.toggle('urgent', floorTimeLeft <= 1.0);
  }

  function triggerScorePop() {
    currentFloorText.classList.remove('pop');
    void currentFloorText.offsetWidth;
    currentFloorText.classList.add('pop');
    setTimeout(() => currentFloorText.classList.remove('pop'), 150);
  }

  // ===== 이펙트 스폰 =====
  function spawnParticles(x, y, count, colorPalette, spreadX = 80, upSpeed = 120) {
    for (let i = 0; i < count; i++) {
      const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      particles.push({
        x: x + (Math.random() - 0.5) * 24,
        y: y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * spreadX * 2,
        vy: Math.random() * upSpeed + 35,
        size: 2 + Math.random() * 3.5,
        alpha: 1,
        life: 0.45 + Math.random() * 0.4,
        maxLife: 0.85,
        color,
      });
    }
  }

  function spawnFloatingText(text, x, y, color = '#ffe7a3', size = 20) {
    floatingTexts.push({
      text,
      x,
      y,
      vy: 56,
      life: 0.95,
      maxLife: 0.95,
      color,
      size,
    });
  }

  function spawnShockwave(x, y, w, isBonus = false) {
    shockwaves.push({
      x,
      y,
      w,
      expand: 0,
      life: 0.45,
      maxLife: 0.45,
      color: isBonus ? '#7ef9ff' : '#ffe38f',
    });
  }

  function addShake(intensity, duration) {
    shakeIntensity = Math.max(shakeIntensity, intensity);
    shakeTime = Math.max(shakeTime, duration);
  }

  // ===== 핵심: 블록 쌓기 판정 =====
  function dropCurrentBlock() {
    if (gameState !== 'PLAYING' || !currentBlock) return;

    const curr = currentBlock;
    const prev = blocks[blocks.length - 1];
    const diff = curr.x - prev.x;

    // 1) 완전 실패 (겹치지 않음)
    const overlapLeft = Math.max(curr.x, prev.x);
    const overlapRight = Math.min(curr.x + curr.w, prev.x + prev.w);
    const overlapW = overlapRight - overlapLeft;

    if (overlapW < MIN_OVERLAP_WIDTH) {
      // 떨어지는 전체 블록을 잔해로 변환
      debris.push({
        ...curr,
        vx: curr.dir * Math.min(curr.speed * 0.25, 85),
        vy: 30,
        angle: 0,
        vr: (diff >= 0 ? 1 : -1) * 2.4,
        alpha: 1,
      });
      currentBlock = null;
      triggerGameOver();
      return;
    }

    // 안내 문구는 2층 이후 숨김
    if (score >= 1) {
      playHint.classList.add('hidden');
    }

    // 2) 퍼펙트 판정
    if (Math.abs(diff) <= PERFECT_TOLERANCE) {
      curr.x = prev.x;
      curr.w = prev.w;
      curr.textureOffset = prev.textureOffset;
      curr.landFlash = 1;

      combo += 1;
      perfectCount += 1;
      maxCombo = Math.max(maxCombo, combo);

      let grew = false;
      if (combo >= COMBO_GROW_THRESHOLD && curr.w < baseWidth) {
        const nextW = Math.min(baseWidth, curr.w + COMBO_GROW_AMOUNT);
        const deltaW = nextW - curr.w;
        curr.x = clamp(curr.x - deltaW / 2, 16, viewW - nextW - 16);
        curr.w = nextW;
        curr.textureOffset = Math.max(0, curr.textureOffset - deltaW / 2);
        grew = true;
      }

      blocks.push(curr);
      score += 1;

      sound.playPerfect(combo, grew);
      addShake(grew ? 5 : 2.8, 0.14);
      spawnShockwave(curr.x, curr.y, curr.w, grew);
      spawnParticles(
        curr.x + curr.w / 2,
        curr.y + 4,
        grew ? 22 : 14,
        grew ? ['#7ef9ff', '#ffe7a3', '#ffffff'] : ['#ffe7a3', '#f5b942', '#ffffff'],
        curr.w * 0.65,
        140
      );

      const label = grew
        ? `PERFECT x${combo} · 너비 확장!`
        : combo >= 2
          ? `PERFECT x${combo}!`
          : 'PERFECT!';
      spawnFloatingText(
        label,
        curr.x + curr.w / 2,
        curr.y + curr.h + 14,
        grew ? '#8ffcff' : '#ffe7a3',
        grew ? 18 : 20
      );

      if (curr.isSpecial) {
        spawnFloatingText(
          `${score}층 스카이라운지!`,
          curr.x + curr.w / 2,
          curr.y + curr.h + 40,
          '#ffd166',
          15
        );
      }

      handlePostPlace();
      return;
    }

    // 3) 부분 겹침 (잘라내기)
    combo = 0;

    const cutOnRight = diff > 0;
    const cutW = curr.w - overlapW;
    const cutX = cutOnRight ? overlapRight : curr.x;
    const cutTextureOffset = curr.textureOffset + (cutX - curr.x);
    const placedTextureOffset = curr.textureOffset + (overlapLeft - curr.x);

    // 잘려 떨어지는 아파트 조각
    debris.push({
      floor: curr.floor,
      isLobby: false,
      isSpecial: curr.isSpecial,
      x: cutX,
      y: curr.y,
      w: cutW,
      h: curr.h,
      fullWidth: curr.fullWidth,
      textureOffset: cutTextureOffset,
      windows: curr.windows,
      vx: (cutOnRight ? 1 : -1) * (48 + Math.min(cutW * 0.8, 70)),
      vy: 35,
      angle: 0,
      vr: (cutOnRight ? 1 : -1) * (1.8 + Math.random() * 1.4),
      alpha: 1,
    });

    // 절단면 먼지 파티클
    const seamX = cutOnRight ? overlapRight : overlapLeft;
    spawnParticles(
      seamX,
      curr.y + curr.h * 0.4,
      10,
      ['#e5ded5', '#bfb6ab', '#ffe49e'],
      45,
      90
    );

    // 살아남은 아파트 층 배치
    const placed = {
      ...curr,
      x: overlapLeft,
      w: overlapW,
      textureOffset: placedTextureOffset,
      landFlash: 0.55,
    };
    blocks.push(placed);
    score += 1;

    sound.playPlace(cutW / curr.w);
    addShake(2.2, 0.09);

    if (placed.isSpecial) {
      spawnFloatingText(
        `${score}층 스카이라운지!`,
        placed.x + placed.w / 2,
        placed.y + placed.h + 20,
        '#ffd166',
        15
      );
    }

    handlePostPlace();
  }

  function handlePostPlace() {
    if (score > bestScore) {
      bestScore = score;
      isNewRecord = true;
      safeStorageSet(STORAGE_BEST_KEY, String(bestScore));
    }

    updateHud();
    triggerScorePop();

    if (gameMode === 'battle' && window.battleManager) {
      window.battleManager.reportMyProgress({
        floors: score,
        combo,
        maxCombo,
        perfectCount,
      });
      // 서바이벌 승리가 즉시 확정된 경우 다음 블록을 생성하지 않음
      if (window.battleManager.phase === 'finished') {
        currentBlock = null;
        updateTimerUi();
        return;
      }
    }

    spawnNextBlock();
  }

  function triggerGameOver(reason = 'miss') {
    gameState = 'GAMEOVER';
    bgm.setMood('GAMEOVER');
    combo = 0;
    playHint.classList.add('hidden');
    sound.playGameOver();
    addShake(7, 0.28);
    updateHud();
    updateTimerUi();

    // 완성된 아파트 타워를 감상할 수 있도록 살짝 줌아웃
    const towerHeight = blocks[blocks.length - 1].y + FLOOR_HEIGHT;
    if (towerHeight > viewH * 0.55) {
      targetCameraZoom = clamp((viewH * 0.62) / towerHeight, 0.62, 0.94);
    }

    if (gameMode === 'battle' && window.battleManager) {
      window.battleManager.reportMyOut({
        floors: score,
        maxCombo,
        perfectCount,
        reason,
      });
      return;
    }

    gameOverTimer = setTimeout(() => {
      gameOverTitle.textContent = reason === 'timeout' ? '시간 초과!' : '공사 완료!';
      finalFloorText.textContent = `${score}`;
      overBestText.textContent = `${bestScore}층`;
      maxComboText.textContent = `${maxCombo}회`;
      perfectCountText.textContent = `${perfectCount}회`;
      rankBadge.textContent = getRankTitle(score);

      if (isNewRecord && score > 0) {
        newRecordBadge.classList.remove('hidden');
      } else {
        newRecordBadge.classList.add('hidden');
      }

      setupRankSubmitBox();
      gameOverOverlay.classList.remove('hidden');
    }, 460);
  }

  // ===== 업데이트 루프 =====
  function update(dt) {
    elapsed += dt;

    // 현재 움직이는 블록 이동 & 층별 3초 타이머
    if (gameState === 'PLAYING' && currentBlock) {
      currentBlock.x += currentBlock.dir * currentBlock.speed * dt;
      const margin = 12;
      if (currentBlock.x <= margin) {
        currentBlock.x = margin;
        currentBlock.dir = 1;
      } else if (currentBlock.x + currentBlock.w >= viewW - margin) {
        currentBlock.x = viewW - margin - currentBlock.w;
        currentBlock.dir = -1;
      }

      floorTimeLeft = Math.max(0, floorTimeLeft - dt);
      if (floorTimeLeft <= 1.0 && lastWarnStage < 1) {
        lastWarnStage = 1;
        sound.playTimerWarn(false);
      } else if (floorTimeLeft <= 0.5 && lastWarnStage < 2) {
        lastWarnStage = 2;
        sound.playTimerWarn(true);
      }
      updateTimerUi();

      if (floorTimeLeft <= 0) {
        const timedOut = currentBlock;
        debris.push({
          ...timedOut,
          vx: timedOut.dir * 40,
          vy: 20,
          angle: 0,
          vr: timedOut.dir * 2.2,
          alpha: 1,
        });
        spawnFloatingText(
          'TIME OVER!',
          timedOut.x + timedOut.w / 2,
          timedOut.y + timedOut.h + 18,
          '#ff6b6b',
          22
        );
        currentBlock = null;
        triggerGameOver('timeout');
      }
    }

    // 카메라 부드러운 보간
    const camSmooth = 1 - Math.exp(-7.5 * dt);
    cameraY = lerp(cameraY, targetCameraY, camSmooth);
    cameraZoom = lerp(cameraZoom, targetCameraZoom, 1 - Math.exp(-3.8 * dt));

    // 화면 흔들림 감쇠
    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
      if (shakeTime === 0) shakeIntensity = 0;
    }

    // 착지 빛 효과 감쇠
    for (let i = Math.max(0, blocks.length - 6); i < blocks.length; i++) {
      if (blocks[i].landFlash > 0) {
        blocks[i].landFlash = Math.max(0, blocks[i].landFlash - dt * 3.4);
      }
    }

    // 잘려 떨어진 블록 물리
    for (let i = debris.length - 1; i >= 0; i--) {
      const d = debris[i];
      d.x += d.vx * dt;
      d.vy -= GRAVITY * dt;
      d.y += d.vy * dt;
      d.angle += d.vr * dt;
      d.alpha -= dt * 0.72;
      if (d.alpha <= 0 || worldToScreenY(d.y) > viewH + 200) {
        debris.splice(i, 1);
      }
    }

    // 파티클 업데이트
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.vy -= 360 * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      p.alpha = clamp(p.life / p.maxLife, 0, 1);
      if (p.life <= 0) particles.splice(i, 1);
    }

    // 플로팅 텍스트
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.vy *= 0.94;
      ft.life -= dt;
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    // 퍼펙트 충격파
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.expand += dt * 130;
      sw.life -= dt;
      if (sw.life <= 0) shockwaves.splice(i, 1);
    }
  }

  // ===== 렌더링: 밤하늘 + 오리지널 야경 아파트 배경 =====
  function drawBackground() {
    // 높이에 따라 황혼(남보라빛) → 깊은 밤 → 성층권 우주로 자연스럽게 전환
    const altProgress = clamp(cameraY / 1600, 0, 1);

    const topR = Math.round(lerp(52, 6, altProgress));
    const topG = Math.round(lerp(56, 9, altProgress));
    const topB = Math.round(lerp(92, 24, altProgress));

    const midR = Math.round(lerp(42, 13, altProgress));
    const midG = Math.round(lerp(46, 18, altProgress));
    const midB = Math.round(lerp(78, 42, altProgress));

    const botR = Math.round(lerp(22, 24, altProgress));
    const botG = Math.round(lerp(20, 26, altProgress));
    const botB = Math.round(lerp(38, 52, altProgress));

    const skyGrad = ctx.createLinearGradient(0, 0, 0, viewH);
    skyGrad.addColorStop(0, `rgb(${topR}, ${topG}, ${topB})`);
    skyGrad.addColorStop(0.55, `rgb(${midR}, ${midG}, ${midB})`);
    skyGrad.addColorStop(1, `rgb(${botR}, ${botG}, ${botB})`);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, viewW, viewH);

    // 반짝이는 별 (높이 올라갈수록 더 선명하게)
    const starVisibility = clamp(0.22 + altProgress * 0.85, 0, 1);
    for (const s of stars) {
      const twinkle = 0.45 + 0.55 * Math.sin(elapsed * s.speed + s.phase);
      const sx = s.nx * viewW;
      const sy = ((s.ny * viewH + cameraY * 0.05) % (viewH * 0.88));
      ctx.fillStyle = `rgba(255, 248, 225, ${starVisibility * twinkle * 0.85})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // 고도가 높아지면 은은한 달 표시
    if (altProgress > 0.12) {
      const moonAlpha = clamp((altProgress - 0.12) * 1.4, 0, 0.85);
      const mx = viewW * 0.8;
      const my = viewH * 0.2;
      const moonGlow = ctx.createRadialGradient(mx, my, 6, mx, my, 52);
      moonGlow.addColorStop(0, `rgba(255, 240, 196, ${moonAlpha * 0.55})`);
      moonGlow.addColorStop(1, 'rgba(255, 240, 196, 0)');
      ctx.fillStyle = moonGlow;
      ctx.beginPath();
      ctx.arc(mx, my, 52, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 244, 212, ${moonAlpha})`;
      ctx.beginPath();
      ctx.arc(mx, my, 17, 0, Math.PI * 2);
      ctx.fill();
    }

    // 업로드한 야경 아파트 단지 이미지 (패럴랙스 스크롤)
    if (bgLoaded && bgImage.naturalWidth > 0) {
      const imgAspect = bgImage.naturalWidth / bgImage.naturalHeight;
      const viewAspect = viewW / viewH;

      let drawW;
      let drawH;
      if (imgAspect > viewAspect) {
        drawH = viewH;
        drawW = drawH * imgAspect;
      } else {
        drawW = viewW;
        drawH = drawW / imgAspect;
      }

      const drawX = (viewW - drawW) / 2;
      const parallaxOffset = cameraY * 0.28;
      const drawY = viewH - drawH + parallaxOffset;

      if (drawY < viewH + 20) {
        ctx.save();
        ctx.drawImage(bgImage, drawX, drawY, drawW, drawH);

        // 이미지 상단 경계가 밤하늘과 자연스럽게 녹아들도록 그라데이션 페더링
        if (drawY > -40) {
          const fadeH = 140;
          const seamGrad = ctx.createLinearGradient(0, drawY - 10, 0, drawY + fadeH);
          seamGrad.addColorStop(0, `rgb(${midR}, ${midG}, ${midB})`);
          seamGrad.addColorStop(0.25, `rgba(${midR}, ${midG}, ${midB}, 0.82)`);
          seamGrad.addColorStop(1, `rgba(${midR}, ${midG}, ${midB}, 0)`);
          ctx.fillStyle = seamGrad;
          ctx.fillRect(0, drawY - 12, viewW, fadeH + 12);
        }

        // 전경 아파트 타워가 선명히 돋보이도록 부드러운 야경 톤 비네팅
        const overlayGrad = ctx.createLinearGradient(0, 0, 0, viewH);
        overlayGrad.addColorStop(0, 'rgba(10, 12, 26, 0.36)');
        overlayGrad.addColorStop(0.55, 'rgba(10, 12, 26, 0.22)');
        overlayGrad.addColorStop(1, 'rgba(8, 10, 20, 0.48)');
        ctx.fillStyle = overlayGrad;
        ctx.fillRect(0, 0, viewW, viewH);
        ctx.restore();
      }
    }
  }

  // ===== 렌더링: 1층 기단 & 로비 =====
  function drawLobbyBlock(b, screenY) {
    const { x, w, h } = b;

    // 지면 광장 받침대 (단지 조경 바닥과 자연스럽게 연결)
    const plazaW = w + 56;
    const plazaX = x - 28;
    const plazaGrad = ctx.createLinearGradient(0, screenY + h, 0, screenY + h + 58);
    plazaGrad.addColorStop(0, '#3d3735');
    plazaGrad.addColorStop(0.25, '#252225');
    plazaGrad.addColorStop(1, '#12131c');
    ctx.fillStyle = plazaGrad;
    ctx.fillRect(plazaX, screenY + h, plazaW, 58);

    // 받침대 상단 은은한 조경 조명선
    ctx.fillStyle = 'rgba(255, 224, 146, 0.45)';
    ctx.fillRect(plazaX, screenY + h, plazaW, 2);

    // 로비 외벽 (따뜻한 고급 화강석 톤)
    const wallGrad = ctx.createLinearGradient(x, screenY, x + w, screenY);
    wallGrad.addColorStop(0, '#786e67');
    wallGrad.addColorStop(0.6, '#5c544f');
    wallGrad.addColorStop(1, '#413b38');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(x, screenY, w, h);

    // 상단 몰딩 / 처마
    ctx.fillStyle = '#d4c9bc';
    ctx.fillRect(x - 3, screenY, w + 6, 4);
    ctx.fillStyle = '#332e2c';
    ctx.fillRect(x, screenY + 4, w, 2);

    // 중앙 유리 로비 출입구
    const doorW = Math.min(w * 0.48, 104);
    const doorH = h - 14;
    const doorX = x + (w - doorW) / 2;
    const doorY = screenY + h - doorH;

    // 로비 내부 따뜻한 조명
    const lobbyGlow = ctx.createLinearGradient(doorX, doorY, doorX, doorY + doorH);
    lobbyGlow.addColorStop(0, '#fff2c2');
    lobbyGlow.addColorStop(0.55, '#f6c86e');
    lobbyGlow.addColorStop(1, '#c88c38');
    ctx.fillStyle = lobbyGlow;
    ctx.fillRect(doorX, doorY, doorW, doorH);

    // 로비 유리 프레임(세로 멀리언)
    ctx.fillStyle = '#2d2827';
    ctx.fillRect(doorX, doorY, doorW, 3);
    const mullions = 4;
    for (let i = 0; i <= mullions; i++) {
      const mx = doorX + (doorW / mullions) * i;
      ctx.fillRect(mx - 1.5, doorY, 3, doorH);
    }

    // 캐노피 간판
    const canopyW = doorW + 18;
    const canopyX = x + (w - canopyW) / 2;
    ctx.fillStyle = '#262221';
    ctx.fillRect(canopyX, doorY - 5, canopyW, 7);
    ctx.fillStyle = '#ffe294';
    ctx.fillRect(canopyX + 3, doorY + 1, canopyW - 6, 1.5);

    // 양옆 필로티 기둥 + 벽등
    const pillarW = 10;
    ctx.fillStyle = '#998f86';
    ctx.fillRect(x + 8, screenY + 10, pillarW, h - 10);
    ctx.fillRect(x + w - 8 - pillarW, screenY + 10, pillarW, h - 10);

    // 벽등 빛 번짐
    [x + 13, x + w - 13].forEach((lx) => {
      const glow = ctx.createRadialGradient(lx, screenY + 22, 1, lx, screenY + 22, 16);
      glow.addColorStop(0, 'rgba(255, 232, 162, 0.9)');
      glow.addColorStop(1, 'rgba(255, 232, 162, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, screenY + 22, 16, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // ===== 렌더링: 일반 아파트 층 & 10층 스카이라운지 =====
  function drawApartmentFloor(b, screenY, isMoving = false) {
    const { x, w, h, fullWidth, textureOffset, windows, isSpecial, landFlash } = b;
    if (w <= 0.5) return;

    ctx.save();

    // 타워 외곽 그림자 (배경 야경과 깔끔하게 분리)
    ctx.shadowColor = isMoving ? 'rgba(255, 224, 140, 0.25)' : 'rgba(0, 0, 0, 0.52)';
    ctx.shadowBlur = isMoving ? 14 : 16;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 4;

    // 외벽 그라데이션 (이미지 속 아파트의 따뜻한 아이보리~웜그레이 콘크리트 톤)
    const wallGrad = ctx.createLinearGradient(x, screenY, x + w, screenY);
    if (isSpecial) {
      // 10층 스카이라운지: 다크 브론즈 & 골드 프레임
      wallGrad.addColorStop(0, '#4f4640');
      wallGrad.addColorStop(0.55, '#3b3430');
      wallGrad.addColorStop(1, '#292422');
    } else {
      wallGrad.addColorStop(0, '#ddd5cb');
      wallGrad.addColorStop(0.62, '#c5bbb0');
      wallGrad.addColorStop(1, '#9d9389');
    }

    ctx.fillStyle = wallGrad;
    ctx.fillRect(x, screenY, w, h);

    // 그림자 리셋 후 내부 디테일 클리핑 (잘린 블록도 창문이 밀리지 않고 정확히 절단됨)
    ctx.shadowColor = 'transparent';
    ctx.beginPath();
    ctx.rect(x, screenY, w, h);
    ctx.clip();

    const originX = x - textureOffset;

    if (isSpecial) {
      // 스카이라운지 통유리 파노라마 조명
      const glassGrad = ctx.createLinearGradient(0, screenY + 5, 0, screenY + h - 5);
      glassGrad.addColorStop(0, '#fff0bc');
      glassGrad.addColorStop(0.5, '#f6c35c');
      glassGrad.addColorStop(1, '#9e6b27');
      ctx.fillStyle = glassGrad;
      ctx.fillRect(originX + 6, screenY + 5, fullWidth - 12, h - 10);

      // 수직 통유리 프레임
      ctx.fillStyle = '#2d2624';
      const cols = Math.max(4, Math.floor(fullWidth / 26));
      for (let i = 0; i <= cols; i++) {
        const cx = originX + 6 + ((fullWidth - 12) / cols) * i;
        ctx.fillRect(cx - 1.5, screenY + 4, 3, h - 8);
      }

      // 골드 상하 라인
      ctx.fillStyle = '#f5cf74';
      ctx.fillRect(x, screenY, w, 2.5);
      ctx.fillRect(x, screenY + h - 2.5, w, 2.5);
    } else {
      // 일반 층: 이미지의 아파트처럼 어두운 수직 코어 라인 + 촘촘한 조명 창문
      const count = windows.length || 6;
      const padX = 7;
      const usableW = Math.max(10, fullWidth - padX * 2);
      const slotW = usableW / count;
      const winW = Math.max(7, slotW - 5.5);
      const winH = h - 12;
      const winY = screenY + 6;

      // 수직 건축 강조 기둥 (좌/우 및 중앙부)
      ctx.fillStyle = 'rgba(48, 43, 45, 0.55)';
      ctx.fillRect(originX + 1.5, screenY, 3, h);
      ctx.fillRect(originX + fullWidth - 4.5, screenY, 3, h);
      if (count >= 6) {
        const midX = originX + fullWidth / 2;
        ctx.fillRect(midX - 2, screenY, 4, h);
      }

      for (let i = 0; i < count; i++) {
        const win = windows[i];
        const wx = originX + padX + i * slotW + (slotW - winW) / 2;
        if (wx + winW < x || wx > x + w) continue;

        // 창틀 (어두운 샷시)
        ctx.fillStyle = '#332f32';
        ctx.fillRect(wx - 1, winY - 1, winW + 2, winH + 2);

        // 창문 실내 조명
        if (win.kind === 'warm') {
          const pulse = 0.94 + 0.06 * Math.sin(elapsed * 1.4 + win.flickerPhase);
          const g = ctx.createLinearGradient(wx, winY, wx, winY + winH);
          g.addColorStop(0, `rgba(255, 244, 198, ${pulse})`);
          g.addColorStop(0.65, `rgba(255, 206, 108, ${pulse})`);
          g.addColorStop(1, `rgba(222, 152, 62, ${pulse})`);
          ctx.fillStyle = g;
        } else if (win.kind === 'cool') {
          const g = ctx.createLinearGradient(wx, winY, wx, winY + winH);
          g.addColorStop(0, '#f4f8ff');
          g.addColorStop(0.7, '#d6e4f7');
          g.addColorStop(1, '#9ab2cf');
          ctx.fillStyle = g;
        } else if (win.kind === 'dim') {
          const g = ctx.createLinearGradient(wx, winY, wx, winY + winH);
          g.addColorStop(0, '#968068');
          g.addColorStop(1, '#584a3e');
          ctx.fillStyle = g;
        } else {
          const g = ctx.createLinearGradient(wx, winY, wx, winY + winH);
          g.addColorStop(0, '#272f42');
          g.addColorStop(1, '#181e2c');
          ctx.fillStyle = g;
        }
        ctx.fillRect(wx, winY, winW, winH);

        // 창문 중앙 창살 & 발코니 유리 난간
        ctx.fillStyle = 'rgba(35, 32, 36, 0.55)';
        ctx.fillRect(wx + winW * 0.5 - 0.5, winY, 1, winH);
        ctx.fillStyle = 'rgba(220, 238, 255, 0.2)';
        ctx.fillRect(wx, winY + winH * 0.62, winW, 1.5);
      }

      // 층간 콘크리트 슬래브 경계선
      ctx.fillStyle = 'rgba(255, 252, 246, 0.45)';
      ctx.fillRect(x, screenY, w, 1.5);
      ctx.fillStyle = 'rgba(52, 46, 44, 0.65)';
      ctx.fillRect(x, screenY + h - 2, w, 2);
    }

    // 움직이는 블록 테두리 하이라이트 (시인성 향상)
    if (isMoving) {
      ctx.strokeStyle = 'rgba(255, 232, 160, 0.78)';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(x + 0.8, screenY + 0.8, w - 1.6, h - 1.6);
    }

    // 안착 시 금빛 플래시 효과
    if (landFlash > 0) {
      ctx.fillStyle = `rgba(255, 240, 185, ${landFlash * 0.5})`;
      ctx.fillRect(x, screenY, w, h);
    }

    ctx.restore();

    // 매 10층마다 오른쪽 옆에 작은 층수 표식 표시
    if (isSpecial && !isMoving && w > 28) {
      ctx.save();
      ctx.font = '700 11px Pretendard, sans-serif';
      ctx.fillStyle = 'rgba(255, 231, 163, 0.9)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${b.floor}F`, x + w + 8, screenY + h / 2);
      ctx.restore();
    }
  }

  // ===== 렌더링: 최고 기록 기준선 =====
  function drawBestLine() {
    if (bestScore <= 0 || gameState === 'READY') return;
    const bestWorldY = LOBBY_HEIGHT + bestScore * FLOOR_HEIGHT;
    const sy = worldToScreenY(bestWorldY);
    if (sy < 60 || sy > viewH - 30) return;

    ctx.save();
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = 'rgba(255, 224, 130, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(16, sy);
    ctx.lineTo(viewW - 16, sy);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.font = '700 11px Pretendard, sans-serif';
    ctx.fillStyle = 'rgba(255, 231, 163, 0.9)';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`BEST ${bestScore}층`, viewW - 18, sy - 4);
    ctx.restore();
  }

  // ===== 렌더링: 떨어지는 조각 / 이펙트 =====
  function drawDebris() {
    for (const d of debris) {
      const sy = worldToScreenY(d.y + d.h);
      const cx = d.x + d.w / 2;
      const cy = sy + d.h / 2;

      ctx.save();
      ctx.globalAlpha = clamp(d.alpha, 0, 1);
      ctx.translate(cx, cy);
      ctx.rotate(d.angle);
      ctx.translate(-cx, -cy);
      drawApartmentFloor(d, sy, false);
      ctx.restore();
    }
  }

  function drawEffects() {
    // 퍼펙트 충격파
    for (const sw of shockwaves) {
      const alpha = clamp(sw.life / sw.maxLife, 0, 1);
      const sy = worldToScreenY(sw.y);
      ctx.save();
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(
        sw.x - sw.expand * 0.5,
        sy - FLOOR_HEIGHT - sw.expand * 0.14,
        sw.w + sw.expand,
        FLOOR_HEIGHT + sw.expand * 0.28
      );
      ctx.restore();
    }

    // 파티클
    for (const p of particles) {
      const sy = worldToScreenY(p.y);
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, sy, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 플로팅 텍스트
    for (const ft of floatingTexts) {
      const alpha = clamp(ft.life / ft.maxLife, 0, 1);
      const sy = worldToScreenY(ft.y);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `900 ${ft.size}px Pretendard, "Malgun Gothic", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, sy);
      ctx.restore();
    }
  }

  // ===== 메인 렌더 =====
  function render() {
    ctx.clearRect(0, 0, viewW, viewH);

    // 1. 배경 (밤하늘 + 업로드 야경 아파트)
    drawBackground();

    // 2. 월드 변환 (흔들림 + 게임오버 시 줌아웃)
    ctx.save();
    if (shakeTime > 0) {
      const sx = (Math.random() - 0.5) * shakeIntensity * 2;
      const sy = (Math.random() - 0.5) * shakeIntensity * 2;
      ctx.translate(sx, sy);
    }

    if (cameraZoom !== 1) {
      const pivotX = viewW / 2;
      const pivotY = getGroundScreenY();
      ctx.translate(pivotX, pivotY);
      ctx.scale(cameraZoom, cameraZoom);
      ctx.translate(-pivotX, -pivotY);
    }

    // 최고 기록선
    drawBestLine();

    // 3. 쌓인 아파트 블록들
    for (const b of blocks) {
      const screenTopY = worldToScreenY(b.y + b.h);
      if (screenTopY > viewH + 140 || screenTopY + b.h < -140) continue;

      if (b.isLobby) {
        drawLobbyBlock(b, screenTopY);
      } else {
        drawApartmentFloor(b, screenTopY, false);
      }
    }

    // 4. 잘려 떨어지는 조각
    drawDebris();

    // 5. 현재 좌우로 움직이는 블록
    if (currentBlock) {
      const currTopY = worldToScreenY(currentBlock.y + currentBlock.h);

      // 현재 블록이 아래층과 얼마나 맞는지 미세한 가이드 빛 (초반 3층까지만 살짝 표시)
      if (score < 3 && blocks.length > 0) {
        const prev = blocks[blocks.length - 1];
        const guideY = worldToScreenY(prev.y + prev.h);
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 231, 163, 0.22)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(prev.x, guideY);
        ctx.lineTo(prev.x, currTopY);
        ctx.moveTo(prev.x + prev.w, guideY);
        ctx.lineTo(prev.x + prev.w, currTopY);
        ctx.stroke();
        ctx.restore();
      }

      drawApartmentFloor(currentBlock, currTopY, true);
    }

    // 6. 파티클 & 텍스트 이펙트
    drawEffects();

    ctx.restore();
  }

  // ===== 게임 일시정지 / 종료 관리 =====
  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function startLoop() {
    if (rafId === null) {
      lastTimestamp = 0;
      rafId = requestAnimationFrame(loop);
    }
  }

  function requestQuit() {
    if (gameState === 'CLOSED') return;
    sound.playClick();
    if (gameState === 'PLAYING') {
      isPaused = true;
      bgm.setMood('READY');
      quitOverlay.classList.remove('hidden');
    } else {
      closeGame();
    }
  }

  function resumeGame() {
    if (gameState !== 'PLAYING') return;
    sound.playClick();
    isPaused = false;
    lastTimestamp = 0;
    quitOverlay.classList.add('hidden');
    bgm.setMood('PLAYING');
  }

  function returnToMenu() {
    sound.playClick();
    isPaused = false;
    if (gameMode === 'battle' && window.battleManager) {
      window.battleManager.leaveRoom(false);
    }
    gameMode = 'solo';
    isBattleModalOpen = false;
    hideAllBattleOverlays();
    quitOverlay.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
    playHint.classList.add('hidden');
    gameState = 'READY';
    initWorld();
    bgm.setMood('READY');
    startOverlay.classList.remove('hidden');
  }

  function closeGame() {
    isPaused = false;
    isRankingOpen = false;
    isBattleModalOpen = false;
    pausedByRanking = false;
    if (window.battleManager) {
      window.battleManager.leaveRoom(false);
    }
    gameMode = 'solo';
    hideAllBattleOverlays();
    gameState = 'CLOSED';
    if (gameOverTimer) {
      clearTimeout(gameOverTimer);
      gameOverTimer = null;
    }
    bgm.stop();
    stopLoop();

    startOverlay.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
    quitOverlay.classList.add('hidden');
    rankingOverlay.classList.add('hidden');
    playHint.classList.add('hidden');
    timerWrap.classList.add('hidden');
    comboBadge.classList.add('hidden');
    closedOverlay.classList.remove('hidden');

    // 스크립트로 열린 창이나 모바일 앱/팝업인 경우 창 닫기 시도
    try {
      window.close();
    } catch {
      // 일반 브라우저 탭에서는 종료 완료 화면을 유지
    }
  }

  function reopenGame() {
    closedOverlay.classList.add('hidden');
    gameState = 'READY';
    isPaused = false;
    initWorld();
    startOverlay.classList.remove('hidden');
    bgm.setMood('READY');
    if (bgm.enabled) bgm.start();
    sound.playClick();
    startLoop();
  }

  // ===== 랭킹 UI & 등록 로직 =====
  function formatRankDate(isoStr) {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return '';
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${m}.${day}`;
  }

  function setupRankSubmitBox() {
    scoreSubmitted = false;
    rankSubmitMsg.classList.add('hidden');
    rankSubmitMsg.classList.remove('is-error');
    rankSubmitMsg.textContent = '';

    if (score < 1 || !window.rankingService) {
      rankSubmitBox.classList.add('hidden');
      return;
    }

    rankSubmitBox.classList.remove('hidden');
    nicknameInput.disabled = false;
    submitRankBtn.disabled = false;
    submitRankBtn.textContent = '랭킹 등록';
    if (!nicknameInput.value.trim()) {
      nicknameInput.value = window.rankingService.getSavedNickname();
    }
  }

  async function handleScoreSubmit() {
    if (scoreSubmitted || !window.rankingService) return;
    const rawName = nicknameInput.value.trim();
    if (!rawName) {
      rankSubmitMsg.textContent = '닉네임을 입력해 주세요 (최대 12자).';
      rankSubmitMsg.classList.add('is-error');
      rankSubmitMsg.classList.remove('hidden');
      nicknameInput.focus();
      return;
    }

    submitRankBtn.disabled = true;
    nicknameInput.disabled = true;
    submitRankBtn.textContent = '등록 중...';
    rankSubmitMsg.classList.add('hidden');
    rankSubmitMsg.classList.remove('is-error');

    try {
      const result = await window.rankingService.submitScore({
        nickname: rawName,
        floors: score,
        maxCombo,
        perfectCount,
      });

      scoreSubmitted = true;
      submitRankBtn.textContent = '등록 완료 ✓';
      sound.playPerfect(3, false);

      const modeLabel = result.mode === 'online' ? '전체' : '로컬';
      rankSubmitMsg.textContent = result.rank
        ? `🎉 ${modeLabel} ${result.rank}위로 등록되었습니다!`
        : `🎉 ${modeLabel} 랭킹에 등록되었습니다!`;
      rankSubmitMsg.classList.remove('hidden');
    } catch (err) {
      submitRankBtn.disabled = false;
      nicknameInput.disabled = false;
      submitRankBtn.textContent = '랭킹 등록';
      rankSubmitMsg.textContent = err instanceof Error ? err.message : '등록 중 오류가 발생했습니다.';
      rankSubmitMsg.classList.add('is-error');
      rankSubmitMsg.classList.remove('hidden');
    }
  }

  function renderRankingItems(items) {
    rankingList.innerHTML = '';
    const lastId = window.rankingService ? window.rankingService.lastSubmittedId : null;

    items.forEach((item, index) => {
      const rank = index + 1;
      const li = document.createElement('li');
      li.className = 'ranking-item';
      if (rank <= 3) li.classList.add(`top-${rank}`);
      if (lastId && item.id === lastId) li.classList.add('is-mine');

      const pos = document.createElement('span');
      pos.className = 'rank-pos';
      pos.textContent = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `${rank}`;

      const info = document.createElement('div');
      info.className = 'rank-info';

      const name = document.createElement('div');
      name.className = 'rank-name';
      name.textContent = item.nickname || '익명';

      const meta = document.createElement('div');
      meta.className = 'rank-meta';
      const dateStr = formatRankDate(item.created_at);
      const comboVal = item.max_combo || 0;
      meta.textContent = `최대 콤보 ${comboVal}회${dateStr ? ` · ${dateStr}` : ''}`;

      info.appendChild(name);
      info.appendChild(meta);

      const scoreEl = document.createElement('span');
      scoreEl.className = 'rank-score';
      scoreEl.textContent = `${item.floors}층`;

      li.appendChild(pos);
      li.appendChild(info);
      li.appendChild(scoreEl);
      rankingList.appendChild(li);
    });
  }

  async function loadAndRenderRankings() {
    if (!window.rankingService) return;
    rankingList.innerHTML = '';
    rankingStatus.classList.remove('hidden');
    rankingStatus.textContent = '랭킹을 불러오는 중...';

    const res = await window.rankingService.fetchTopRankings(20);
    if (res.mode === 'online') {
      rankModeBadge.textContent = '🌐 온라인 전체 랭킹';
      rankModeBadge.classList.remove('is-local');
    } else if (res.mode === 'local-fallback') {
      rankModeBadge.textContent = '📱 로컬 랭킹 (일시적 연결 오류)';
      rankModeBadge.classList.add('is-local');
    } else {
      rankModeBadge.textContent = '📱 로컬 랭킹 (온라인 DB 연동 대기)';
      rankModeBadge.classList.add('is-local');
    }

    if (!res.items || res.items.length === 0) {
      rankingStatus.classList.remove('hidden');
      rankingStatus.textContent = '아직 등록된 기록이 없습니다. 첫 1위에 도전해 보세요!';
      return;
    }

    rankingStatus.classList.add('hidden');
    renderRankingItems(res.items);
  }

  function openRankingModal() {
    if (gameState === 'CLOSED') return;
    if (gameMode === 'battle' && gameState === 'PLAYING') return;
    sound.playClick();
    isRankingOpen = true;
    if (gameState === 'PLAYING' && !isPaused) {
      isPaused = true;
      pausedByRanking = true;
      bgm.setMood('READY');
    } else {
      pausedByRanking = false;
    }
    rankingOverlay.classList.remove('hidden');
    loadAndRenderRankings();
  }

  function closeRankingModal() {
    if (!isRankingOpen) return;
    sound.playClick();
    isRankingOpen = false;
    rankingOverlay.classList.add('hidden');
    if (pausedByRanking && gameState === 'PLAYING') {
      isPaused = false;
      pausedByRanking = false;
      lastTimestamp = 0;
      bgm.setMood('PLAYING');
    }
  }

  // ===== 메인 루프 =====
  function loop(timestamp) {
    if (gameState === 'CLOSED') {
      rafId = null;
      return;
    }
    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
    lastTimestamp = timestamp;

    if (!isPaused) {
      update(dt);
    }
    render();
    rafId = requestAnimationFrame(loop);
  }

  // ===== 입력 처리 =====
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (gameState === 'PLAYING' && !isPaused) {
      dropCurrentBlock();
    }
  });

  startBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    isPaused = false;
    startGame();
  });

  startRankBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openRankingModal();
  });

  startQuitBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeGame();
  });

  restartBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    isPaused = false;
    startGame();
  });

  overRankBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openRankingModal();
  });

  overQuitBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeGame();
  });

  rankingHudBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openRankingModal();
  });

  submitRankBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    handleScoreSubmit();
  });

  nicknameInput.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.code === 'Enter') {
      e.preventDefault();
      handleScoreSubmit();
    }
  });

  rankRefreshBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    sound.playClick();
    loadAndRenderRankings();
  });

  rankCloseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeRankingModal();
  });

  rankBackBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeRankingModal();
  });

  rankingOverlay.addEventListener('click', (e) => {
    if (e.target === rankingOverlay) {
      closeRankingModal();
    }
  });

  // ===== 1:1 실시간 서바이벌 대결 UI 제어 =====
  function hideAllBattleOverlays() {
    battleHudBar.classList.add('hidden');
    battleLiveBanner.classList.add('hidden');
    battleLobbyOverlay.classList.add('hidden');
    battleCountdownOverlay.classList.add('hidden');
    battleSpectateOverlay.classList.add('hidden');
    battleResultOverlay.classList.add('hidden');
  }

  function setBattleError(msg) {
    if (!msg) {
      battleErrorMsg.classList.add('hidden');
      battleErrorMsg.textContent = '';
      return;
    }
    battleErrorMsg.textContent = msg;
    battleErrorMsg.classList.remove('hidden');
  }

  function openBattleLobby(prefillRoom = '') {
    if (gameState === 'CLOSED') return;
    sound.playClick();
    isBattleModalOpen = true;
    setBattleError('');

    if (!battleNicknameInput.value.trim() && window.rankingService) {
      battleNicknameInput.value = window.rankingService.getSavedNickname() || '';
    }
    if (prefillRoom) {
      roomCodeInput.value = prefillRoom;
    }

    battleEntryView.classList.remove('hidden');
    battleWaitView.classList.add('hidden');
    battleLobbyOverlay.classList.remove('hidden');

    if (window.battleManager && !window.battleManager.isAvailable()) {
      setBattleError('온라인 서버(Supabase) 연결이 설정되어 있어야 1:1 대결을 사용할 수 있습니다.');
    }
  }

  function closeBattleLobby() {
    isBattleModalOpen = false;
    battleLobbyOverlay.classList.add('hidden');
    setBattleError('');
  }

  function updateBattleHud(myState, opp) {
    if (!opp) return;
    battleMeName.textContent = window.battleManager ? window.battleManager.nickname : '나';
    battleMeFloor.textContent = `${myState.floors}층`;
    battleOppName.textContent = opp.nickname;
    battleOppFloor.textContent = `${opp.floors}층`;

    const diff = myState.floors - opp.floors;
    battleDiffBadge.textContent = diff === 0 ? '동점' : diff > 0 ? `+${diff}` : `${diff}`;

    if (opp.status === 'out') {
      battleOppPill.classList.add('is-out');
      battleOppState.textContent = '탈락';
      if (myState.status === 'alive' && myState.floors <= opp.floors) {
        battleLiveBanner.textContent = `🔥 상대 탈락(${opp.floors}층)! ${opp.floors + 1}층 달성 시 승리!`;
        battleLiveBanner.classList.remove('hidden');
      } else {
        battleLiveBanner.classList.add('hidden');
      }
    } else {
      battleOppPill.classList.remove('is-out');
      battleOppState.textContent = opp.combo >= 2 ? `🔥x${opp.combo}` : '생존';
      battleLiveBanner.classList.add('hidden');
    }

    // 관전 화면이 열려 있으면 실시간으로 상대 층수 갱신
    if (!battleSpectateOverlay.classList.contains('hidden')) {
      spectateMyFloor.textContent = `${myState.floors}층`;
      spectateOppLabel.textContent = `${opp.nickname} 진행 중`;
      spectateOppFloor.textContent = `${opp.floors}층`;
    }
  }

  function initBattleBindings() {
    if (!window.battleManager) return;

    window.battleManager.setCallbacks({
      onError: (msg) => {
        battleEntryView.classList.remove('hidden');
        battleWaitView.classList.add('hidden');
        battleLobbyOverlay.classList.remove('hidden');
        isBattleModalOpen = true;
        setBattleError(msg);
      },

      onRoomJoined: ({ roomCode }) => {
        setBattleError('');
        waitRoomCode.textContent = roomCode;
        copyInviteBtn.textContent = '🔗 초대 링크 복사';
        battleEntryView.classList.add('hidden');
        battleWaitView.classList.remove('hidden');
      },

      onLobbyUpdate: ({ roomCode, isHost, myNickname, opponent, readyToStart }) => {
        waitRoomCode.textContent = roomCode;
        waitMeName.textContent = myNickname;

        if (opponent) {
          waitOppCard.classList.add('is-ready');
          waitOppName.textContent = opponent.nickname;
          waitOppStatus.textContent = '입장 완료!';
          waitHintText.textContent = isHost
            ? '상대가 입장했습니다! 아래 버튼으로 대결을 시작하세요.'
            : '상대(방장)가 대결 시작을 누르기를 기다리는 중...';
        } else {
          waitOppCard.classList.remove('is-ready');
          waitOppName.textContent = '기다리는 중...';
          waitOppStatus.textContent = '접속 대기';
          waitHintText.textContent = '친구에게 초대 링크나 4자리 코드를 보내주세요.';
        }

        if (isHost) {
          battleStartMatchBtn.classList.remove('hidden');
          battleStartMatchBtn.disabled = !readyToStart;
        } else {
          battleStartMatchBtn.classList.add('hidden');
        }
      },

      onCountdown: ({ count, opponent }) => {
        sound.ensureContext();
        sound.playTimerWarn(count === 1);
        gameMode = 'battle';
        isBattleModalOpen = false;
        isPaused = false;
        startOverlay.classList.add('hidden');
        gameOverOverlay.classList.add('hidden');
        battleLobbyOverlay.classList.add('hidden');
        battleResultOverlay.classList.add('hidden');
        battleSpectateOverlay.classList.add('hidden');

        initWorld();
        countdownVsLabel.textContent = `VS ${opponent.nickname}`;
        countdownNumber.textContent = String(count);
        countdownNumber.style.animation = 'none';
        void countdownNumber.offsetWidth;
        countdownNumber.style.animation = '';
        battleCountdownOverlay.classList.remove('hidden');
      },

      onBattleBegin: ({ opponent }) => {
        battleCountdownOverlay.classList.add('hidden');
        gameMode = 'battle';
        battleRankSubmitted = false;
        initWorld();
        gameState = 'PLAYING';
        bgm.setMood('PLAYING');
        bgm.start();
        sound.playPerfect(4, false);

        battleHudBar.classList.remove('hidden');
        updateBattleHud({ floors: 0, combo: 0, status: 'alive' }, opponent);
        playHint.classList.remove('hidden');
        spawnNextBlock();
      },

      onStateSync: ({ myState, opponent }) => {
        updateBattleHud(myState, opponent);
      },

      onSpectating: ({ myState, opponent }) => {
        spectateMyFloor.textContent = `${myState.floors}층`;
        spectateOppLabel.textContent = opponent ? `${opponent.nickname} 진행 중` : '상대 진행 중';
        spectateOppFloor.textContent = opponent ? `${opponent.floors}층` : '0층';
        spectateSummaryText.textContent = `상대가 ${myState.floors + 1}층에 도달하지 못하고 탈락하면 역전 승리합니다!`;
        battleSpectateOverlay.classList.remove('hidden');
      },

      onBattleFinish: ({ outcome, subtitle, myState, opponent, myNickname }) => {
        gameState = 'GAMEOVER';
        currentBlock = null;
        bgm.setMood('GAMEOVER');
        playHint.classList.add('hidden');
        updateTimerUi();
        battleCountdownOverlay.classList.add('hidden');
        battleSpectateOverlay.classList.add('hidden');

        if (outcome === 'win') {
          sound.playPerfect(7, true);
          battleOutcomeTitle.textContent = '🏆 서바이벌 승리!';
          battleOutcomeTitle.className = 'battle-outcome-title is-win';
        } else if (outcome === 'lose') {
          sound.playGameOver();
          battleOutcomeTitle.textContent = '😢 아쉽게 패배';
          battleOutcomeTitle.className = 'battle-outcome-title is-lose';
        } else {
          sound.playClick();
          battleOutcomeTitle.textContent = '🤝 무승부!';
          battleOutcomeTitle.className = 'battle-outcome-title is-draw';
        }

        battleOutcomeSub.textContent = subtitle || '';
        resultMyName.textContent = myNickname || '나';
        resultMyFloor.textContent = `${myState.floors}층`;
        resultMyCombo.textContent = `최대 콤보 ${myState.maxCombo}회`;

        resultOppName.textContent = opponent ? opponent.nickname : '상대';
        resultOppFloor.textContent = opponent ? `${opponent.floors}층` : '0층';
        resultOppCombo.textContent = opponent ? `최대 콤보 ${opponent.maxCombo}회` : '최대 콤보 0회';

        resultMyBox.classList.toggle('is-winner', outcome === 'win');
        resultOppBox.classList.toggle('is-winner', outcome === 'lose');

        battleRematchBtn.disabled = !opponent || opponent.reason === 'disconnect';
        battleRematchBtn.textContent = '🔁 재대결 신청';
        battleRematchStatus.classList.add('hidden');
        battleRematchStatus.textContent = '';

        battleRankSubmitted = false;
        battleRegisterRankBtn.disabled = myState.floors < 1;
        battleRegisterRankBtn.textContent = '🏆 랭킹 등록';

        battleResultOverlay.classList.remove('hidden');
      },

      onRematchUpdate: ({ myReady, oppReady }) => {
        battleRematchStatus.classList.remove('hidden');
        if (myReady && oppReady) {
          battleRematchStatus.textContent = '양쪽 모두 수락! 곧 재대결을 시작합니다...';
        } else if (myReady) {
          battleRematchBtn.disabled = true;
          battleRematchBtn.textContent = '응답 대기 중...';
          battleRematchStatus.textContent = '상대방의 재대결 수락을 기다리는 중입니다.';
        } else if (oppReady) {
          battleRematchStatus.textContent = '상대방이 재대결을 신청했습니다! 재대결 버튼을 눌러주세요.';
        }
      },

      onOpponentLeftAfterMatch: () => {
        battleRematchBtn.disabled = true;
        battleRematchStatus.textContent = '상대방이 방을 나갔습니다.';
        battleRematchStatus.classList.remove('hidden');
      },

      onRoomLeft: () => {
        gameMode = 'solo';
        isBattleModalOpen = false;
        hideAllBattleOverlays();
        gameState = 'READY';
        initWorld();
        bgm.setMood('READY');
        startOverlay.classList.remove('hidden');
      },
    });
  }

  // ===== 입력 처리 =====
  startBattleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openBattleLobby();
  });

  battleLobbyCloseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    sound.playClick();
    closeBattleLobby();
  });

  createRoomBtn.addEventListener('click', async (e) => {
    e.stopPropagation();
    sound.ensureContext();
    sound.playClick();
    setBattleError('');
    createRoomBtn.disabled = true;
    createRoomBtn.textContent = '방 생성 중...';
    try {
      await window.battleManager.createRoom(battleNicknameInput.value);
    } catch (err) {
      setBattleError(err instanceof Error ? err.message : '방 생성에 실패했습니다.');
    } finally {
      createRoomBtn.disabled = false;
      createRoomBtn.textContent = '새 방 만들기 (4자리 코드)';
    }
  });

  joinRoomBtn.addEventListener('click', async (e) => {
    e.stopPropagation();
    sound.ensureContext();
    sound.playClick();
    setBattleError('');
    joinRoomBtn.disabled = true;
    joinRoomBtn.textContent = '입장 중...';
    try {
      await window.battleManager.joinRoom(roomCodeInput.value, battleNicknameInput.value, false);
    } catch (err) {
      setBattleError(err instanceof Error ? err.message : '방 입장에 실패했습니다.');
    } finally {
      joinRoomBtn.disabled = false;
      joinRoomBtn.textContent = '입장하기';
    }
  });

  roomCodeInput.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.code === 'Enter') {
      e.preventDefault();
      joinRoomBtn.click();
    }
  });

  battleNicknameInput.addEventListener('keydown', (e) => {
    e.stopPropagation();
  });

  copyInviteBtn.addEventListener('click', async (e) => {
    e.stopPropagation();
    sound.playClick();
    if (!window.battleManager) return;
    const url = window.battleManager.getInviteUrl();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const tmp = document.createElement('textarea');
        tmp.value = url;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
      }
      copyInviteBtn.textContent = '✅ 링크 복사 완료!';
      setTimeout(() => {
        copyInviteBtn.textContent = '🔗 초대 링크 복사';
      }, 2200);
    } catch {
      copyInviteBtn.textContent = `방 코드: ${window.battleManager.roomCode}`;
    }
  });

  battleStartMatchBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    sound.ensureContext();
    sound.playClick();
    if (window.battleManager) {
      window.battleManager.requestStartMatch();
    }
  });

  leaveRoomBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    sound.playClick();
    if (window.battleManager) {
      window.battleManager.leaveRoom(true);
    }
  });

  spectateLeaveBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    sound.playClick();
    if (window.battleManager) {
      window.battleManager.leaveRoom(true);
    }
  });

  battleRematchBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    sound.playClick();
    if (window.battleManager) {
      window.battleManager.requestRematch();
    }
  });

  battleRegisterRankBtn.addEventListener('click', async (e) => {
    e.stopPropagation();
    if (battleRankSubmitted || !window.rankingService || !window.battleManager) return;
    const my = window.battleManager.myState;
    if (my.floors < 1) return;

    battleRegisterRankBtn.disabled = true;
    battleRegisterRankBtn.textContent = '등록 중...';
    try {
      const res = await window.rankingService.submitScore({
        nickname: window.battleManager.nickname,
        floors: my.floors,
        maxCombo: my.maxCombo,
        perfectCount: my.perfectCount,
      });
      battleRankSubmitted = true;
      battleRegisterRankBtn.textContent = res.rank ? `등록 완료 (${res.rank}위)` : '등록 완료 ✓';
      sound.playPerfect(3, false);
    } catch {
      battleRegisterRankBtn.disabled = false;
      battleRegisterRankBtn.textContent = '등록 실패 (재시도)';
    }
  });

  battleExitBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    sound.playClick();
    if (window.battleManager) {
      window.battleManager.leaveRoom(true);
    }
  });

  // ===== 기존 게임 입력 =====
  quitBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    requestQuit();
  });

  resumeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    resumeGame();
  });

  toMenuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    returnToMenu();
  });

  confirmQuitBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeGame();
  });

  reopenBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    reopenGame();
  });

  bgmToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    bgm.toggle();
  });

  soundToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    sound.toggleMute();
  });

  // 첫 사용자 인터랙션 시 브라우저 오디오 정책 해제 후 BGM 자연스럽게 시작
  function unlockBgmOnFirstGesture() {
    if (gameState !== 'CLOSED' && bgm.enabled && !bgm.running) {
      bgm.start();
    }
  }
  window.addEventListener('pointerdown', unlockBgmOnFirstGesture, { once: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (bgm.running) bgm.stop();
    } else if (gameState !== 'CLOSED' && bgm.enabled && sharedAudioCtx) {
      bgm.start();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;

    // 입력창 포커스 중에는 게임 단축키 무시
    const active = document.activeElement;
    if (active === nicknameInput || active === battleNicknameInput || active === roomCodeInput) {
      if (e.code === 'Escape') {
        active.blur();
      }
      return;
    }

    if (e.code === 'Escape') {
      e.preventDefault();
      if (isRankingOpen) {
        closeRankingModal();
      } else if (isBattleModalOpen && battleWaitView.classList.contains('hidden')) {
        closeBattleLobby();
      } else if (isPaused) {
        resumeGame();
      } else {
        requestQuit();
      }
      return;
    }

    if (isPaused || isRankingOpen || isBattleModalOpen || gameState === 'CLOSED') return;

    if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'Enter') {
      e.preventDefault();
      if (gameState === 'PLAYING') {
        dropCurrentBlock();
      } else if (gameState === 'READY' && gameMode === 'solo') {
        startGame();
      } else if (gameState === 'GAMEOVER' && gameMode === 'solo' && !gameOverOverlay.classList.contains('hidden')) {
        startGame();
      }
    } else if (e.code === 'KeyR' && gameState === 'GAMEOVER' && gameMode === 'solo') {
      e.preventDefault();
      startGame();
    } else if (e.code === 'KeyB') {
      bgm.toggle();
    } else if (e.code === 'KeyM') {
      sound.toggleMute();
    }
  });

  window.addEventListener('resize', handleResize);

  // ===== 시작 =====
  handleResize();
  initWorld();
  initBattleBindings();
  startLoop();

  // 초대 링크(?room=1234)로 접속 시 자동으로 1:1 대결 입장 모달 열기
  try {
    const inviteRoom = new URLSearchParams(window.location.search).get('room');
    if (inviteRoom && /^\d{4}$/.test(inviteRoom.trim())) {
      openBattleLobby(inviteRoom.trim());
    }
  } catch {
    // ignore URL parse error
  }
})();
