/*
  ★ 자료실에 올릴 작업물 목록 ★
  새 자료를 올릴 때는 아래 works 목록 맨 끝에 { ... } 한 덩어리만 더하면
  우주에 별이 하나 새로 생기고, 가까운 별과 선으로 이어져요.
  color 를 적으면 그 색 별이 되고, 안 적으면 순서대로 색이 정해져요.

  img  : 팝업에 뜨는 대표 이미지 (img 폴더에 넣은 파일 이름, 가로 16:9 권장)
  url  : 눌렀을 때 열 주소
*/
window.HUB = {
  kicker: "벵가의",
  title: "특수교육 아카이브",
  subtitle: "별을 눌러 원하는 곳으로 항해해요",

  works: [
    {
      id: "star-spectrum",
      title: "별의 스펙트럼",
      sub: "장애인식개선교육",
      desc: "1차시에는 친구와 나에게 편한 방법을 고르고, 2차시에는 막힌 곳을 찾아 교실을 바꿔요. 3차시에는 내 뜻을 전하고 친구의 대답을 기다려 봅니다. 특수학교용과 일반학교용이 따로 있고, 놀이와 퀴즈 난이도는 세 단계예요.",
      tags: ["학생 수업", "특수학교·일반학교", "난이도 3단계"],
      url: "https://star-lesson.pages.dev/lesson/",
      img: "img/star-spectrum.webp"
    },
    {
      id: "case-file",
      title: "케이스 파일",
      sub: "디지털 범죄 예방 교육",
      desc: "수상한 택배 문자, 공짜 날개, 엄마의 전화, 친구의 부탁. 탐정이 되어 사건 네 개를 풀며 멈추고, 확인하고, 어른에게 말하는 연습을 해요. 학습지는 특수학교 가·나·다와 초등 학년군별로 나뉘어 있고 교사용 지도안도 있어요.",
      tags: ["학생 수업", "수준별 학습지", "교사용 지도안"],
      url: "https://ai-detective-6uy.pages.dev/",
      img: "img/case-file.webp"
    },
    {
      id: "vibe-dictionary",
      title: "바이브코딩 용어사전",
      sub: "AI에게 부탁할 때 쓰는 용어 218개",
      desc: "바이브코딩은 AI에게 말로 부탁해서 화면이나 프로그램을 만드는 일이에요. 그때 쓰는 낱말을 그림과 생활 속 비유로 풀고, 어떻게 부탁하면 되는지 예문도 실었어요. 이름이나 초성으로 찾을 수 있어요.",
      tags: ["선생님용", "그림 사전", "부탁 예문"],
      url: "https://vibe-dictionary.espowar.workers.dev/",
      img: "img/vibe-dictionary.webp"
    },
    {
      id: "new-teacher-training",
      title: "수업 하나 이렇게 만들어요",
      sub: "AI로 수업 만들기 연수 자료",
      desc: "AI에게 우리 반을 소개하는 글부터 PPT, 학습지, 놀이가 나오기까지 한 차시를 따라가요. 지적장애 학급의 5학년 수학 「많고 적음을 비교해요」가 예시예요. 초안은 AI가 쓰고, 우리 반에 맞추는 일은 선생님이 해요.",
      tags: ["선생님 연수", "저경력 교사", "영상 포함"],
      url: "training/",
      img: "img/training.webp"
    },
    {
      id: "cheongseon-go",
      title: "청선별GO",
      sub: "학교차원 PBS · 기대행동 연습 게임",
      desc: "학교버스, 교실, 복도, 화장실, 엘리베이터, 급식실, 도서관에서 안전·존중·책임감 약속을 연습해요. 청이와 선이 가운데 한 명을 골라 아홉 장면을 지나요. 모은 스티커는 인쇄해서 오려 붙일 수 있어요.",
      tags: ["학생 수업", "긍정적 행동지원", "교실 TV용"],
      url: "cheongseon-go/",
      img: "img/cheongseon-go.webp"
    }
  ]
};
