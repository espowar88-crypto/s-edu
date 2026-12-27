/*
  입체 별자리. 상하좌우 어느 쪽으로든 끝없이 돌아가요
  - 배경 성운: 지금 사이트의 3D 우주를 모든 방향으로 찍은 그림(sphere.js) 한 장을 구 안쪽에 비춰요
  - 주제 별: 뒤에 기울어진 작은 은하가 있고, 자료 하나가 그 둘레를 도는 작은 별 하나예요
  - 휙 밀면 관성으로 돌고, 멈춘 각도에서 밀던 쪽으로 아주 천천히 이어서 돌아요
  - 주제 이름은 별이 뒤집혀도 늘 바로 서 있고, 서로 겹치지 않는 자리를 찾아가요
*/
function makeSky(box, scene, topics) {
  const back = scene.querySelector('#back'), canvas = scene.querySelector('#stars'), ctx = canvas.getContext('2d');
  const TAU = Math.PI * 2, STILL = matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* 배치. at: 주제 별 다섯 개, joint: 이름 없는 작은 이음 별, line: 잇는 순서(5번부터 이음 별)
     [오른쪽, 아래, 앞]. 반지름 1인 공 안에 고루 흩어 놓아 어느 쪽에서 봐도 깊이가 있어요 */
  const plan = { // 국자처럼 휘어 흐르는 별자리
    at: [[-.3, -.7, -.55], [-.86, -.12, .4], [.02, .3, -.72], [.36, .7, .52], [.9, -.38, -.05]],
    joint: [[-.72, -.5, -.1], [-.42, .2, -.22], [.74, .48, .42], [.95, .06, .22], [.62, -.7, -.32]],
    line: [[0, 5], [5, 1], [1, 6], [6, 2], [2, 3], [3, 7], [7, 8], [8, 4], [4, 9]]
  };
  let grow = 0;
  let seed = 20261227; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, G = () => (R() + R() + R() + R() - 2) / 1.2;
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

  // 렌즈에 맺힌 별빛을 한 점씩 계산해 만들어요: 하얀 심지, 부드러운 번짐, 가늘어지는 십자 빛
  function light(n, tint, ray) {
    const c = document.createElement('canvas'); c.width = c.height = n;
    const g = c.getContext('2d'), im = g.createImageData(n, n), d = im.data;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = Math.abs(i + .5 - n / 2) / (n / 2), y = Math.abs(j + .5 - n / 2) / (n / 2), r = Math.hypot(x, y), edge = Math.max(0, 1 - r) ** 1.5;
      let v = Math.exp(-((r / (ray ? .045 : .16)) ** 2)) * 1.6 + (ray ? .011 : .05) / (r * r + (ray ? .012 : .06)) * edge;
      if (ray) v += (Math.exp(-((y / (.011 * (1.1 - x))) ** 2)) * (1 - Math.min(x, 1)) ** 2.4 + Math.exp(-((x / (.011 * (1.1 - y))) ** 2)) * (1 - Math.min(y, 1)) ** 2.4) * .85;
      const a = Math.min(1, v), w = Math.min(1, Math.max(0, (v - .35) / .75)), k = (j * n + i) * 4;
      for (let q = 0; q < 3; q++) d[k + q] = tint[q] + (255 - tint[q]) * w;
      d[k + 3] = a * 255 + (R() - .5); // 띠가 지지 않게 아주 조금 섞어요
    }
    g.putImageData(im, 0, 0); return c;
  }
  // 위에서 내려다본 나선 은하. 그릴 때 원판을 기울여 입체로 보여요
  function spiral(tint) {
    const n = 320, c = document.createElement('canvas'); c.width = c.height = n;
    const g = c.getContext('2d'); g.translate(n / 2, n / 2); g.globalCompositeOperation = 'lighter';
    const fog = g.createRadialGradient(0, 0, 0, 0, 0, n / 2), t = tint.join();
    [[0, .5], [.18, .22], [.5, .07], [1, 0]].forEach(([p, a]) => fog.addColorStop(p, `rgba(${t},${a})`)); g.fillStyle = fog; g.fillRect(-n / 2, -n / 2, n, n);
    for (let i = 0; i < 1500; i++) {
      const r = R() ** 1.25, a = (i % 2) * Math.PI + r * 5.2 + G() * (.5 - .2 * r), x = Math.cos(a) * r * n * .46, y = Math.sin(a) * r * n * .46, s = .5 + R() ** 4 * 1.7, w = R() < .4 ? '255,255,255' : t;
      g.fillStyle = `rgba(${w},${(.2 + .5 * R()) * (1 - r * .75)})`; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill();
    }
    return c;
  }
  const TEMP = ['#9fbcff', '#cddcff', '#ffffff', '#fff0d2', '#ffcf9c'].map((h) => light(40, rgb(h)));
  const spark = TEMP[1];
  const stars = topics.map((o, i) => {
    const b = document.createElement('button'), c = rgb(o.c);
    b.id = 'u-' + o.id; b.className = i % 2 ? 'down' : 'up'; b.dataset.g = o.id; b.style.setProperty('--c', o.c); b.innerHTML = '<strong></strong>'; box.append(b);
    // 은하 원판의 두 축. 주제마다 다른 쪽으로 기울어요
    const tilt = [1.05, .8, 1.2, .95, .7][i], roll = [.5, -.6, .25, -.35, .8][i], ct = Math.cos(tilt), st = Math.sin(tilt), cr = Math.cos(roll), sr = Math.sin(roll);
    return { o, b, tag: b.firstChild, at: [...plan.at[i]], slot: -1, lx: 0, ly: 0, u: [cr, sr, 0], v: [-sr * ct, cr * ct, st], hot: 0, show: 1, dots: [], c: o.c, big: light(320, c, true), dot: light(40, c), rgb: c.join(), disc: spiral(c), ph: i * 1.7, w: 60 };
  });
  // 먼 별: 사방에 흩어져 있어 돌리면 함께 돌아요. 대부분은 어둡고 드물게 밝아요
  const far = Array.from({ length: 1000 }, () => {
    const c = R() * 2 - 1, q = Math.sqrt(1 - c * c), a = R() * TAU, r = 3 + R() * 6, m = R() ** 5; return [Math.cos(a) * q * r, c * r, Math.sin(a) * q * r, 2.2 + m * 9 + R(), .35 + .6 * R(), TEMP[Math.min(4, R() * 5 | 0)], R() * TAU];
  });

  let W = 0, H = 0, CW = 0, CH = 0, ox = 0, oy = 0, my = 0, bar = 0, dpr = 1, U = 100, big = 1, hold = null, sel = '', goal = -1, t = 0;
  // 자세는 3x3 행렬 하나. 화면의 가로축·세로축으로 조금씩 돌려 쌓아서, 뒤집혀도 손가락 방향대로 돌아요
  let M = [1, 0, 0, 0, 1, 0, 0, 0, 1], wx = 0, wy = 1.6, dir = [0, 1]; // wx: 위아래, wy: 좌우로 도는 빠르기
  const spin = (x, y, z) => [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];
  function turnBy(ax, ay) {
    const c = Math.cos(ay), s = Math.sin(ay), d = Math.cos(ax), e = Math.sin(ax), N = M.slice();
    for (let i = 0; i < 3; i++) { const x = N[i], y = N[3 + i], z = N[6 + i], x1 = x * c + z * s, z1 = z * c - x * s; M[i] = x1; M[3 + i] = y * d + z1 * e; M[6 + i] = z1 * d - y * e; }
    // 계산 오차가 쌓여 모양이 틀어지지 않게 다시 직각으로 맞춰요
    let a = M.slice(0, 3), b = M.slice(3, 6); const l = Math.hypot(...a); a = a.map((v) => v / l); const k = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; b = b.map((v, i) => v - a[i] * k); const n = Math.hypot(...b); b = b.map((v) => v / n);
    M = [...a, ...b, a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  const EYE = 2.7; // 눈까지 거리(공 반지름의 배수). 작을수록 앞뒤 크기 차이가 커져요
  const at = (q) => { const p = spin(...q), k = EYE / (EYE - p[2]); return [ox + p[0] * k * U, oy + p[1] * k * U, k]; };

  // 배경: 화면 점마다 바라보는 방향을 구해 그림에서 색을 읽어요 (WebGL, 점마다 한 번만 읽으니 가벼워요)
  const gl = back.getContext('webgl', { alpha: false, antialias: false, depth: false }); let uni = null;
  if (gl && typeof SPHERE === 'string') {
    const img = new Image(); img.onload = () => {
      const make = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; }, prog = gl.createProgram();
      gl.attachShader(prog, make(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
      gl.attachShader(prog, make(gl.FRAGMENT_SHADER, `precision highp float;uniform sampler2D s;uniform mat3 m;uniform vec4 v;uniform vec2 b;
        void main(){vec3 d=normalize(vec3(gl_FragCoord.x-v.x,v.y-gl_FragCoord.y,-v.z))*m;
        gl_FragColor=vec4(texture2D(s,vec2(fract(atan(d.x,-d.z)/6.2831853+.45),acos(clamp(d.y,-1.,1.))/3.14159265)).rgb*v.w*(1.+.7*clamp((gl_FragCoord.y-b.x)*b.y,0.,1.)),1.);}`));
      gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return; gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      uni = { m: gl.getUniformLocation(prog, 'm'), v: gl.getUniformLocation(prog, 'v'), b: gl.getUniformLocation(prog, 'b') }; if (W) paint();
    }; img.src = SPHERE;
  }
  function paintBack() {
    if (!uni) return; const k = back.width / back.clientWidth, h = back.clientHeight;
    gl.viewport(0, 0, back.width, back.height);
    gl.uniformMatrix3fv(uni.m, false, [M[0], M[3], M[6], M[1], M[4], M[7], M[2], M[5], M[8]]);
    gl.uniform2f(uni.b, (h - bar * 1.72) * k, bar ? 1 / (bar * 1.72 * k) : 0); // 아이폰이 어둡게 덮는 맨 위는 그만큼 밝게 그려요
    gl.uniform4f(uni.v, ox * k, (h - oy) * k, Math.max(h, CW * .55) * .82 * k, 1.12); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const put = (img, x, y, s, a) => { if (a > .004) { ctx.globalAlpha = a; ctx.drawImage(img, x - s / 2, y - s / 2, s, s); } };

  function paint() {
    paintBack();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, CW, CH); ctx.globalCompositeOperation = 'lighter';
    const low = CH < scene.clientHeight ? 90 : 1; // 아래가 목록으로 이어지는 화면에서는 끝으로 갈수록 사라져요
    const P = [...stars.map((s) => s.at), ...plan.joint].map(at), fade = (k) => Math.max(.24, Math.min(1, (k - .55) * 1.5));
    plan.line.forEach(([m, n], i) => { // 선: 별 가까이에서 스며들듯 사라지고, 가까운 쪽이 더 굵고 밝아요
      const a = P[m], b = P[n], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]), dim = (sel ? .6 : 1) * grow, near = (a[2] + b[2]) / 2;
      const A = m < 5 ? stars[m].rgb : '205,216,255', B = n < 5 ? stars[n].rgb : '205,216,255', e = Math.min(.4, (m < 5 ? 14 : 4) / len), f = Math.min(.4, (n < 5 ? 14 : 4) / len);
      g.addColorStop(0, `rgba(${A},0)`); g.addColorStop(e, `rgba(${A},${fade(a[2])})`); g.addColorStop(1 - f, `rgba(${B},${fade(b[2])})`); g.addColorStop(1, `rgba(${B},0)`);
      ctx.strokeStyle = g; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
      ctx.globalAlpha = .07 * dim; ctx.lineWidth = 3.6 * near; ctx.stroke(); ctx.globalAlpha = .75 * dim; ctx.lineWidth = .85 * big * near ** 1.8; ctx.stroke();
      if (!STILL && i % 2 === 0) for (let q = 0; q < 6; q++) { const k = (t * .16 + i * .37) % 1 - q * 2.2 / len; if (k > 0) put(spark, a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (8 - q * .8) * near, Math.sin(Math.PI * k) * (.8 - q * .12) * dim); }
    });
    plan.joint.forEach((_, i) => { const p = P[5 + i]; put(spark, p[0], p[1], 15 * big * p[2] ** 1.6, fade(p[2]) * grow); });
    const order = stars.map((s, i) => [s, P[i]]).sort((a, b) => a[1][2] - b[1][2]);
    for (const [s, [x, y, k]] of order) {
      const dim = (sel && sel !== s.o.id ? .5 : 1) * Math.min(1, .1 + k * .92), up = big * k ** 1.7 * (1 + .25 * s.hot), rad = s.rad * up, tw = STILL ? 1 : 1 + .05 * Math.sin(t * 2.1 + s.ph) + .03 * Math.sin(t * 5.3 + s.ph);
      const u = spin(...s.u), v = spin(...s.v), a = STILL ? s.ph : t * .1 + s.ph, c = Math.cos(a) * rad / 160, d = Math.sin(a) * rad / 160;
      ctx.save(); ctx.transform(u[0] * c + v[0] * d, u[1] * c + v[1] * d, v[0] * c - u[0] * d, v[1] * c - u[1] * d, x, y); ctx.globalAlpha = (.62 + .38 * s.hot) * dim; ctx.drawImage(s.disc, -160, -160); ctx.restore();
      const dots = (front) => { for (const q of s.dots) {
        const w = (STILL ? 0 : t * q[4]) + q[1], e = Math.cos(w) * q[0] * up, f = Math.sin(w) * q[0] * up, h = q[2] * up;
        const n = s.n, z = u[2] * e + v[2] * f + n[2] * h; if (z > 0 !== front) continue;
        put(s.dot, x + u[0] * e + v[0] * f + n[0] * h, y + u[1] * e + v[1] * f + n[1] * h, q[3] * up * (1 + z / 260), (.72 + z / 130) * dim);
      } };
      s.n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      dots(false); put(s.big, x, y, 118 * up * tw, dim); dots(true); // 뒤쪽 별은 주제 별 뒤로, 앞쪽 별은 앞으로 지나가요
    }
    // 별의 십자 빛이 제목 글자에 닿기 전에 스며들듯 사라져요
    const veil = ctx.createLinearGradient(0, my - 22, 0, my + 14); veil.addColorStop(0, '#000'); veil.addColorStop(1, 'transparent');
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = veil; ctx.fillRect(0, 0, CW, my + 14); ctx.globalCompositeOperation = 'lighter';
    for (const [x, y, z, s, a, img, ph] of far) {
      const p = spin(x, y, z); if (p[2] > EYE * .7) continue; // 눈앞과 등 뒤의 별은 건너뛰어요
      const k = EYE / (EYE - p[2]), X = ox + p[0] * k * U * 1.5, Y = oy + p[1] * k * U * 1.5; if (X < -9 || X > CW + 9 || Y < -9 || Y > CH) continue;
      put(img, X, Y, s * Math.min(1.6, .75 + k * .5), a * (STILL ? 1 : .82 + .18 * Math.sin(t * 1.7 + ph)) * Math.min(1, (CH - Y) / low));
    }
    // 이름표: 가까운 별부터 아래·위·오른쪽·왼쪽 중 빈 자리를 골라요. 맨 위 제목 자리와 찾기 칸은 비워 둬요
    const cross = (r, a, b) => { // 선이 네모를 지나가는지
      let u = 0, v = 1; for (const q of [0, 1]) { const d = b[q] - a[q]; if (Math.abs(d) < 1e-6) { if (a[q] < r[q] || a[q] > r[q + 2]) return false; continue; } const m = (r[q] - a[q]) / d, n = (r[q + 2] - a[q]) / d; u = Math.max(u, Math.min(m, n)); v = Math.min(v, Math.max(m, n)); }
      return u < v;
    };
    const taken = [], top = my, end = my + H + 10, right = Math.min(CW, ox + Math.max(W / 2, CW > 899 ? 0 : CW));
    for (const [s, [x, y, k]] of order.reverse()) {
      const z = Math.max(.92, Math.min(1.16, .3 + k * .72)), w = s.w * z, h = s.h * z, gap = (8 + 6 * k) * big; let best = -1, cost = 99, box4 = null;
      for (let q = 0; q < 12; q++) { // 아래, 위, 오른쪽, 왼쪽, 대각선 네 곳, 조금 떨어진 위아래와 양옆
        const g = q > 7 ? gap + h * .8 : gap, m = q > 7 ? q - 8 : q, sx = [0, 0, 1, -1, 1, -1, 1, -1][m], vy = [1, -1, 0, 0, 1, 1, -1, -1][m], e = m > 3 ? .55 : 1;
        const X = sx ? x + sx * g * e - (sx < 0 ? w : 0) : Math.max(5, Math.min(right - w - 5, x - w / 2)), Y = vy ? y + vy * (g * e - 2) - (vy < 0 ? h : 0) : y - h / 2, r = [X, Y, X + w, Y + h], keep = q === s.slot ? 0 : 3;
        if (X < 4 || r[2] > right - 4 || Y < top || r[3] > end || taken.some((o) => r[0] < o[2] + keep && r[2] > o[0] - keep && r[1] < o[3] + keep && r[3] > o[1] - keep)) continue;
        let c = (q < 2 ? 0 : q < 4 ? .5 : q < 8 ? .8 : 2) - (keep ? 0 : 1.2); for (let i = 0; i < 5; i++) { const o = P[i]; if (stars[i] !== s && o[0] > X - 8 && o[0] < r[2] + 8 && o[1] > Y - 8 && o[1] < r[3] + 8) c += 4; }
        for (const [m, n] of plan.line) if (cross(r, P[m], P[n])) c += 1.6;
        if (c < cost) { cost = c; best = q; box4 = r; }
      }
      const fresh = s.slot < 0; s.slot = best; s.box = box4; s.x = x; s.y = y;
      if (box4) { taken.push(box4); const m = fresh ? 1 : .2; s.lx += (box4[0] - x - s.lx) * m; s.ly += (box4[1] - y - s.ly) * m; }
      s.show += ((box4 ? 1 : 0) - s.show) * .22;
      s.b.style.transform = `translate3d(${(x - ox + W / 2).toFixed(2)}px,${(y - my).toFixed(2)}px,0)`;
      s.b.style.zIndex = Math.round(k * 50); s.tag.style.transform = `translate3d(${s.lx.toFixed(2)}px,${s.ly.toFixed(2)}px,0) scale(${z.toFixed(3)})`;
      s.tag.style.opacity = (s.show * Math.max(.78, Math.min(1, .2 + k * .75)) * (sel && sel !== s.o.id ? .75 : 1)).toFixed(3);
    }
  }
  function step(dt) {
    t += dt;
    if (!hold && goal >= 0) { // 고른 별을 앞쪽으로 데려와요: 별이 지금 있는 곳에서 앞까지 가장 짧은 길로
      const p = spin(...plan.at[goal]), l = Math.hypot(...p) || 1, k = 1 - Math.exp(-3.2 * dt), far = Math.hypot(p[0], p[1]) / l;
      const turn = Math.atan2(far, p[2] / l) * k, n = Math.hypot(p[0], p[1]) || 1;
      if (Math.atan2(far, p[2] / l) > .3) turnBy(-p[1] / n * turn, -p[0] / n * turn); wx = wy = 0;
    } else if (!hold) { // 휙 민 뒤 천천히 느려지고, 밀던 쪽으로 아주 느리게 이어서 돌아요
      const idle = STILL || sel ? 0 : .07, f = Math.exp(-.55 * dt); wx = dir[0] * idle + (wx - dir[0] * idle) * f; wy = dir[1] * idle + (wy - dir[1] * idle) * f;
      turnBy(wx * dt, wy * dt);
    }
    const m = 1 - Math.exp(-4 * dt); grow += (1 - grow) * m;
    for (const s of stars) s.hot += ((sel === s.o.id) - s.hot) * (1 - Math.exp(-7 * dt));
  }

  // 보일 때만 그려요. 20초 동안 만지지 않으면 1초에 30번으로 줄이고, 기기가 버거워하면 해상도를 낮춰요
  let on = false, seen = false, id = 0, last = 0, touched = 0, slow = 0, count = 0, cap = 2.5;
  function loop(now) {
    id = requestAnimationFrame(loop);
    const gap = now - last; if (gap < 12 || (!hold && now - touched > 20000 && gap < 30)) return;
    if (now - touched < 20000 && gap < 200) { count++; if (gap > 24) slow++; if (count === 60) { if (slow > 24 && cap > 1.5) { cap -= .5; size(); } count = slow = 0; } }
    last = now; step(Math.min(gap / 1000, .05)); paint();
    if (STILL && !hold && now - touched > 3000) stop();
  }
  const stop = () => { cancelAnimationFrame(id); id = 0; };
  const go = () => { if (on && seen && !document.hidden) { if (!id) { last = performance.now(); id = requestAnimationFrame(loop); } } else stop(); };
  const wake = () => { touched = performance.now(); go(); };
  const measure = () => stars.forEach((s) => { s.w = s.tag.offsetWidth || 60; s.h = s.tag.offsetHeight || 26; });
  function size() {
    const r = box.getBoundingClientRect(), q = scene.getBoundingClientRect(); if (!r.width) return;
    W = r.width; H = r.height; CW = q.width; CH = canvas.offsetHeight; ox = r.left - q.left + W / 2; my = r.top - q.top; oy = my + H / 2 + 8; bar = parseFloat(getComputedStyle(scene).paddingTop) || 0; // my: 별자리 영역의 맨 위, bar: 상태 표시줄 높이
    U = Math.min(W * .345, H * .43); big = Math.max(1, Math.min(1.7, U / 150)); // 어느 쪽으로 돌려도 영역 밖으로 나가지 않는 크기
    dpr = Math.min(devicePixelRatio || 1, cap, Math.sqrt(2.6e6 / (CW * CH))); canvas.width = CW * dpr; canvas.height = CH * dpr;
    const k = Math.min(dpr, 1, Math.sqrt(1.3e6 / (CW * back.clientHeight))); back.width = CW * k; back.height = back.clientHeight * k;
    measure(); paint();
  }
  new ResizeObserver(() => { size(); wake(); }).observe(box);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }).observe(box);
  document.addEventListener('visibilitychange', go); document.fonts?.ready.then(measure);

  // 별자리 위에서는 어느 쪽으로 밀어도 돌아요 (touch-action: none). 목록은 그 아래에서 내려요
  let dragged = false;
  box.addEventListener('pointerdown', (e) => { dragged = false; if (e.isPrimary && !e.button) { goal = -1; hold = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, id: e.pointerId, log: [[e.timeStamp, e.clientX, e.clientY]] }; wake(); } });
  box.addEventListener('pointermove', (e) => {
    if (!hold || e.pointerId !== hold.id) return;
    if (!dragged) { if (Math.hypot(e.clientX - hold.x0, e.clientY - hold.y0) < 7) return; dragged = true; hold.x = e.clientX; hold.y = e.clientY; box.setPointerCapture(e.pointerId); }
    turnBy((e.clientY - hold.y) / U, (e.clientX - hold.x) / U); touched = performance.now(); // 앞쪽 별이 손가락을 따라와요
    hold.x = e.clientX; hold.y = e.clientY; hold.log.push([e.timeStamp, e.clientX, e.clientY]); hold.log = hold.log.filter((l) => e.timeStamp - l[0] < 90);
  });
  const drop = (e) => {
    if (hold && dragged) {
      const [t0, x0, y0] = hold.log[0], ms = Math.max(e.timeStamp - t0, 16); wx = (hold.y - y0) / U / ms * 1250; wy = (hold.x - x0) / U / ms * 1250;
      const v = Math.hypot(wx, wy); if (v > 15) { wx *= 15 / v; wy *= 15 / v; } if (v > .3) dir = [wx / Math.hypot(wx, wy), wy / Math.hypot(wx, wy)];
    }
    hold = null; wake();
  };
  box.addEventListener('pointerup', drop); box.addEventListener('pointercancel', drop); addEventListener('pointerup', (e) => hold && drop(e));
  // 누르기: 이름표를 눌렀으면 그 주제, 아니면 가장 가까운 별. 별이 겹쳐 보여도 헷갈리지 않아요
  function pick(x, y) {
    const on = stars.find((s) => s.box && x > s.box[0] - 6 && x < s.box[2] + 6 && y > s.box[1] - 5 && y < s.box[3] + 5); if (on) return on;
    let best = null, d = 44; for (const s of stars) { const q = Math.hypot(s.x - x, s.y - y); if (q < d) { d = q; best = s; } } return best;
  }
  box.addEventListener('click', (e) => {
    if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; return; }
    if (e.target !== box) return; const q = scene.getBoundingClientRect(), s = pick(e.clientX - q.left, e.clientY - q.top); if (s) s.b.click();
  }, true);

  return {
    paint, pose: (y, x) => { stop(); M = [1, 0, 0, 0, 1, 0, 0, 0, 1]; turnBy(0, y); turnBy(x, 0); wx = wy = 0; for (let i = 0; i < 30; i++) paint(); }, get state() { return { M: [...M], v: [wx, wy], dpr, back: !!uni, running: !!id, names: stars.map((s) => ({ id: s.o.id, x: s.x, y: s.y, box: s.box, show: s.show })) }; }, pick, wake,
    set(show, picked, info) {
      if (picked !== sel) goal = topics.findIndex((x) => x.id === picked);
      on = show; sel = picked;
      stars.forEach((s, i) => {
        const n = info[i].real.length;
        s.b.setAttribute('aria-pressed', sel === s.o.id); s.tag.innerHTML = `${s.o.short} <span>${info[i].n}</span>`; s.rad = 30 + Math.sqrt(n) * 3.2;
        if (s.dots.length !== n) { seed = 99 + i * 7; s.dots = info[i].real.map((real, j) => { const r = 13 + (s.rad - 11) * Math.sqrt((j + .5) / n); return [r, j * 2.39996 + R() * .5, G() * 4, (real ? 11 : 6) + R() ** 2 * 4, 1.5 / Math.sqrt(r)]; }); } // [거리, 각도, 두께, 크기, 도는 속도]
      });
      measure(); if (show) wake(); else stop();
    }
  };
}
