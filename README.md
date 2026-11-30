# jhmin

민지현 소개 페이지. 기존 디자인으로 대표 경력, 프로젝트, 저술 및 강의, 학력을 한국어와 영어로 소개합니다.

https://blairmj.github.io/jhmin/

영문 바로가기: https://blairmj.github.io/jhmin/?lang=en

상단의 한국어 / EN 메뉴로 현재 페이지에서 언어를 전환합니다. 선택은 브라우저에 저장되며, URL의 lang=ko 또는 lang=en이 저장된 선택보다 우선합니다. 경로, 프로젝트 위치, 다른 URL 매개변수는 언어 전환 시 유지됩니다.

수정할 파일:
- src/content.ko.json: 경력, 프로젝트, 학력 등 한국어 원문
- src/en.json: 한국어 문구에 대응하는 영어 번역
- src/app.js: 페이지와 언어 전환
- src/language.css: 언어 전환과 반응형 스타일
- src/index.template.html: HTML 템플릿

Node.js에서 node scripts/build-bilingual.cjs를 실행하면 번역 누락을 검사하고 assets와 index.html을 생성합니다. npm 설치는 필요하지 않습니다. 기존 React 런타임과 원래 스타일시트를 재사용합니다. GitHub Pages는 main 브랜치의 루트에서 배포합니다.

연락처: lnshore@naver.com

