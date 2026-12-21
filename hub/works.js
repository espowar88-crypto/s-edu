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
  subtitle: "별을 눌러 자료로 항해해요",

  works: [
    {
      id: "star-spectrum",
      title: "별의 스펙트럼",
      sub: "장애인식개선교육 · 3차시",
      desc: "사람마다 편한 방법이 다르다는 걸 놀이와 퀴즈로 배워요. 특수학교·일반학교에 맞춰 내용과 난이도를 고를 수 있어요.",
      tags: ["학생 수업", "3차시", "난이도 3단계"],
      url: "https://star-lesson.pages.dev/lesson/",
      img: "img/star-spectrum.webp"
    },
    {
      id: "case-file",
      title: "케이스 파일",
      sub: "진짜일까? 가짜일까?",
      desc: "탐정이 되어 사건 파일을 열고, 멈추고 살펴보며 진짜와 가짜를 가려내요. 학습지도 함께 있어요.",
      tags: ["학생 수업", "탐정 놀이", "학습지"],
      url: "https://ai-detective-6uy.pages.dev/",
      img: "img/case-file.webp"
    },
    {
      id: "vibe-dictionary",
      title: "바이브코딩 용어사전",
      sub: "별빛 도서관 · 용어 218개",
      desc: "AI에게 화면·움직임·디자인을 부탁할 때 쓰는 말을 그림과 생활 속 비유로 풀었어요.",
      tags: ["선생님용", "그림 사전"],
      url: "https://vibe-dictionary.espowar.workers.dev/",
      img: "img/vibe-dictionary.webp"
    },
    {
      id: "new-teacher-training",
      title: "수업 하나 이렇게 만들어요",
      sub: "저경력 교사 연수 · 약 20분",
      desc: "AI가 70점짜리 초안을 빠르게 만들고, 나머지 30점은 선생님이 우리 반에 맞춰요. 초등 5학년 수학 「많고 적음을 비교해요」를 예로 부탁 글 쓰기부터 수업 자료 완성까지 따라가요.",
      tags: ["선생님 연수", "AI 활용", "영상 포함"],
      url: "training/",
      img: "img/training.webp"
    },
    {
      id: "cheongseon-go",
      title: "청선별GO",
      sub: "학교 약속 연습 게임",
      desc: "청이, 선이와 함께 등교부터 하교까지 하루를 보내며 안전·존중·책임감 약속을 연습해요. 약속을 지키면 스티커를 모으고, 모은 스티커는 인쇄해서 오려 붙일 수 있어요.",
      tags: ["학생 수업", "긍정적 행동지원", "교실 TV용"],
      url: "cheongseon-go/",
      img: "img/cheongseon-go.webp"
    }
  ]
};
