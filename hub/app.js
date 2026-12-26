/* 첫 화면: 별자리에서 주제를 고르고, 아래(PC는 오른쪽) 목록에서 자료를 바로 열어요.
   자료와 주제는 works.js, 별자리 그림은 sky.js, 배경 우주 그림은 sphere.js 에 있어요 */
{
  const H = window.HUB, $ = (q) => document.querySelector(q);
  const state = { g: '', q: '', gap: false };
  const FEW = 12; // 자료가 이보다 많아지면 휴대폰에서도 찾기 칸이 나와요
  $('#title').textContent = H.title; $('#kicker').textContent = H.kicker || '';
  document.title = [H.kicker, H.title].filter(Boolean).join(' ');

  const esc = (t) => String(t || '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const all = (g) => H.works.filter((w) => w.topic === g.id);
  // topic 을 빠뜨린 자료도 사라지지 않게 목록 맨 끝에 모아요
  const rest = { id: 'rest', name: '그 밖의 자료', c: '#c9d3ff' }, lost = H.works.filter((w) => !H.topics.some((t) => t.id === w.topic));
  const items = (g) => (g === rest ? lost : all(g));

  // 홈 화면에 추가한 앱으로 열었을 때, inside 자료는 브라우저 띠가 붙지 않게 play/ 안에서 열어요. 브라우저에서는 새 창으로 열어요
  const app = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  const link = (w) => (app && w.inside ? `href="/play/?id=${encodeURIComponent(w.id)}"` : `href="${esc(w.url)}" target="_blank" rel="noopener"`);
  // 작은 그림(thumb)이 없으면 큰 그림(img)을 대신 보여 줘요
  const row = (w) => `<li><a ${link(w)}><img src="${esc(w.img.replace('img/', 'thumb/'))}" data-big="${esc(w.img)}" width="312" height="176" alt="" loading="lazy" decoding="async"><div><b>${esc(w.title)}</b><p>${esc(w.sub)}</p></div></a></li>`;
  document.addEventListener('error', (e) => { const i = e.target; if (i.dataset?.big) { i.src = i.dataset.big; delete i.dataset.big; } }, true);

  // 찾기: 띄어쓰기는 무시하고, 'ㅅㄴ'처럼 초성만 적어도 찾아요
  const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
  const flat = (t) => t.replace(/\s/g, '').toLowerCase();
  const cho = (t) => [...flat(t)].map((c) => { const k = c.charCodeAt(0) - 44032; return k >= 0 && k < 11172 ? CHO[Math.floor(k / 588)] : c; }).join('');
  const match = (w) => { const q = flat(state.q); return !q || flat([w.title, w.sub, ...(w.tags || [])].join('|')).includes(q) || (/^[ㄱ-ㅎ]+$/.test(q) && cho(w.title).includes(q)); };
  const shown = (g) => (state.g && state.g !== g.id ? [] : items(g).filter(match));
  const section = (g) => `<section style="--c:${g.c}"><h2>${esc(g.name)} <span>${shown(g).length}</span>${state.g ? '<button id="u-all" data-g="">전체 보기</button>' : ''}</h2><ul>${shown(g).map(row).join('')}</ul></section>`;

  const sky = $('#star-map').sky = makeSky($('#star-map'), $('#scene'), H.topics);
  function draw() {
    const gs = [...H.topics, rest].filter((g) => shown(g).length);
    document.body.classList.toggle('few', H.works.length <= FEW); document.body.classList.toggle('gap', state.gap);
    $('#main').innerHTML = gs.map(section).join('') || '<p id="none">찾는 자료가 없어요. 다른 말로 찾아 보세요.</p>';
    $('#nav').innerHTML = [{ id: '', short: '전체', c: '#eef1ff' }, ...H.topics].map((g) =>
      `<button id="g-${g.id || 'all'}" data-g="${g.id}" aria-pressed="${state.g === g.id}" style="--c:${g.c}">${esc(g.short)}<span>${(g.id ? all(g) : H.works).filter(match).length}</span></button>`).join('');
    sky.set(true, state.g, H.topics.map((g) => ({ n: all(g).filter(match).length, real: all(g).map(() => true) })));
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.dataset.g === undefined) return;
    state.g = state.g === b.dataset.g ? '' : b.dataset.g; state.gap = document.body.classList.contains('past');
    draw(); // 목록을 내린 채 주제를 바꾸면 맨 위로 튀지 않고 목록 첫 줄로 가요
    scrollTo(0, state.gap ? $('#top').offsetTop + $('#top').offsetHeight + 2 : 0);
    ['#' + b.id, '#u-' + (state.g || H.topics[0].id)].map($).find((x) => x?.offsetParent)?.focus({ preventScroll: true });
  });
  new IntersectionObserver(([e]) => document.body.classList.toggle('past', !e.isIntersecting)).observe($('#top'));
  $('#q').addEventListener('input', (e) => { state.q = e.target.value; state.g = ''; draw(); });
  draw();
}
