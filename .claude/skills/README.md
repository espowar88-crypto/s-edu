# 종이 스타일 수업자료 스킬 3종 (모두 무료)

이 저장소(`s-edu`)를 Claude Code에서 열면 아래 스킬이 자동으로 켜집니다.
"종이 팝업북으로 ~ 만들어 줘", "찢은 종이 콜라주 영상으로 ~" 처럼 말하면 알맞은 스킬이 저절로 불러와지고,
`/papercraft`, `/paper-collage`, `/papermotion`으로 직접 부를 수도 있습니다.

| 스킬 | 무엇을 만드나 | 비용 | 수업자료 활용 예 | 원본 (라이선스) |
|---|---|---|---|---|
| `papercraft` | 입체 종이 디오라마·팝업북 장면, 웹페이지, 간단한 게임 (three.js, 브라우저) | 무료 | 계절 마을, 우리 동네 가게 둘러보기, 팝업북 동화 장면, 클릭하면 튀어나오는 낱말 카드 | [xikhar/papercraft](https://github.com/xikhar/papercraft) (MIT) |
| `papermotion` | 코드로 만드는 종이 오리기 단편 애니메이션 (MP4) | 무료 | 손 씻기·횡단보도 건너기 같은 생활 순서 애니메이션, 감정 이야기 | [francozanardi/papermotion](https://github.com/francozanardi/papermotion) (MIT) — 엔진은 `tools/papermotion/` |
| `paper-collage` | 찢은 종이·사진 스티커·마커 낙서·스톱모션 전환이 있는 세로 영상 (HyperFrames) | 무료 | 수업 도입 영상, 핵심 낱말 강조 영상, 활동 순서 안내 | [rafiimanggala/paper-collage-skill](https://github.com/rafiimanggala/paper-collage-skill) (MIT) |

## 필요한 프로그램
- `papercraft`: 브라우저만 있으면 장면이 열립니다. 영상으로 뽑을 땐 Python(numpy, Pillow), Playwright, ffmpeg.
- `papermotion`: Node + pnpm, ffmpeg, Chromium. 처음 한 번 `cd tools/papermotion && pnpm install`.
- `paper-collage`: Node 22 이상, ffmpeg, Python 3.9 이상(`pip install pillow numpy scipy`), `npx hyperframes skills update`.

## 수업 활용 원칙 (지적장애 학생 대상)
스킬로 수업자료를 만들 때 Claude는 이 원칙을 스킬 기본값보다 먼저 따릅니다.
1. **한 화면 한 개념.** 장면마다 핵심 낱말 1개, 짧고 쉬운 한글. 장식은 줄이고 주인공은 크게.
2. **천천히.** 원본 스킬의 빠른 템포(예: paper-collage 6초 장면)는 학생에 맞게 늘립니다. 갑작스러운 번쩍임·큰 소리는 쓰지 않습니다.
3. **순서가 보이게.** 생활 기능은 단계별로 끊고(1→2→3), 단계마다 멈춰서 따라 할 수 있게 합니다.
4. **글자는 코드로.** 그림 생성 모델이 만든 한글은 깨지기 쉬우니, 화면 글자는 가능하면 HTML/코드로 넣고 결과를 꼭 확인합니다.
5. **사진·초상권.** 학생 얼굴 사진은 쓰지 않습니다. 사진은 CC0 같은 자유 이용 자료만 쓰고 출처를 남깁니다.
6. **무료 도구만.** 유료 API(이미지·영상 생성 서비스)는 쓰지 않습니다. 스킬 안에 "선택 사항"으로 나오는 이미지 생성도 쓰지 않고, 그림은 코드로 그리거나 CC0 자료를 씁니다.
7. **다른 스킬과 함께.** 한 차시 전체(PPT·학습지·게임)는 `special-ed-lesson-kit`으로 짜고, 이 스킬들은 그 안의 영상·장면·게임을 꾸미는 데 씁니다.

## 바이브코딩 용어사전 스킬 (`vibe-glossary`)
선생님이 만든 [바이브코딩 용어사전](https://espowar88-crypto.github.io/s-edu/vibe-coding-glossary/) 170개를 작업 중에 불러 씁니다.
- 효과 이름을 몰라도 "글자가 하나씩 나오는 거"처럼 말하면, 사전에서 후보를 찾아 보여 주고 **확인받은 뒤** 그 용어로 만듭니다.
- 확인된 용어는 사전의 코드 느낌·요청 예문을 바탕으로 구현하고, 다음에 직접 부탁할 때 쓸 말도 알려 줍니다.
- `/vibe-glossary`로 직접 부를 수도 있습니다. 사전을 고친 뒤에는 `python3 .claude/skills/vibe-glossary/scripts/build.py`로 자료를 다시 뽑습니다.

## 다른 프로젝트에서도 쓰려면
이 폴더의 스킬 폴더를 `~/.claude/skills/` (내 컴퓨터 전체) 또는 다른 저장소의 `.claude/skills/` 로 복사하면 됩니다.
`papermotion`은 `tools/papermotion/` 엔진도 함께 복사하세요.

## 원본 업데이트
원본이 개선되면 각 저장소에서 스킬 폴더를 다시 받아 이 폴더를 덮어쓰고, 각 `SKILL.md` 맨 위의 "s-edu 저장소 안내" 블록만 다시 붙이면 됩니다.
가져온 날짜: 2026-12-09.
