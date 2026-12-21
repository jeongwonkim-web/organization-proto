# Decathlon Korea Store Network & Team Directory

React 19, TypeScript, Vite 8, Tailwind CSS 4 기반의 독립 실행형 내부 프로토타입이다.

## 로컬 개발

Node.js 22.13 이상과 pnpm 11.25.0을 사용한다. 프로젝트 루트에서 실행한다.

- `pnpm install --frozen-lockfile`로 잠금 파일의 버전을 설치한다.
- `pnpm dev`로 개발 서버를 시작한다. 기본 주소는 http://127.0.0.1:8443 이며 PORT 환경 변수로 포트를 바꿀 수 있다.
- `pnpm build`로 TypeScript 검사 후 dist 디렉터리에 프로덕션 파일을 생성한다.
- `pnpm preview`로 빌드 결과를 로컬에서 확인한다. 기본 포트는 4173이다.
- `pnpm format`은 oxfmt를 실행한다. 수정 범위 밖의 일괄 포맷은 피한다.

## 파일과 디자인 기준

- src/main.tsx가 전역 CSS를 가져오고 App을 마운트한다.
- src/App.tsx에 지도, 매장 상세, 조직도, 팀 목록과 프로토타입 데이터가 있다.
- src/index.css에서 Tailwind를 먼저 가져온다. 글꼴 선언은 그 뒤에 두고 전역 요소 기본값은 base 레이어에 둔다.
- public/assets와 public/favicon.png가 원본 시각 자산이다. public/fonts에 기존 Inter와 Noto Sans KR 글꼴 및 라이선스가 있다. 정적 파일 경로는 사이트 루트를 기준으로 한다.
- 기존 화면을 디자인 기준으로 삼는다. 브랜드 색상 #3643BA, Orbit, 사이드바, 지도 경계와 핀 위치, 조직도, 한영 서체 및 간격을 유지한다.
- 매장·직원·집계값은 출처 검증 전까지 샘플로 취급한다. 빈 필드를 추정해서 채우지 않는다.
- 인증, 데이터베이스, 외부 API, 프레임워크 추가에는 승인이 필요하다. 사용자가 요청한 경우 프로토타입을 공개 배포할 수 있다. 현재 프로토타입에 등록된 이메일은 공개 배포에 포함할 수 있다.

원본 체크포인트와 검증 범위, 후속 과제는 PHASE1-AUDIT.md에 기록했다.
