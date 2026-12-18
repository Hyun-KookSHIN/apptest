// 환경변수(GitHub Secrets 또는 로컬 config.local.js)로 주입되는 공개 설정
// 실제 키는 이 파일에 직접 적지 말고 .env / GitHub Secrets를 사용하세요.
window.APP_CONFIG = window.APP_CONFIG || {
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: '',
};
