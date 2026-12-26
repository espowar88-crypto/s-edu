/*
  ★ 자료실에 올릴 작업물 목록 ★
  새 자료를 올릴 때는 아래 works 목록에 { ... } 한 덩어리만 더하면
  그 주제의 별 둘레에 작은 별이 하나 생기고, 목록에도 나와요.

  topic : 어느 주제에 넣을지. safe(안전) heart(마음과 행동) life(생활과 지역사회) learn(배움과 계절) teacher(선생님 자료)
          빠뜨리면 별자리에는 안 나오고 목록 맨 끝 "그 밖의 자료"에 나와요
  img   : 대표 이미지 (img 폴더에 넣은 파일 이름, 가로 16:9)
          같은 이름의 작은 그림(312x176)을 thumb 폴더에 함께 넣으면 가볍게 열려요. 없으면 큰 그림이 대신 나와요
  url   : 눌렀을 때 열 주소
  inside : true 면 홈 화면에 추가한 아카이브에서 띠 없이 연다 (자료 안에 아카이브로 돌아오는 단추가 있을 때만)
*/
window.HUB = {
  kicker: "벵가의",
  title: "특수교육 아카이브",

  // 별자리의 주제 별 다섯 개. 이름과 색은 바꿔도 되지만 개수는 다섯 개로 두세요 (자리는 sky.js 의 plan)
  topics: [
    { id: "safe", name: "안전", short: "안전", c: "#ff9d8a" },
    { id: "heart", name: "마음과 행동", short: "마음", c: "#ffd27a" },
    { id: "life", name: "생활과 지역사회", short: "생활", c: "#7fe0c8" },
    { id: "learn", name: "배움과 계절", short: "배움", c: "#9db8ff" },
    { id: "teacher", name: "선생님 자료", short: "선생님", c: "#e0a8ff" }
  ],

  works: [
    {
      id: "star-spectrum",
      topic: "heart",
      title: "별의 스펙트럼",
      sub: "장애인식개선교육",
      desc: "1차시에는 친구와 나에게 편한 방법을 고르고, 2차시에는 막힌 곳을 찾아 교실을 바꿔요. 3차시에는 내 뜻을 전하고 친구의 대답을 기다려 봅니다. 특수학교용과 일반학교용이 따로 있고, 놀이와 퀴즈 난이도는 세 단계예요.",
      tags: ["학생 수업", "특수학교·일반학교", "난이도 3단계"],
      url: "https://star-lesson.pages.dev/lesson/",
      img: "img/star-spectrum.webp"
    },
    {
      id: "case-file",
      topic: "safe",
      title: "케이스 파일",
      sub: "디지털 범죄 예방 교육",
      desc: "수상한 택배 문자, 공짜 날개, 엄마의 전화, 친구의 부탁. 탐정이 되어 사건 네 개를 풀며 멈추고, 확인하고, 어른에게 말하는 연습을 해요. 학습지는 특수학교 가·나·다와 초등 학년군별로 나뉘어 있고 교사용 지도안도 있어요.",
      tags: ["학생 수업", "수준별 학습지", "교사용 지도안"],
      url: "https://ai-detective-6uy.pages.dev/",
      img: "img/case-file.webp"
    },
    {
      id: "vibe-dictionary",
      topic: "teacher",
      title: "바이브코딩 용어사전",
      sub: "AI에게 부탁할 때 쓰는 용어 218개",
      desc: "바이브코딩은 AI에게 말로 부탁해서 화면이나 프로그램을 만드는 일이에요. 그때 쓰는 낱말을 그림과 생활 속 비유로 풀고, 어떻게 부탁하면 되는지 예문도 실었어요. 이름이나 초성으로 찾을 수 있어요.",
      tags: ["선생님용", "그림 사전", "부탁 예문"],
      url: "https://vibe-dictionary.espowar.workers.dev/",
      img: "img/vibe-dictionary.webp"
    },
    {
      id: "new-teacher-training",
      topic: "teacher",
      title: "수업 하나 이렇게 만들어요",
      sub: "AI로 수업 만들기 연수 자료",
      desc: "AI에게 우리 반을 소개하는 글부터 PPT, 학습지, 놀이가 나오기까지 한 차시를 따라가요. 지적장애 학급의 5학년 수학 「많고 적음을 비교해요」가 예시예요. 초안은 AI가 쓰고, 우리 반에 맞추는 일은 선생님이 해요.",
      tags: ["선생님 연수", "저경력 교사", "영상 포함"],
      url: "training/",
      img: "img/training.webp"
    },
    {
      id: "stargo",
      topic: "heart",
      title: "STAR:GO",
      sub: "학교차원 PBS · 기대행동 연습 게임",
      desc: "학교버스, 교실, 복도, 화장실, 엘리베이터, 급식실, 도서관에서 안전·존중·책임감 약속을 연습해요. 별이와 달이 가운데 한 명을 골라 아홉 장면을 지나요. 모은 스티커는 인쇄해서 오려 붙일 수 있어요. 설정에서 학교 이름을 바꾸면 어느 학교에서나 쓸 수 있어요.",
      tags: ["학생 수업", "긍정적 행동지원", "교실 TV용"],
      url: "stargo/",
      img: "img/stargo.webp"
    },
    {
      id: "seollal",
      topic: "learn",
      title: "설이의 설날",
      sub: "설날 계기교육 게임",
      desc: "설이와 함께 할머니 댁에서 설날을 보내요. 설빔을 골라 입고 새해 인사를 드린 뒤, 세뱃돈을 어떻게 할지 정해요. 설날 음식을 만들어 상을 차리고, 윷을 던지고, 새해 소원을 나무에 달아요. 하고 싶은 장만 골라서 할 수 있어요. 학습지는 특수학교 가·나·다와 일반학교 기초·기본·심화로 나뉘어 있어요.",
      tags: ["학생 수업", "설날 계기교육", "수준별 학습지"],
      url: "https://seollal-game.espowar.workers.dev/",
      img: "img/seollal.webp"
    },
    {
      id: "duru-village",
      topic: "life",
      title: "두루마을",
      sub: "지역사회 적응 교육 자료",
      desc: "편의점에서 물건을 사고, 도서관에서 책을 빌리고, 키오스크로 음식을 주문해요. 병원과 약국, 우체국, 주민센터, 버스정류장까지 모두 열한 곳이 있어요. 지도를 보며 길을 찾아가고, 건물 안에 들어가 직접 해 봐요. 도움 단계는 학생마다 고를 수 있어요.",
      tags: ["학생 수업", "지역사회 적응", "도움 단계 선택"],
      url: "https://duru-village.espowar.workers.dev/",
      inside: true,
      img: "img/duru-village.webp"
    },
    {
      id: "evacuation-drill",
      topic: "safe",
      title: "위기 상황, 어떻게 대피할까요?",
      sub: "재난 대피 학습자료",
      desc: "쉬는 시간에 사이렌이 울려요. 화재, 지진, 공습 대비 훈련 가운데 하나를 골라 움직이는 만화로 대피하는 방법을 배워요. 친구들과 안전한 곳까지 직접 걸어가 보고, 네 컷 만화를 채우며 정리해요. 세 가지를 모두 마치면 마지막 이야기가 열려요. 소리를 끄거나 움직임을 줄일 수 있어요.",
      tags: ["학생 수업", "재난 대피 훈련", "3D 체험"],
      url: "https://evacuation-drill.espowar.workers.dev/",
      img: "img/evacuation-drill.webp"
    }
  ]
};
