"""설명이나 어렴풋한 말로 사전 용어를 찾는다.
  python3 find.py "글자가 하나씩 타닥타닥 나오는 거"      → 후보 5개
  python3 find.py -n 3 "스크롤하면 메뉴가 숨었다 나옴"   → 후보 3개
  python3 find.py --id kinetic-2                         → 한 용어 자세히(요청 예문·코드 포함)
  python3 find.py --chapter 글자                          → 장 이름으로 목록
"""
import json, re, sys, pathlib, argparse
T = json.loads((pathlib.Path(__file__).resolve().parents[1] / 'terms.json').read_text(encoding='utf-8'))
CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
def chosung(x): return ''.join(CHO[(ord(c) - 0xAC00) // 588] if '가' <= c <= '힣' else c for c in x)
def norm(x): return re.sub(r'\s+', '', x.lower())
STOP = set('거 것 게 걸 좀 이런 저런 그런 같은 같이 느낌 효과 기능 방법 화면 해줘 해 줘 만들어 하는 되는 있는 그거 이거 뭐 뭐야 뭐라고 해요 하고 처럼 때 할 수'.split())
SYN = {  # 일상말 → 사전에 쓰인 말
    '하나씩': ['한 글자씩', '차례로', '하나씩'], '타닥': ['타자기', '한 글자씩'], '통통': ['튀', '바운스', '탄력'], '튕': ['튀', '탄력', '스프링'],
    '흔들': ['흔들', '셰이크', '떨'], '반짝': ['반짝', '빛', '시머'], '번쩍': ['깜빡', '빛'], '커지': ['커', '크게', '확대', '스케일'], '작아지': ['작게', '줄'],
    '숨': ['숨', '사라'], '나타나': ['나타나', '페이드 인', '등장'], '사라지': ['사라', '페이드 아웃'], '스르륵': ['부드럽', '페이드', '천천히'],
    '빙글': ['회전', '돌'], '돌아': ['회전', '돌'], '뒤집': ['플립', '뒤집'], '밀려': ['밀', '슬라이드', '미끄러'], '미끄러': ['미끄러', '슬라이드'],
    '쫀득': ['탄력', '스프링', '엘라스틱'], '말랑': ['탄력', '젤리'], '눌리': ['눌', '프레스', '누르'], '누르': ['누르', '눌', '클릭'], '올리': ['호버', '마우스'],
    '스크롤': ['스크롤', '내리', '내려'], '내리면': ['내리', '스크롤'], '메뉴': ['메뉴'], '알림': ['알림', '토스트'], '로딩': ['로딩', '기다'], '기다리': ['기다', '로딩'],
    '물결': ['물결', '웨이브', '리플'], '퍼지': ['퍼지', '리플', '번지'], '깊이': ['깊이', '시차', '패럴랙스'], '입체': ['입체', '3D', '기울'],
    '그림자': ['그림자'], '어둡': ['어둡', '다크'], '색': ['색'], '글자': ['글자', '글꼴', '타이포'], '숫자': ['숫자', '카운트'], '반응': ['반응'],
}
FIELDS = [('name', 9), ('en', 6), ('clues', 5), ('meaning', 3), ('example', 2), ('analogy', 1.2), ('vague', 1), ('say', 1)]
def grams(x): x = norm(x); return {x[i:i + 2] for i in range(len(x) - 1)}
def score(t, q):
    nq, sc = norm(q), 0.0
    if nq in (norm(t['name']), norm(t['en'])): sc += 120
    elif len(nq) >= 2 and (norm(t['name']) in nq or nq in norm(t['name']) or (len(nq) > 3 and nq in norm(t['en']))): sc += 50
    if re.fullmatch(r'[ㄱ-ㅎ]+', nq) and nq in chosung(norm(t['name'])): sc += 60
    toks = [w for w in re.split(r'[\s,.!?~·/]+', q) if len(w) >= 1 and w not in STOP]
    words = []
    for w in toks:
        words.append(w)
        for k, v in SYN.items():
            if k in w: words += v
        for cut in ('하는', '되는', '하면', '해서', '되면', '하게', '했다', '한다', '하고', '이고', '으로', '에서', '처럼', '이는', '가는', '오는', '나오는', '에', '이', '가', '을', '를', '은', '는', '도'):
            if w.endswith(cut) and len(w) - len(cut) >= 2: words.append(w[:-len(cut)])
    for w in set(words):
        lw = w.lower()
        for f, wt in FIELDS:
            v = t[f] if isinstance(t[f], str) else ' '.join(t[f])
            if lw in v.lower():
                w8 = wt * (1.5 if len(lw) >= 3 else 1)
                if f == 'name' and norm(v) == norm(lw) and len(toks) > 2: w8 = 3  # '버튼'·'메뉴'처럼 기본 낱말만 겹친 경우는 낮게
                sc += w8
    g, h = grams(q), grams(t['name'] + t['meaning'] + ' '.join(t['clues']) + t['example'])
    if g: sc += 25 * len(g & h) / len(g)
    return sc
def brief(t, sc=None):
    head = f"■ {t['name']} ({t['en']}) — {t['chapter']}" + (f"  [점수 {sc:.0f}]" if sc is not None else '')
    return '\n'.join([head, f"  뜻: {t['meaning']}", f"  비유: {t['analogy']}", f"  이렇게 말해요: {t['say']}",
                      f"  사전에서 보기: {t['url']}" + ('  (움직이는 화면 예시 있음)' if t['has_demo'] else ''), f"  id: {t['id']}"])
def detail(t):
    out = [brief(t), f"  이럴 때 써요: {t['example']}", f"  이렇게만 쓰면 아쉬워요: {t['vague']}", f"  이렇게 쓰면 좋아요: {t['better']}",
           f"  더 넣을 것: {', '.join(t['adds'])}", f"  함께 보면 좋은 말: {', '.join(t['related'])}"]
    if t['code']: out += ['  코드 느낌:', *('    ' + l for l in t['code'].splitlines())]
    return '\n'.join(out)
ap = argparse.ArgumentParser(); ap.add_argument('query', nargs='*'); ap.add_argument('-n', type=int, default=5)
ap.add_argument('--id'); ap.add_argument('--chapter'); a = ap.parse_args()
if a.id:
    hit = [t for t in T if t['id'] == a.id or t['name'] == a.id]
    print(detail(hit[0]) if hit else '그런 id가 없어요.')
elif a.chapter:
    for t in T:
        if a.chapter in t['chapter']: print(f"{t['id']:12} {t['name']} ({t['en']}) — {t['meaning']}")
else:
    q = ' '.join(a.query)
    ranked = sorted(((score(t, q), t) for t in T), key=lambda x: -x[0])
    best = [(s, t) for s, t in ranked[:a.n] if s > 6]
    if not best: print('사전에서 알맞은 용어를 찾지 못했어요.')
    for s, t in best: print(brief(t, s)); print()
