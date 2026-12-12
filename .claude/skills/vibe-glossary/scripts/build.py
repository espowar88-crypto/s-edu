"""사전(vibe-coding-glossary/index.html)에서 용어 자료를 뽑아 terms.json·terms.md를 다시 만든다.
사전 내용을 고친 뒤에는 저장소 맨 위 폴더에서:  python3 .claude/skills/vibe-glossary/scripts/build.py
"""
import json, re, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[4]
SKILL = pathlib.Path(__file__).resolve().parents[1]
BASE = 'https://espowar88-crypto.github.io/s-edu/vibe-coding-glossary/'
s = (ROOT / 'vibe-coding-glossary' / 'index.html').read_text(encoding='utf-8')
dec = json.JSONDecoder()
def block(name):
    m = re.search(r'const ' + name + r'\s*=\s*', s)
    return dec.raw_decode(s[m.end():])[0]
chapters, entries = block('chapters'), block('entries')
ex, asks, codes, related, demos = block('exercises'), block('asks'), block('codes'), block('related'), block('demos')
m = re.search(r'const chapterNames=(\[[^\]]*\])', s)
names = json.loads(m.group(1)) if m else [c['name'] for c in chapters]
byid = {e['id']: e for e in entries}
out = []
for e in entries:
    i, a = e['id'], asks.get(e['id'], {})
    out.append({
        'id': i, 'name': e['name'], 'en': e['en'], 'chapter': names[e['chapter']], 'topic': chapters[e['chapter']].get('topic', ''),
        'meaning': e['meaning'], 'analogy': e['analogy'], 'example': e['example'], 'clues': e.get('clues', []),
        'say': a.get('say', ''), 'vague': a.get('vague', ''), 'better': ex.get(i, {}).get('prompt', ''), 'adds': a.get('adds', []),
        'code': codes.get(i, ''), 'has_demo': i in demos,
        'related': [byid[r]['name'] for r in related.get(i, []) if r in byid], 'url': BASE + '#' + i})
(SKILL / 'terms.json').write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding='utf-8')
lines = ['# 바이브코딩 용어사전 — 용어 목록', '', f'모두 {len(out)}개. 자세한 내용은 terms.json, 찾기는 scripts/find.py.', '']
cur = None
for t in out:
    if t['chapter'] != cur:
        cur = t['chapter']; lines += ['', f"## {cur} — {t['topic']}", '']
    lines.append(f"- **{t['name']}** ({t['en']}) `{t['id']}` — {t['meaning']}" + (' [화면 예시]' if t['has_demo'] else ''))
(SKILL / 'terms.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')
print('terms', len(out))
