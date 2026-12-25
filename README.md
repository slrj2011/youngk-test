# 영크크 펄스 (GenRank Trend Hub & Bot)

2026 모바일 에디토리얼 무드(오버사이즈 타이포, 벤토 그리드, 반-AI 슬롭 절제)로 설계한 **AI 브랜드 추천 순위 변화 그래프 · 근처 매장 연결 · 상승/하락 예측 게임 · 대화형 브리핑 봇** 웹 서비스입니다.

- **배포 주소**: https://mellifluous-lokum-57dbd9.netlify.app
- **GitHub 저장소**: https://github.com/slrj2011/youngk-test
- **출처**: [GenRank.com](https://www.genrank.com/)

## 주요 기능

1. **주간 순위 변화 & 상승·하락 그래프 (`트렌드`)**
   - 카테고리(커피·배달·편의점·스포츠·테크·뷰티·패션)별 브랜드의 주간 순위 추이를 인라인 SVG 꺾은선 그래프로 시각화합니다.
   - 상승세(▲), 하락세(▼), 변동 폭, 측정 주를 함께 표시해 단순 순위표가 아닌 흐름 변화를 바로 읽을 수 있습니다.
2. **추천 브랜드 공식 링크 & 가까운 곳 위치 연결**
   - 각 브랜드 카드마다 공식 홈페이지 링크와 네이버 지도·구글 지도 주변 매장 검색 링크를 제공합니다.
   - 사용자가 원할 때만 현재 위치(GPS) 권한을 요청해 가까운 검색으로 이어집니다.
3. **상승/하락 예측 미니 게임 (`게임`)**
   - 기존 `영크크 vs 늙크크` 게임 감각을 이어받아, 카테고리에서 이번 주 상승한 브랜드를 직접 찍고 곧바로 근거 그래프와 비교표로 이동할 수 있습니다.
4. **대화형 브리핑 봇 (`봇`)**
   - 브랜드명이나 질문을 입력하면 추천 순위, 변동 추이, 공식 링크, 가까운 매장 찾기, GenRank.com 원문 링크를 카드 형태로 즉시 답합니다.
5. **구글 로그인 & 실시간 TOP 100 랭킹 (`랭킹`)**
   - Google OAuth 2.0 로그인 후 Supabase(서울 리전 `ap-northeast-2`)에 실제 로그인 사용자의 최고 연승 기록만 저장합니다.
6. **상태 안내 & 캐싱**
   - 응답 지연, 빈 결과, API 오류 시 화면 상단 배너로 상태를 알리고 다시 시도 버튼을 제공합니다. `localStorage`에 캐시하고 새 측정 주가 확인되면 자동으로 갱신합니다.

## 사용한 GenRank.com API 경로

서버리스 프록시(`/api/genrank` → `netlify/functions/genrank.js`)가 환경 변수 `GENRANK_API_KEY`를 읽어 아래 경로를 호출합니다.

- `GET https://www.genrank.com/api/v2/runs` (측정 주 확인)
- `GET https://www.genrank.com/api/v2/categories/{category}/rankings?language=ko` (카테고리 랭킹 조회)
- `GET https://www.genrank.com/api/v2/categories/{category}/questions?language=ko` (질문 목록 조회)

## 안전한 API 키 설정 방법 (중요)

저장소와 클라이언트 코드에는 비밀 API 키(`GENRANK_API_KEY`, `sb_secret_...`)를 절대 포함하지 않습니다.

1. **Netlify 대시보드**에서 배포된 사이트를 엽니다.
2. **Site configuration → Environment variables**로 이동합니다.
3. 키 이름 `GENRANK_API_KEY`, 값에 발급받은 GenRank API 키(`grk_...`)를 입력하고 저장합니다.
4. **Deploys → Trigger deploy**로 다시 배포하면 `/api/genrank`가 서버 측에서 안전하게 인증 호출을 수행합니다.

## 로컬 실행 방법

정적 화면 미리보기:
```bash
python3 -m http.server 8000
```
Netlify Functions(`/api/genrank`)까지 로컬에서 테스트할 경우 Netlify CLI를 사용합니다.
```bash
GENRANK_API_KEY=your_key_here netlify dev
```

## 출처 표기

모든 AI 브랜드 추천 순위 데이터의 출처는 **GenRank.com**(https://www.genrank.com/)입니다..
