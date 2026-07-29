# 푸른산청 - 지역 홍보 사이트

자연과 문화가 숨 쉬는 도시 "푸른산청" 지역 홍보 사이트입니다.
HTML, CSS, JavaScript만으로 구성된 순수 프론트엔드 정적 사이트로 별도 빌드 없이 바로 실행할 수 있습니다.

## 폴더 구조

```
DigitalSprout/
├── index.html              # 메인 페이지 (히어로 슬라이더, 날씨 위젯)
├── 404.html                # 페이지 없음 (404) 페이지
├── css/
│   └── style.css           # 공통 스타일시트 (반응형 + 인터랙션 컴포넌트)
├── js/
│   ├── main.js             # 공통 스크립트 (14개 기능 모듈)
│   └── guestbook.js        # 방명록 스크립트 (Supabase 연동)
├── images/
│   └── favicon.svg         # 파비콘
└── pages/
    ├── about.html          # 지역소개
    ├── attractions.html    # 관광명소 (실시간 검색 + 상세 모달)
    ├── events.html         # 축제/이벤트
    ├── products.html       # 향토특산물 (실시간 검색 + 상세 모달)
    ├── accommodation.html  # 숙박/음식 (탭 + 상세 모달)
    ├── gallery.html        # 갤러리 (라이트박스)
    ├── guestbook.html      # 방명록 (Supabase 연동)
    └── contact.html        # 방문문의 (폼 + FAQ 아코디언)
```

## 핵심 기능

### 인터랙티브 기능 (JavaScript)

| 기능 | 설명 | 위치 |
|------|------|------|
| 히어로 슬라이더 | 3개 슬라이드 자동 전환, 도트/화살표/터치 스와이프 | index.html |
| 갤러리 라이트박스 | 이미지 클릭 시 전체화면 확대, 키보드/스와이프 탐색 | gallery.html |
| 카드 상세 모달 | 명소/특산물/숙박 카드 클릭 시 운영정보·특징 모달 | attractions/products/accommodation |
| 실시간 검색 필터 | 입력 즉시 카드 필터링 + 카테고리 필터 + 결과 없음 메시지 | attractions/products |
| FAQ 아코디언 | 질문 클릭 시 답변 슬라이드 펼침 | contact.html |
| 스크롤 리빌 | 섹션/카드가 화면 진입 시 페이드인 애니메이션 | 전체 |
| 숫자 카운트업 | 통계 숫자가 올라가는 애니메이션 | index.html |
| 날씨 위젯 | 목업 현재 날씨 + 3일 예보 | index.html |
| 탭 메뉴 | 카테고리별 콘텐츠 전환 | attractions/accommodation/gallery |
| 모바일 햄버거 | 애니메이션 토글 + 바깥 클릭 닫기 | 전체 |
| 상단 이동 버튼 | 스크롤 시 나타나는 탑 버튼 | 전체 |
| 방명록 | Supabase 연동 방명록 (작성/삭제/페이지네이션) | guestbook.html |

### 필수 레이아웃 요소

| 요소 | 위치 |
|------|------|
| 고정 헤더 + 네비게이션 | 전체 |
| 푸터 (사이트맵, 고객센터, 저작권) | 전체 |
| 빵조각(Breadcrumb) | 서브 페이지 |
| 퀵 메뉴 (4종) | index.html |
| 공지사항/새소식 게시판 | index.html |
| 페이지네이션 | attractions/products/gallery |
| 정보 배너 (CTA) | index/products/gallery |
| 반응형 (데스크톱/태블릿/모바일) | 전체 |
| 파비콘 | 전체 |
| 404 페이지 | 404.html |

## 실행 방법

`index.html` 파일을 웹 브라우저로 열면 됩니다.

```bash
# (권장) 로컬 서버 실행
python -m http.server 8000
# 이후 http://localhost:8000 접속
```

## 커스터마이징 가이드

- **색상 변경**: `css/style.css` 상단 `:root` 변수 수정
- **지역명 변경**: "푸른산청" → 원하는 지역명으로 일괄 변경
- **이미지 교체**: 현재 Unsplash 임시 이미지 사용, `images/` 폴더에 실제 이미지 추가 후 경로 변경
- **슬라이드 추가**: `index.html`의 `.hero-slide` 블록 복사 후 이미지/텍스트 수정 (도트는 자동 생성)
- **상세정보 추가**: `js/main.js`의 `details` 객체에 `data-card-id` 키로 정보 추가
- **지도 연동**: `pages/contact.html`의 지도 영역에 카카오맵/네이버맵 embed 코드 삽입
- **폼 연동**: `pages/contact.html`의 폼 제출 처리를 백엔드 API 또는 폼 서비스로 연동
- **날씨 연동**: `js/main.js` 날씨 위젯 영역을 실제 날씨 API로 교체
- **방명록 Supabase 설정**: `js/guestbook.js` 상단의 `SUPABASE_URL`과 `SUPABASE_KEY`를 본인 프로젝트 값으로 변경
