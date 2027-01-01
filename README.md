# OntaLab · 영어 스터디

온타리오(OCDSB) 과목 순서로 만든 Grade 7~12 영어 학습 앱입니다. 설치나 서버 없이 `index.html`을 열면 됩니다. 화면은 한국어와 영어로 바꿀 수 있습니다.

**Microsoft Edge로 여는 것을 권합니다.** Edge에는 자연스러운 영어 음성(Natural)이 들어 있습니다. Chrome은 Google 음성을 씁니다.

| 학년 | 과목 | 단원 |
|---|---|---|
| 7, 8 | Language (2023) | 4 + 4 |
| 9 | ENL1W (2023) | 4 |
| 10 | ENG2D (2007) + OSSLT | 4 |
| 11 | NBE3U | 4 |
| 12 | ENG4U (2007) | 4 |

## 기능

- **단원**: 개념 → 지문 20개(기본 10, 중급 5, 고급 5) 읽고 듣기 → 지문마다 문제 → 글쓰기
- **요약**: 단원의 개념, 문장·문법, 예제를 한 장으로 줄인 마인드맵
- **수업 작품**: 8, 9학년 단원마다 2편. 저작권이 끝난 작품의 원문과, 저작권이 있는 작품을 읽을 때 돕는 새 글. 시험에는 나오지 않음
- **읽어 주기**: 모든 지문. 읽는 문장 표시, 문장을 눌러 그 자리부터 듣기, 반복, 속도, 음성 고르기, 글 가리고 듣기
- **글쓰기 훈련**: 뉴스 기사 5W1H, 의견 에세이, 요약, 100단어 답, PEEL, 인용문 해석, 대학 지원 짧은 글. 뼈대 채우기 → 합치기 → 자동 점검 → 스스로 채점 → 모범 글
- **페이지 목차**: 단원 화면에서 탭, 지문, 소제목으로 바로 감. 넓은 화면은 옆에 늘 보이고 휴대폰은 📑 단추로 엶
- **학교 시험**: 단원평가, 중간고사, 기말고사. 중간고사와 기말고사는 학년마다 10회, 단원평가는 2회. 같은 회차는 언제나 같은 문제, 랜덤은 볼 때마다 다른 문제. 객관식은 자동 채점, 서술형과 에세이는 채점 기준을 보고 스스로 채점. 풀다가 나가도 이어서 풀 수 있고 인쇄할 수 있음
- **OSSLT 연습**: 세션 A(65분)·B(75분)
- **카드**: 문학 용어 36개와 학년별 단어. 카드마다 외우는 법(연상)과 예문 3개
- **단어 게임**: 번개 퀴즈, 짝 맞추기, 글자 맞추기, 카드 시험(15문제). 최고 기록을 저장하고, 시험에서 틀린 단어는 외울 카드로 돌아감
- 오답노트, 내 기록

자동 점검은 규칙으로 고칠 곳을 찾는 도구이며 점수가 아닙니다. AI를 쓰지 않습니다.

## 앱처럼 설치하기

https://eggdadgwun.github.io/english-study/ 를 열고 설치합니다. 한 번 연 뒤에는 인터넷 없이도 열립니다. 인터넷이 있어야 나오는 음성은 오프라인에서 들리지 않을 수 있습니다.

- **안드로이드, 컴퓨터 (Chrome, Edge)**: 위쪽 **앱 설치** 단추
- **아이폰, 아이패드 (Safari)**: 공유 → 홈 화면에 추가. 학습 기록은 Safari와 따로 저장됩니다.

## 개인정보

기록과 쓴 글은 이 기기의 브라우저에만 저장됩니다. Edge의 Natural 음성과 Chrome의 Google 음성은 읽을 글(앱의 지문, 단어, 모범 글)을 Microsoft나 Google 서버로 보내 소리로 바꿉니다. 학생이 쓴 글은 기기 안의 음성으로만 읽습니다.

## 파일

- `js/content/*.js` 단원 글과 문제. 쓰는 형식은 `js/core.js` 맨 위에 있습니다.
- `js/content/maps.js` 단원마다 보는 마인드맵 요약. 쓰는 형식은 그 파일 맨 위에 있습니다.
- `js/content/exam*.js` 시험 전용 지문과 문제 · `js/exam.js` 시험지 구성, 형식 설명, 채점 비율
- `js/frames.js` 글틀, 글쓰기 과제, 자동 점검 · `js/tts.js` 읽어 주기 · `js/app.js` 화면
- `manifest.webmanifest` 앱 이름과 아이콘 · `sw.js` 오프라인 저장 · `js/pwa.js` 설치 단추
- `tests/test.mjs` 검사: `node tests/test.mjs`

새 버전을 낼 때는 `js/version.js`와 `CHANGELOG.md`의 숫자를 함께 올립니다.

## 근거

- 과목: https://www.dcp.edu.gov.on.ca/en/course-descriptions-and-prerequisites/english
- OSSLT 형식: https://www.eqao.com/the-assessments/osslt/ 와 EQAO 의 *Unpacking the OSSLT*(2026)
- 기말시험 비율(2026-27학년도부터 9~10학년 20%, 11~12학년 25%): https://www.ontario.ca/page/growing-success-assessment-evaluation-and-reporting-ontario-schools-kindergarten-grade-12
- 12학년 기말고사 구성과 에세이 채점 비율: OCDSB *ENG4U Student Handbook*(날짜 없는 예전 자료) https://earlofmarchss.ocdsb.ca/download/460921
- 7~8학년 시험과 모든 중간고사, 단원평가는 공식 형식을 찾지 못해 이 앱이 정한 연습 형식입니다.

지문과 문제는 새로 쓴 것이며(셰익스피어, 메리 셸리, 테니슨, 오언, 소로, 포, 몽고메리 등 저작권이 끝난 작품 제외) 교육부, OCDSB, EQAO의 공식 자료가 아닙니다.
