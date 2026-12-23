/* La trace rouge : l'aube gagne la crête, une skieuse signe la montagne, puis on descend derrière elle.
   Aucune librairie. Sans ce fichier, sans WebGL ou en « animations réduites », la page reste complète. */
(function () {
  var R = document.documentElement, $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var lim = function (v, a, b) { return v < a ? a : v > b ? b : v; }, pas = function (a, b, v) { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, mel = function (a, b, k) { return a + (b - a) * k; };
  var sortie = function (v, n) { return 1 - Math.pow(1 - lim(v, 0, 1), n || 3); }, PI = Math.PI, hasard = Math.random;

  /* bouton rond : seulement quand aucun bouton de contact n'est à l'écran */
  var fab = $('.fab'), vus = new Set();
  if (fab && 'IntersectionObserver' in window) {
    var montre = function () { fab.classList.toggle('vu', !vus.size && scrollY > innerHeight * .8); };
    var oeil = new IntersectionObserver(function (l) { l.forEach(function (e) { e.isIntersecting ? vus.add(e.target) : vus.delete(e.target); }); montre(); }, { threshold: .2 });
    $$('.btn,.book dl,.pente').forEach(function (b) { oeil.observe(b); }); addEventListener('scroll', montre, { passive: true });
  }
  if (!R.classList.contains('pret')) return;

  var base = document.currentScript.src.replace(/assets\/trace\.js.*$/, 'img/scene/'), petit = function () { return innerWidth <= 800; };
  function image(n) { var i = new Image(); i.decoding = 'async'; i.src = base + n; i.pret = i.decode ? i.decode().catch(function () {}) : new Promise(function (f) { i.onload = i.onerror = f; }); return i; }
  var qualite = 1, refaire = [], densite = function (W, H) { return qualite * Math.min(devicePixelRatio || 1, 1.5, Math.sqrt((H > 1700 ? 5e5 : 2.4e6) / Math.max(1, W * H))); };
  function toile(c, W, H) { var D = densite(W, H); c.width = Math.round(W * D); c.height = Math.round(H * D); c.x = c.x || c.getContext('2d'); c.x.setTransform(D, 0, 0, D, 0, 0); return c.x; }

  /* ---------- la skieuse : planches de poses ---------- */
  var FEM = { dos: { n: 13, col: 5, s: 1 }, face: { n: 13, col: 5, s: -1 }, arret: { n: 8, col: 4, s: -1 } }, CW = 380, CH = 350;
  function fem(k) { var a = FEM[k]; if (!a.im) { a.im = image(k + '.webp'); a.im.pret.then(function () { if (!a.im.naturalWidth) return; var o = document.createElement('canvas'); o.width = a.im.naturalWidth / 2; o.height = a.im.naturalHeight / 2; var x = o.getContext('2d'); x.drawImage(a.im, 0, 0, o.width, o.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#54769f'; x.fillRect(0, 0, o.width, o.height); a.om = o; }); } return a; }
  /* l : inclinaison à l'écran, -1 à gauche, 1 à droite. h : taille de la personne en pixels. */
  function dessine(x, k, l, X, Y, h, o, ombre) {
    var a = fem(k); if (!a.om || h < 1) return; var f = k === 'arret' ? l : (lim(l, -1, 1) * a.s + 1) / 2 * (a.n - 1), i = lim(Math.round(f), 0, a.n - 1), r = k === 'arret' ? 0 : (f - i) * .1 * a.s;
    var ch = h * 1.128, cw = ch * CW / CH, sx = i % a.col, sy = i / a.col | 0, pw = a.im.naturalWidth / a.col, ph = a.im.naturalHeight / Math.ceil(a.n / a.col); x.save(); x.translate(X, Y);
    if (ombre) { x.save(); x.globalAlpha = .34 * o; x.transform(1, 0, .82, .24, 0, 0); x.rotate(r); x.drawImage(a.om, sx * pw / 2, sy * ph / 2, pw / 2, ph / 2, -cw / 2, -ch * .865, cw, ch); x.restore(); }
    x.globalAlpha = o; x.rotate(r); x.drawImage(a.im, sx * pw, sy * ph, pw, ph, -cw / 2, -ch * .865, cw, ch); x.restore();
  }
  /* une bouffée de poudre : blanche côté soleil, bleutée à l'ombre */
  var bouffee = (function () { var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(158,184,216,.62)'); g.addColorStop(.45, 'rgba(172,195,223,.34)'); g.addColorStop(1, 'rgba(180,200,226,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); g = x.createRadialGradient(39, 25, 0, 37, 27, 25); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.62)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; })();
  /* le trait : plein au creux du virage, délié entre deux, comme une signature */
  function ruban(x, P, creux) {
    if (P.length < 3) return; var g = [], d = [], n = P.length;
    for (var i = 0; i < n; i++) { var a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = P[i][2]; g.push([P[i][0] - dy / l * w, P[i][1] + dx / l * w]); d.push([P[i][0] + dy / l * w, P[i][1] - dx / l * w]); }
    var bord = function (o, k) { x.beginPath(); g.forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo'](p[0] + o * P[i][2] * k, p[1] - o * P[i][2]); }); for (var i = n - 1; i >= 0; i--) x.lineTo(d[i][0] + o * P[i][2] * k, d[i][1] - o * P[i][2]); x.closePath(); x.fill(); };
    if (creux) { x.fillStyle = 'rgba(70,104,152,.30)'; bord(-.75, .6); x.fillStyle = 'rgba(255,255,255,.75)'; bord(.7, .6); }
    x.fillStyle = '#c4213c'; bord(0, 0);
  }
  /* grains en pixels d'écran */
  function Neige() { this.l = []; }
  Neige.prototype.jette = function (n, x, y, vx, vy, r, vie, dis) { while (n-- > 0 && this.l.length < 420) this.l.push({ x: x + (hasard() - .5) * r, y: y + (hasard() - .5) * r * .4, vx: vx + (hasard() - .5) * dis, vy: vy + (hasard() - .5) * dis * .7, r: r * (.5 + hasard()), a: 0, v: vie * (.6 + hasard() * .8) }); };
  Neige.prototype.tombe = function (x, dt, g, o) { var l = this.l; for (var i = l.length - 1; i >= 0; i--) { var p = l[i]; p.a += dt; if (p.a > p.v) { l.splice(i, 1); continue; } p.vy += g * dt; p.vx *= 1 - 1.6 * dt; p.vy *= 1 - .9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; var k = p.a / p.v, s = p.r * (.7 + 1.8 * k); x.globalAlpha = (1 - k) * (o || .9); x.drawImage(bouffee, p.x - s, p.y - s, s * 2, s * 2); } x.globalAlpha = 1; };

  /* petit habillage WebGL */
  function surface(c, frag, txt) {
    var g = c.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' }); if (!g) return null;
    var P = g.createProgram(); [[35633, 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}'], [35632, 'precision highp float;' + frag]].forEach(function (s) { var x = g.createShader(s[0]); g.shaderSource(x, s[1]); g.compileShader(x); g.attachShader(P, x); });
    g.linkProgram(P); if (!g.getProgramParameter(P, 35714)) { console.warn(g.getProgramInfoLog(P), g.getAttachedShaders(P).map(function (s) { return g.getShaderInfoLog(s); }).join()); return null; } g.useProgram(P);
    g.bindBuffer(34962, g.createBuffer()); g.bufferData(34962, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), 35044); g.enableVertexAttribArray(0); g.bindAttribLocation(P, 0, 'p'); var l = g.getAttribLocation(P, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, 5126, false, 0, 0);
    var an = g.getExtension('EXT_texture_filter_anisotropic'), lieu = {}, o = { g: g };
    o.charge = function (n, im, rep) { g.activeTexture(33984 + n); var t = g.createTexture(); g.bindTexture(3553, t); g.pixelStorei(37441, 0); g.texImage2D(3553, 0, 6408, 6408, 5121, im); if (rep) { g.generateMipmap(3553); g.texParameteri(3553, 10241, 9987); if (an) g.texParameterf(3553, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); } else { g.texParameteri(3553, 10241, 9729); g.texParameteri(3553, 10242, 33071); g.texParameteri(3553, 10243, 33071); } g.texParameteri(3553, 10240, 9729); return t; };
    txt.forEach(function (n, i) { g.uniform1i(g.getUniformLocation(P, n), i); });
    o.u = function (n) { var L = n in lieu ? lieu[n] : lieu[n] = g.getUniformLocation(P, n), a = [].slice.call(arguments, 1); g['uniform' + a.length + 'f'].apply(g, [L].concat(a)); };
    o.peint = function () { g.drawArrays(5, 0, 4); }; return o;
  }

  /* souris, doigt, horloge commune */
  var peine = 0, tx = 0, ty = 0, mx = 0, my = 0, sx = .7, sy = .3, scenes = [], marche = false, avantT = 0;
  addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  function tour(n) {
    if (document.hidden || !scenes.some(function (s) { return s.vu; })) { marche = false; avantT = 0; return; }
    peine = avantT && n - avantT > 42 ? peine + 1 : Math.max(0, peine - 1); if (peine > 16 && qualite > .45) { qualite *= .68; peine = 0; refaire.forEach(function (f) { f(); }); } var dt = avantT ? Math.min(.05, (n - avantT) / 1000) : .016; avantT = n; mx += (tx - mx) * .05; my += (ty - my) * .05;
    scenes.forEach(function (s) { if (s.vu) s.f(n, dt); }); requestAnimationFrame(tour);
  }
  function reveille() { if (!marche) { marche = true; requestAnimationFrame(tour); } }
  function scene(el, f, marge) { var s = { vu: false, f: f }; scenes.push(s); new IntersectionObserver(function (l) { s.vu = l[l.length - 1].isIntersecting; if (s.vu) reveille(); }, { rootMargin: marge || '0px' }).observe(el); return s; }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) reveille(); });

  /* une descente signée sur une photo : u de 0 (crête) à 1 (à nos pieds), en pixels de la photo */
  function chemin(o) { return function (u) { var v = Math.pow(u, o.e || 1.7), a = o.a0 + (o.a1 - o.a0) * Math.pow(u, 1.5), f = 2 * PI * o.n * u + (o.f || 0); return { x: mel(o.x0, o.x1, v) + a * Math.sin(f), y: o.y0 + (o.y1 - o.y0) * v, w: (o.w0 + (o.w1 - o.w0) * v) * (.35 + .65 * Math.pow(Math.abs(Math.sin(f)), 1.4)), l: -Math.sin(f - .55), h: mel(o.h0, o.h1, v) }; }; }
  function signe(x, ch, jusqua, T, pasU) { var P = [], u, p; for (u = 0; u < jusqua; u += pasU || .006) { p = ch(u); P.push([T.x + p.x * T.k, T.y + p.y * T.k, Math.max(.45, p.w * T.k)]); } p = ch(jusqua); P.push([T.x + p.x * T.k, T.y + p.y * T.k, Math.max(.45, p.w * T.k)]); ruban(x, P, true); return p; }

  /* ================= l'ouverture et la descente ================= */
  var des = $('.descente'), finTrace = null;
  if (des) (function () {
    var cadre = $('.cadre', des), monde = $('.monde', des), fil = $('.fil', des), h1 = $('h1', des), row = $('.row', des), dit1 = $('.dit-1', des), dit2 = $('.dit-2', des), P = $$('.portes li', des), nuit = $('.c-nuit', des), jour = $('.c-jour', des), clair = $('.c-clair', des), suite = $('.suite', des), mt = $('.mt', des);
    var F = 'uniform sampler2D a,b,d,n,q;uniform vec2 R,m,so;uniform vec4 ph;uniform vec3 A;uniform float D,k,t,hz,cam,cx,F,sk,G,ro;' +
      'float phi(float s){return 39.9*log(1.+.0169231*max(s,-45.));}' +
      'float amp(float s){return A.x+(A.y-A.x)*smoothstep(5.,60.,s)+(A.z-A.y)*smoothstep(60.,150.,s);}' +
      'float ha(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}' +
      'void main(){vec2 p=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D;float nx=p.x/R.x-.5,yh=hz+nx*nx*R.y*.09+sin(nx*7.+cx*.15)*R.y*.006;vec4 o=vec4(0.);' +
      'if(p.y<yh+2.){vec2 u=(p-ph.xy)/ph.zw;float z=texture2D(d,u).r;u+=m*(z-.30)*vec2(.012,.007);if(u.y>0.){u=clamp(u,.001,.999);vec4 c=texture2D(a,u);float T=texture2D(b,u).r,y=dot(c.rgb,vec3(.3,.59,.11)),e=smoothstep(-.07,.07,k-T),g=clamp((k-T)/.45,0.,1.);' +
      'vec3 ni=mix(vec3(.24,.34,.54),vec3(.64,.74,.93),pow(y,1.1)),s=g<.5?mix(vec3(1.05,.60,.45),vec3(1.05,.86,.65),g*2.):mix(vec3(1.05,.86,.65),vec3(1.),g*2.-1.);' +
      'float nu=smoothstep(.54,.68,texture2D(q,u*vec2(.10,.055)+vec2(t*.0022,.13),3.).r);vec3 l=c.rgb*s;l*=mix(vec3(1.),mix(vec3(.84,.90,.98),vec3(1.015),nu),smoothstep(.9,1.4,k));' +
      'vec2 dm=(p-so)/R.y;l+=vec3(.13,.075,.01)*exp(-dot(dm,dm)*14.)*smoothstep(.8,1.3,k)*y;' +
      'vec2 ce=floor(u*vec2(700.,355.));float r=ha(ce);l+=smoothstep(.9962,1.,r)*pow(.5+.5*sin(r*9e3+t*(1.+r)),14.)*e*y*vec3(1.,.95,.85)*.9;' +
      'vec3 co=mix(ni,l,e);co=mix(co,vec3(.86,.915,.972),smoothstep(R.y*.11,0.,yh-p.y)*.50*smoothstep(1.12,.75,hz/R.y));o=vec4(co*c.a,c.a);}}' +
      'if(p.y>yh-1.){float dy=max(p.y-yh,.35),Z=5.*F/dy,X=(p.x-R.x*.5)*Z/F+cx,S=cam+Z,b1=smoothstep(G-.5,G+.7,abs(X+sin(S*.13)*.5));' +
      'float da=texture2D(n,vec2(X*.42,S*.13)).r,po=texture2D(q,vec2(X*.115,S*.10)).r,gr=texture2D(q,vec2(X*.023+.31,S*.017+.2)).r;' +
      'float v=mix(da*.62+gr*.38,po*.72+gr*.28,b1);vec3 c=mix(vec3(.72,.815,.935),vec3(1.,.988,.962),smoothstep(.45,.70,v));c+=(po-.62)*.10;' +
      'float bo=smoothstep(.75,.0,abs(abs(X+sin(S*.13)*.5)-G-.1));c-=vec3(.10,.07,.03)*bo*sign(X)*.8;' +
      'if(S<sk){float f=phi(S),am=amp(S),sf=sin(f),x=X-am*sf,de=am*cos(f)*4.389/(6.5+.11*max(S,-45.)),co=inversesqrt(1.+de*de),dd=x*co,w=(.024+.060*pow(abs(sf),1.4))*ro,aa=Z/F*.75+.004;' +
      'float cr=1.-smoothstep(w-aa,w+aa,abs(dd));float om=1.-smoothstep(w,w+.10+aa*2.,abs(dd+w*.8)),br=1.-smoothstep(w,w+.07+aa*2.,abs(dd-w*.8));c=mix(c,vec3(.60,.71,.87),om*.65);c=mix(c,vec3(1.),br*.8);c=mix(c,vec3(.77,.13,.235)*(.86+.26*v),cr);}' +
      'vec2 ce=floor(vec2(X,S)*vec2(16.,9.));float r=ha(ce);c+=smoothstep(.985,1.,r)*pow(.5+.5*sin(r*7e3+cam*2.2+cx*3.+t*1.3),10.)*smoothstep(22.,5.,Z)*.5;' +
      'c=mix(c,vec3(.875,.925,.978),(1.-exp(-Z/70.))*.90);c*=mix(vec3(.60,.71,.93),vec3(1.),smoothstep(.35,1.25,k));float bo2=clamp(p.y-yh+.5,0.,1.);o=mix(o,vec4(c,1.),bo2);}gl_FragColor=o;}';
    var S = surface(monde, F, ['a', 'b', 'd', 'n', 'q']); if (!S) { R.classList.remove('pret'); return; }
    var x, W, H, D, foc, r0, p1, ref = 17, A, G, crete0, SV = [], larg, demi, ch, hero, monteH1, q = -1, t0 = 0, grains = [], air = [], plume = [], lent = 0, sk0 = 0, mq = 0;
    var LU = [1.9, 2.7, 3.5], ES = [0, .30, .50, .84, 1.04, 1.32, 1.58, 1.72, 1.90, 2], EQ = [0, .44, .74, 1.42, 1.9, 2.7, 3.5, 4.0, 4.7, 5.14];
    function table(v, X, Y) { for (var i = 1; i < X.length; i++) if (v <= X[i]) return mel(Y[i - 1], Y[i], lim((v - X[i - 1]) / (X[i] - X[i - 1]), 0, 1)); return Y[Y.length - 1]; }
    var phi = function (s) { return 39.9 * Math.log(1 + .0169231 * Math.max(s, -45)); }, amp = function (s) { return A[0] + (A[1] - A[0]) * pas(5, 60, s) + (A[2] - A[1]) * pas(60, 150, s); }, ici = function (s) { return amp(s) * Math.sin(phi(s)); };
    var voyage = function (v) { var w = v > 1.5 && v < 3.9 ? v - .088 * Math.sin(2 * PI * (v - 1.9) / .8) : v; return 18 * (w - .45); };
    function entre(v, X, Y) { for (var i = 1; i < X.length; i++) if (v <= X[i]) return mel(Y[i - 1], Y[i], pas(X[i - 1], X[i], v)); return Y[Y.length - 1]; }
    function taille() {
      W = cadre.clientWidth; H = cadre.clientHeight; D = densite(W, H); p1 = W <= 800; foc = H; monde.width = Math.round(W * D); monde.height = Math.round(H * D); S.g.viewport(0, 0, monde.width, monde.height); x = toile(fil, W, H);
      var bh = H * (p1 ? .56 : .76), k = Math.max(W * 1.04 / 2000, bh / 1013); r0 = { k: k, x: (W - 2000 * k) * (p1 ? .36 : .5), y: H - 1013 * k }; crete0 = (r0.y + .306 * 1013 * k) / H;
      demi = W / foc * 7; A = [Math.min(.85, demi * .24), lim(demi * .42, 1.05, 3.6), lim(demi * 1.0, 2.6, 7)]; G = p1 ? 3.1 : 8.4;
      larg = Math.min(W - 52, 430); ref = p1 ? 14.4 : 17; P.forEach(function (l, i) { l.style.width = larg + 'px'; }); 
      P.forEach(function (l, i) { var s = voyage(LU[i]) + 3; l.S = s; l.X = p1 ? 0 : ici(s) * .8; l.h = l.offsetHeight; l.style.setProperty('--mat', Math.round(H * 8.14 / ref + l.h / 2) + 'px'); });
      var vR = Math.pow(.86, 1.75), yR = r0.y + (318 + 772 * vR) * k, rowB = row.getBoundingClientRect().bottom - cadre.getBoundingClientRect().top + Math.max(q, 0) * H * .92, hR = lim(Math.min(H * (p1 ? .31 : .37), (yR - rowB - 16) / .98), 96, 420);
      ch = chemin({ x0: 640, y0: 318, x1: p1 ? 905 : 1085, y1: 1090, a0: 5, a1: p1 ? 150 : 235, n: 4.6, e: 1.75, w0: .7, w1: p1 ? 12 : 13, h0: 9, h1: 9 + (hR / k - 9) / vR });
      monteH1 = Math.max(60, H * (crete0 + .05) - h1.offsetTop - row.parentElement.offsetTop); S.u('R', W, H); S.u('D', D); S.u('F', foc); S.u('A', A[0], A[1], A[2]); S.u('G', G); S.u('ro', p1 ? .82 : 1); q = Math.max(q, 0); lent = 9;
    }
    var mots = []; (function dans(n) { [].slice.call(n.childNodes).forEach(function (c) { if (c.nodeType === 3) { var f = document.createDocumentFragment(); c.textContent.split(/(?<=[ ])/).forEach(function (m) { var s = document.createElement('span'); s.textContent = m; mots.push(s); f.appendChild(s); }); n.replaceChild(f, c); } }); })(dit2);
    P.forEach(function (l, i) { $('a', l).addEventListener('focus', function () { if (Math.abs(q - LU[i]) > .3) scrollTo({ top: des.offsetTop + table(LU[i], EQ, ES) / 2 * (des.offsetHeight - H), behavior: 'instant' }); }); });
    for (var i = 0; i < 46; i++) air.push({ x: hasard(), y: hasard(), z: .3 + hasard() * .7, p: hasard() * 6 });
    for (i = 0; i < 26; i++) plume.push({ u: hasard(), v: hasard(), s: hasard() });

    function image_(n, dt) {
      var t = t0 ? (n - t0) / 1000 : 0, r = des.getBoundingClientRect(), but = table(2 * lim(-r.top / Math.max(1, r.height - H), 0, 1), ES, EQ), av = q; q += (but - q) * (Math.abs(but - q) > 3 ? 1 : 1 - Math.pow(.82, dt * 60)); if (Math.abs(but - q) < .0004) q = but;
      var bouge = Math.abs(q - av) > .00005 || t < 6; lent = bouge ? 0 : lent + 1;
      /* aube */
      var k = t < .12 ? -.06 : mel(-.06, 1.5, Math.pow(lim((t - .12) / 2.7, 0, 1), .82)); nuit.style.opacity = (1 - pas(.2, 1.3, t)).toFixed(3); jour.style.opacity = pas(.6, 2.2, t).toFixed(3); clair.style.opacity = pas(.35, 1.05, q).toFixed(3);
      /* le titre se lève derrière la crête, comme le soleil */
      var lv = sortie((t - .15) / 1.25, 3.2), of = pas(.42, .86, q); h1.style.transform = 'translate3d(0,' + (monteH1 * (1 - lv) - q * H * .92).toFixed(1) + 'px,0)'; h1.style.opacity = (1 - of).toFixed(3);
      row.style.transform = 'translate3d(0,' + (-q * H * .92).toFixed(1) + 'px,0)'; row.style.opacity = (1 - of).toFixed(3); row.style.pointerEvents = of > .7 ? 'none' : ''; row.firstElementChild.style.opacity = pas(.75, 1.45, t).toFixed(3); var ob = pas(.38, .85, t); if (ob !== row.ob) { row.ob = ob; row.lastElementChild.style.opacity = ob; } suite.style.opacity = (pas(3, 3.6, t) * (1 - pas(.01, .1, q))).toFixed(3);
      /* caméra */
      var hz = H * entre(q, [0, .20, .80, 1.42, 1.9, 3.72, 4.6, 9], [1.25, 1.12, .57, .54, .42, .42, .60, .60]), cy = entre(q, [0, .18, .80, 1.42, 1.9, 3.72, 4.6, 9], [crete0, crete0 - .015, .38, .36, .25, .25, .475, .475]), z = 1 + .10 * pas(.1, 1.6, q) + (t < 5 ? .035 * (1 - sortie(t / 4.6, 2.4)) : 0);
      var ph = { k: r0.k * z }; ph.x = W / 2 + (r0.x - W / 2) * z - mx * 5; ph.y = cy * H - .306 * 1013 * ph.k - my * 3; if (ph.y + 1013 * ph.k < Math.min(H, hz + H * .03) + 4) ph.y = Math.min(H, hz + H * .03) + 4 - 1013 * ph.k;
      var ex = Math.max(0, q - 4), base_ = voyage(Math.min(q, 4)), sk = base_ + 26 * ex + 60 * ex * ex, zs = p1 ? entre(q, [0, .34, .74, 1.42, 1.9, 9], [4.2, 4.2, 15, 15.6, 14, 14]) : mel(4.2, 14, pas(.34, .90, q)), fr = Math.min(ex, 1.14), cam = base_ - zs + 26 * fr - 11.4 * fr * fr, libre = pas(3.85, 4.6, q), cx = mel(.45 * ici(sk - 1.2), 0, libre); if (ex > 0) cx = mel(.45 * ici(base_ - 1.2), 0, libre);
      var dome = function (X) { var nx = X / W - .5; return nx * nx * H * .09 + Math.sin(nx * 7 + cx * .15) * H * .006; }, pr = function (X, Y, s) { var Z = Math.max(.4, s - cam), px = W / 2 + (X - cx) * foc / Z; return [px, hz + dome(px) + (5 - Y) * foc / Z, foc / Z, Z]; };
      if (bouge || lent % 2 === 0) { sx += ((tx * .5 + .5) - sx) * .06; sy += ((ty * .5 + .5) - sy) * .06; S.u('m', mx, my); S.u('so', sx * W, sy * H); S.u('ph', ph.x, ph.y, 2000 * ph.k, 1013 * ph.k); S.u('k', k); S.u('t', t % 4000); S.u('hz', hz); S.u('cam', cam); S.u('cx', cx); S.u('sk', q > .28 ? sk : -999); S.peint(); }
      x.clearRect(0, 0, W, H);
      /* neige soufflée sur la crête */
      if (q < 1.2 && t > .8) plume.forEach(function (p) { p.v += dt * (.10 + p.s * .10); if (p.v > 1) { p.v = 0; p.u = hasard(); } var X = 560 + p.u * 420, Y = 322 + Math.abs(p.u - .22) * 34, px = ph.x + (X + p.v * 170) * ph.k, py = ph.y + (Y - 6 - p.v * (26 + 40 * p.s)) * ph.k, s = (5 + 34 * p.v) * ph.k * 1.5; x.globalAlpha = Math.sin(p.v * PI) * .30 * pas(.8, 2, t) * (1 - pas(.5, 1.1, q)); x.drawImage(bouffee, px - s, py - s * .7, s * 2, s * 1.4); }); x.globalAlpha = 1;
      /* la première trace, sur la montagne */
      var uu = .86 - .48 * Math.pow(1 - lim(t / 2.7, 0, 1), 2) + pas(.02, .62, q) * .55;
      if (uu > .004 && q < 1.3) { var haut = 1 - pas(.75, 1.15, q); x.save(); if (hz < H) { x.beginPath(); x.moveTo(0, 0); for (var b = 0; b <= 20; b++) x.lineTo(W * b / 20, hz + dome(W * b / 20) + 1); x.lineTo(W, 0); x.closePath(); x.clip(); } x.globalAlpha = haut; var p = signe(x, ch, Math.min(uu, 1.02), { x: ph.x, y: ph.y, k: ph.k }), e = ch(uu), X = ph.x + e.x * ph.k, Y = ph.y + e.y * ph.k, h = e.h * ph.k; x.globalAlpha = 1; var fige = pas(2.5, 3.1, t) * (1 - pas(.0, .06, q)), l = mel(e.l * mel(.95, .7, uu), .24 * Math.sin((t - 2.5) * 1.4), fige), vit = Math.abs(uu - mq); if (vit > .0006 && Y < H + 60) poudreH.jette(h > 26 ? 2 : 1, X, Y - h * .02, -l * h * .9, -h * .35, h * .10, .7, h * .8); mq = uu; if (Y - h < H) { poudreH.tombe(x, dt, h * .8, .85); dessine(x, 'face', l, X, Y, h, (hz < H ? pas(.41, .58, (hz + dome(X) - Y + h) / h) : 1) * (1 - pas(.48, .62, q)), true); } x.restore(); } else mq = uu;
      /* balises de bord de piste */
      if (hz < H) { for (var s = Math.ceil((cam + 62) / 9) * 9; s > cam + 3.4; s -= 9) [-1, 1].forEach(function (c) { var X = c * (G + .35) - Math.sin(s * .13) * .5, a = pr(X, 0, s), b = pr(X, 1.9, s), o = pas(66, 40, s - cam) * pas(3.4, 6, s - cam); if (a[0] < -60 || a[0] > W + 60 || o <= 0) return; var w = Math.max(1, .085 * a[2]); x.globalAlpha = o * .22; x.strokeStyle = '#54769f'; x.lineWidth = w * 1.3; x.beginPath(); x.moveTo(a[0], a[1]); var g = pr(X - 1.6, 0, s + 1); x.lineTo(g[0], g[1]); x.stroke(); x.globalAlpha = o; x.lineCap = 'round'; x.lineWidth = w; x.strokeStyle = '#22344a'; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); x.strokeStyle = '#c4213c'; x.beginPath(); x.moveTo(mel(b[0], a[0], .02), mel(b[1], a[1], .02)); x.lineTo(mel(b[0], a[0], .34), mel(b[1], a[1], .34)); x.stroke(); }); x.globalAlpha = 1;
        /* ombres des portes sur la neige */
        P.forEach(function (l) { var Z = l.S - cam, o = (l.o || 0); if (o <= 0) return; var w2 = larg * ref / foc / 2, hp = 3.14 + 5, hh = l.h * ref / foc / 2, f = function (X, Y) { return pr(l.X + X - .85 * Y, 0, l.S + .5 * Y); }, q4 = [f(-w2, hp - hh), f(w2, hp - hh), f(w2, hp + hh), f(-w2, hp + hh)]; x.fillStyle = x.strokeStyle = '#54769f'; x.globalAlpha = o * .20; x.beginPath(); q4.forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); x.fill(); [-w2, w2].forEach(function (X) { var a = f(X, 0), b = f(X, hp - hh); x.lineWidth = Math.max(1, .12 * a[2]); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }); x.globalAlpha = 1; });
        /* la skieuse, de dos */
        var c = pr(ici(sk), 0, sk), hs = 2.6 * c[2], an = -Math.sin(phi(sk) - .62) * mel(.5, 1, pas(0, 60, sk)), ds = Math.max(0, sk - sk0);
        if (ds > .02 && ds < 8 && c[3] < 60) { var nb = Math.min(7, ds * 5 * (.35 + Math.abs(an))); for (var j = 0; j < nb && grains.length < 260; j++) { var ec = ds * hasard(); grains.push({ x: ici(sk - ec) - an * .35 + (hasard() - .5) * .3, y: .05, s: sk - ec - .3, vx: -an * (1.2 + hasard() * 2.2), vy: .8 + hasard() * 2.4 * (.4 + Math.abs(an)), vs: -.4 + hasard() * 1.4, r: .10 + hasard() * .22, a: 0, v: .5 + hasard() * .7 }); } } sk0 = sk;
        var grain = function (devant) { for (var i = grains.length - 1; i >= 0; i--) { var g = grains[i]; if (!devant) { g.a += dt; g.vy -= 3.4 * dt; g.x += g.vx * dt; g.y = Math.max(.02, g.y + g.vy * dt); g.s += g.vs * dt; g.vx *= 1 - 1.5 * dt; if (g.a > g.v || g.s < cam + 1.6) { grains.splice(i, 1); continue; } } if ((g.s < sk) !== devant) continue; var p = pr(g.x, g.y, g.s), k = g.a / g.v, r = g.r * (.8 + 1.9 * k) * p[2]; x.globalAlpha = (1 - k) * .85; x.drawImage(bouffee, p[0] - r, p[1] - r, r * 2, r * 2); } x.globalAlpha = 1; };
        grain(false); if (q > .34) dessine(x, 'dos', an, c[0], c[1] + hs * .02, hs, pas(150, 105, c[3]) * pas(5.1, 4.86, q), true); grain(true);
      }
      /* paillettes dans l'air */
      var ap = pas(1.5, 3, t); x.fillStyle = '#fff'; air.forEach(function (a) { a.y += dt * .018 * a.z; a.x += dt * .010 * a.z; if (a.y > 1.02) a.y = -.02; if (a.x > 1.02) a.x = -.02; var X = a.x * W - mx * 26 * a.z + Math.sin(t * .4 + a.p) * 8, Y = ((a.y + q * .24 * a.z) % 1.04) * H; x.globalAlpha = ap * (.25 + .75 * Math.pow(.5 + .5 * Math.sin(t * 1.7 + a.p * 5), 4)) * .85; x.beginPath(); x.arc(X, Y, .7 + a.z * 1.3, 0, 7); x.fill(); }); x.globalAlpha = 1;
      /* textes */
      var o1 = pas(.44, .68, q) * (1 - pas(1.42, 1.62, q)); dit1.style.opacity = o1.toFixed(3); dit1.style.transform = 'translate3d(0,' + ((1 - pas(.42, .80, q)) * 60 - pas(1.38, 1.7, q) * 70).toFixed(1) + 'px,0)'; dit1.style.visibility = o1 < .01 ? 'hidden' : '';
      P.forEach(function (l, i) {
        var Z = l.S - cam, o = q > .7 ? (i ? pas(28, 21, Z) : pas(38, 27, Z)) * (p1 ? pas(10.6, 12.8, Z) : pas(7, 10.5, Z)) * (i === 2 ? 1 - pas(3.64, 3.84, q) : 1) : 0; if (o < .01) { if (l.o !== 0) { l.style.opacity = l.o = 0; l.style.pointerEvents = 'none'; } return; }
        var e = ref / Z, px = W / 2 + (l.X - cx * (p1 ? .35 : 1)) * foc / Z, py = hz + dome(px) - 3.14 * foc / Z, ba = Math.sin(t * 1.3 + i * 2) * 1.6 + pas(4, 0, Math.abs(Z - 14)) * Math.sin(t * 9) * 5; l.o = o;
        l.style.opacity = o.toFixed(3); l.style.zIndex = Z < zs ? 6 : 3; l.style.pointerEvents = o > .6 ? 'auto' : 'none'; l.style.transform = 'translate3d(' + (px - larg / 2).toFixed(1) + 'px,' + (py - l.h / 2).toFixed(1) + 'px,0) scale(' + e.toFixed(4) + ')'; l.style.setProperty('--b', ba.toFixed(2) + 'deg');
      });
      var m = lim((q - 3.9) / .75, 0, 1) * (mots.length + 5); dit2.style.visibility = m > .01 ? 'visible' : 'hidden'; if (m !== dit2.m) { dit2.m = m; mots.forEach(function (s, i) { var v = pas(0, 5, m - i); s.style.opacity = v.toFixed(3); s.style.transform = 'translateY(' + ((1 - v) * 18).toFixed(1) + 'px)'; }); }
    }
    var poudreH = new Neige(), T = [mt, image('aube.webp'), image('fond.webp'), image('damee.webp'), image('poudre.webp')]; fem('face'); fem('dos');
    function sortieBas(d) { var bas_ = H - 1 + (d || 0), hz = .6 * H, cam = voyage(4) - 14 + 14.82, fx = W / 2, Zb; for (var i = 0; i < 8; i++) { var nx = fx / W - .5; Zb = 5 * foc / (bas_ - hz - nx * nx * H * .09 - Math.sin(nx * 7) * H * .006); fx = W / 2 + ici(cam + Zb) * foc / Zb; } return { x: fx, w: (.024 + .060 * Math.pow(Math.abs(Math.sin(phi(cam + Zb))), 1.4)) * (p1 ? .82 : 1) * foc / Zb }; }
    taille(); refaire.push(taille); finTrace = sortieBas; addEventListener('resize', function () { if (cadre.clientWidth !== W || Math.abs(cadre.clientHeight - H) > 90) { taille(); } });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { taille(); });
    var pret = Promise.all([mt.decode ? mt.decode().catch(function () {}) : 0, T[1].pret, T[2].pret, T[3].pret, T[4].pret]), parti = false;
    var part = function () { if (parti) return; parti = true; var vide = document.createElement('canvas'); vide.width = vide.height = 1; T.forEach(function (im, i) { var la = function () { return im.complete && im.naturalWidth; }; if (i > 2 && !la()) { var v = vide.getContext('2d'); v.fillStyle = '#9e9e9e'; v.fillRect(0, 0, 1, 1); } S.charge(i, la() ? im : vide, i > 2); if (!la()) im.addEventListener('load', function () { S.charge(i, im, i > 2); lent = 9; }); }); scene(des, image_); monde.classList.add('la'); Promise.race([Promise.all([fem('face').im.pret]), new Promise(function (f) { setTimeout(f, 700); })]).then(function () { t0 = performance.now(); }); };
    pret.then(part); setTimeout(part, 2500);
    monde.addEventListener('webglcontextlost', function (e) { e.preventDefault(); R.classList.remove('pret'); });
  })();

  /* ================= la trace continue dans la page ================= */
  var suit = $('.suis'), pente = $('.pente'), depart = function (W, H) { return W <= 800 ? { x: W * .60, y: Math.max($('.pente-t', pente).offsetTop + $('.pente-t', pente).offsetHeight + 104, H * .36) } : { x: W * .60, y: H * .27 }; };
  if (suit && pente && des) (function () {
    var svg = $('.fil-page', suit), tr = $$('path', svg), sk = $('.ski-page', suit), X, Y0, Y1, u = 0, vu = -1, haut, W, atl = fem('face');
    function taille() {
      W = suit.clientWidth; var H = suit.offsetHeight, d = depart(W, pente.offsetHeight), p1 = W <= 800, xb = finTrace ? finTrace(0).x : W * .5, xe = d.x, txt = $('.split>div', suit), gx = p1 ? W - 25 : txt.getBoundingClientRect().left - suit.getBoundingClientRect().left - parseFloat(getComputedStyle($('.split', suit)).columnGap) / 2; Y0 = -150; Y1 = H + d.y; haut = p1 ? 62 : 92;
      var a = p1 ? 10 : 15, lo = p1 ? 190 : 270, y1 = p1 ? 124 : H * .26, pen0 = finTrace ? (finTrace(0).x - finTrace(-10).x) / 10 * y1 : 0, y2 = p1 ? H + $('.pente-t', pente).offsetTop + $('.pente-t', pente).offsetHeight + 12 : H * .66;
      X = function (y) { if (y < 0 && finTrace) return finTrace(y).x; var z = y / y1, c = y < y1 ? xb + (gx - xb) * z * z * (3 - 2 * z) + pen0 * z * (1 - z) * (1 - z) : y > y2 ? gx + (xe - gx) * Math.pow(lim((y - y2) / (Y1 - y2), 0, 1), p1 ? 1.7 : 2.1) : gx, e = pas(y1 - 20, y1 + 80, y) * (1 - pas(y2 - 40, y2 + 30, y)); return c + Math.sin((y - y1) / lo * 2 * PI) * a * e; };
      var g = [], dr = [], y, L; for (y = Y0; y <= Y1; y += 6) { var s = (X(y + 3) - X(y - 3)) / 6, cu = Math.abs(X(y + 14) + X(y - 14) - 2 * X(y)), w = (y < 160 && finTrace ? finTrace(Math.min(y, 0)).w * (1 - pas(0, 160, y)) : 0) + pas(0, 160, y) * ((p1 ? .8 : 1) + Math.min(p1 ? 1.5 : 2.1, cu * (p1 ? .8 : .9))), n = Math.hypot(1, s); g.push((X(y) - w / n).toFixed(1) + ',' + (y + w * s / n).toFixed(1)); dr.unshift((X(y) + w / n).toFixed(1) + ',' + (y - w * s / n).toFixed(1)); }
      L = 'M' + g.concat(dr).join('L') + 'Z'; tr.forEach(function (t) { t.setAttribute('d', L); }); if (!svg.fondu) { svg.fondu = true; var NS = 'http://www.w3.org/2000/svg', de = document.createElementNS(NS, 'defs'); [['#46689c', .24], ['#fff', 1], ['#c4213c', 1]].forEach(function (c, i) { var l = document.createElementNS(NS, 'linearGradient'); [['id', 'fondu' + i], ['gradientUnits', 'userSpaceOnUse'], ['x1', 0], ['x2', 0], ['y1', i < 2 ? -20 : -150], ['y2', i < 2 ? 120 : -50]].forEach(function (a) { l.setAttribute(a[0], a[1]); }); [0, c[1]].forEach(function (o, j) { var st = document.createElementNS(NS, 'stop'); st.setAttribute('offset', j); st.setAttribute('stop-color', c[0]); st.setAttribute('stop-opacity', o); l.appendChild(st); }); de.appendChild(l); tr[i].style.fill = 'url(#fondu' + i + ')'; }); svg.appendChild(de); } svg.setAttribute('width', W); svg.setAttribute('height', Y1 + 10); svg.style.height = Y1 + 10 + 'px'; sk.style.width = haut * 1.128 * CW / CH + 'px'; sk.style.height = haut * 1.128 + 'px'; vu = -1;
    }
    scene(suit, function (n, dt) {
      var r = suit.getBoundingClientRect(), but = lim(innerHeight * mel(.98, .60, pas(innerHeight, innerHeight * .4, r.top)) - r.top, 0, Y1); u += (but - u) * (1 - Math.pow(.84, dt * 60)); if (Math.abs(u - vu) < .15) return; vu = u;
      svg.style.clipPath = 'inset(-160px 0 ' + Math.max(0, Y1 + 10 - u).toFixed(1) + 'px 0)'; var x = X(u), pen = lim((X(u + 30) - X(u - 10)) / 40 * 1.25, -1, 1), f = lim(Math.round((-pen + 1) / 2 * 12), 0, 12), fini = u > Y1 - 3;
      sk.style.backgroundPosition = (f % 5) * 25 + '% ' + (f / 5 | 0) * 50 + '%'; sk.style.transform = 'translate3d(' + (x - haut * 1.128 * CW / CH / 2).toFixed(1) + 'px,' + (u - haut * 1.128 * .865).toFixed(1) + 'px,0)'; sk.style.opacity = u < 3 ? 0 : fini ? 0 : 1; if (fini !== pente.classList.contains('arrivee')) { pente.classList.toggle('arrivee', fini); }
    }, '100% 0px 60% 0px');
    taille(); addEventListener('resize', taille); if (document.fonts) document.fonts.ready.then(function () { setTimeout(taille, 30); }); addEventListener('load', taille); new ResizeObserver(taille).observe(suit);
  })();

  /* ================= la pente vierge : on lui prend la main ================= */
  if (pente) (function () {
    var neige = $('.vierge', pente), dess = $('.fil', pente), poig = $('.poignee', pente), bravo = $('.bravo', pente), S, x, W, H, D, cr = document.createElement('canvas'), cx = cr.getContext('2d'), E, d0, ax, ay, bx, by, l = 0, tire = false, seul = false, arrive = false, Q = [], sale = true, tex, pd = new Neige(), v0 = 0, tS = 0, fond_, souris = matchMedia('(pointer:fine)').matches, bas, phase = 0, debut = 0, haut;
    var F = 'uniform sampler2D q,c;uniform vec2 R,so;uniform float D,t;void main(){vec2 p=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D,u=p/R,e=1.6/R;float po=texture2D(q,p/760.,1.).r,gr=texture2D(q,p/1900.+.2,1.).r,fi=texture2D(q,p/190.).r;vec4 h=texture2D(c,u);' +
      'float gx=texture2D(c,u+vec2(e.x,0.)).r-texture2D(c,u-vec2(e.x,0.)).r,gy=texture2D(c,u+vec2(0.,e.y)).r-texture2D(c,u-vec2(0.,e.y)).r;vec2 L=normalize(vec2(.80,-.60)+so*.25);float li=-(gx*L.x+gy*L.y)*1.35;float v=.62+(gr-.62)*.50+(po-.62)*.26+(fi-.62)*.10+li;' +
      'vec3 o=mix(vec3(.865,.918,.975),vec3(1.,.993,.978),smoothstep(.30,.72,v));o+=max(li,0.)*.25;o=mix(o,o*vec3(.86,.91,.98),smoothstep(.62,.40,h.r)*.7);o=mix(o,vec3(.77,.13,.235)*(.80+.42*v),h.g*.94);o=mix(o,o*vec3(.93,.96,1.),smoothstep(.1,1.1,distance(u,vec2(.85,.0))));gl_FragColor=vec4(o,1.);}';
    function taille() {
      W = pente.clientWidth; H = pente.clientHeight; D = densite(W, H); neige.width = Math.round(W * D); neige.height = Math.round(H * D); S.g.viewport(0, 0, neige.width, neige.height); x = toile(dess, W, H); S.u('R', W, H); S.u('D', D); E = Math.min(1, 900 / Math.max(W, H)); cr.width = Math.round(W * E); cr.height = Math.round(H * E);
      d0 = depart(W, H); haut = W <= 800 ? 74 : 112; bas = $('.bravo', pente).offsetTop - (W <= 800 ? 46 : 52); if (!Q.length) { ax = bx = d0.x; ay = by = d0.y; } place(); sale = true;
    }
    function place() { poig.style.transform = 'translate3d(' + (ax - 56) + 'px,' + (ay - haut * .5 - 56) + 'px,0)'; }
    /* le creux dans la neige : relief dans le rouge, encre dans le vert */
    function creuse() {
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = 'rgb(128,0,0)'; cx.fillRect(0, 0, cr.width, cr.height); cx.scale(E, E); cx.lineJoin = cx.lineCap = 'round';
      if (Q.length > 1) [[30, 138, 0], [24, 156, 0], [18, 150, 0], [13, 112, 0], [9.5, 84, 0], [6.4, 64, 255]].forEach(function (s, j) { var k = haut / 112 * .92 + .08; cx.strokeStyle = 'rgb(' + s[1] + ',' + s[2] + ',0)'; for (var i = 1; i < Q.length;) { cx.beginPath(); cx.moveTo(Q[i - 1][0], Q[i - 1][1]); var w = Q[i][2]; for (var n = 0; n < 5 && i < Q.length; n++, i++) cx.lineTo(Q[i][0], Q[i][1]); cx.lineWidth = s[0] * k * (j > 3 ? w : .5 + w * .5); cx.stroke(); } });
      S.g.activeTexture(33985); S.g.bindTexture(3553, tex); S.g.texImage2D(3553, 0, 6408, 6408, 5121, cr); sale = false;
    }
    function guide(u) { return { x: d0.x + Math.sin(u * PI * 2 * 1.75) * Math.min(W * .30, 330) * (.35 + .65 * u), y: mel(d0.y, bas, u) }; }
    function vise(e) { var r = pente.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, g = pas(0, 150, Math.hypot(px - poig.sx, py - poig.sy)); bx = px + poig.ox * (1 - g); by = py + mel(poig.oy, e.pointerType === 'touch' ? -10 : haut * .35, g); }
    function prend(e) { if (arrive) recommence(); if (seul) return; tire = true; pente.classList.add('tire'); var r = pente.getBoundingClientRect(); poig.sx = e.clientX - r.left; poig.sy = e.clientY - r.top; var pres = Math.hypot(poig.sx - ax, poig.sy - ay + haut * .5) < 90; poig.ox = pres ? ax - poig.sx : 0; poig.oy = pres ? ay - poig.sy : e.pointerType === 'touch' ? -10 : haut * .35; vise(e); try { e.target.setPointerCapture(e.pointerId); } catch (_) {} if (!Q.length) Q.push([ax, ay, .6]); e.preventDefault(); reveille(); }
    function glisse(e) { if (!tire) return; vise(e); bx = lim(bx, 26, W - 26); by = lim(by, d0.y, bas); }
    function lache() { if (!tire) return; tire = false; pente.classList.remove('tire'); seul = true; phase = 0; debut = 0; v0 = { x: ax, y: ay, d: ax < W / 2 ? 1 : -1 }; }
    function recommence() { Q = []; arrive = seul = false; pente.classList.remove('gagne'); ax = bx = d0.x; ay = by = d0.y; l = 0; sale = true; place(); }
    poig.addEventListener('pointerdown', prend); if (souris) dess.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button === 0) prend(e); });
    addEventListener('pointermove', glisse, { passive: true }); addEventListener('pointerup', lache); addEventListener('pointercancel', lache); poig.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (arrive) recommence(); if (!Q.length) Q.push([ax, ay, .6]); tire = true; lache(); } });
    $('.encore', pente).addEventListener('click', recommence);
    function image_(n, dt) {
      tS += dt; var ox = ax, oy = ay;
      if (tire) { var k = 1 - Math.pow(.80, dt * 60), dx = bx - ax, dy = Math.max(0, by - ay), m = Math.hypot(dx, dy), v = Math.min(m * k, 1150 * dt); if (m > .5) { ax += dx / m * v; ay += Math.max(dy / m * v, Math.min(v * .10, bas - ay)); } if (ay >= bas - 3) { tire = false; pente.classList.remove('tire'); finit(); } }
      else if (seul) { phase += dt; var reste = bas - v0.y, dur = Math.max(.5, reste / (H * .42)), u = lim(phase / dur, 0, 1), e = u < .25 ? u * u * 2 : u - .125, e = e / .875; e = lim(e, 0, 1); var nb = Math.max(.5, reste / Math.min(260, W * .5)), am = Math.min(W * .26, 190, Math.max(60, reste * .5)); ay = v0.y + reste * e; ax = lim(v0.x + (W * .5 - v0.x) * e * .6 + v0.d * am * Math.sin(e * PI * nb) * (.55 + .45 * e), 40, W - 40); if (u >= 1) finit(); }
      var vx = (ax - ox) / Math.max(dt, .008), vy = (ay - oy) / Math.max(dt, .008), vi = Math.hypot(vx, vy); l += ((vi > 12 ? lim(vx / (260 + Math.abs(vy) * .75) * 1.15, -1, 1) : .26 * Math.sin(tS * 1.5)) - l) * (1 - Math.pow(.86, dt * 60));
      if ((tire || seul) && Q.length && Math.hypot(ax - Q[Q.length - 1][0], ay - Q[Q.length - 1][1]) > 3) { Q.push([ax, ay, .45 + .75 * Math.abs(l)]); sale = true; pd.jette(Math.min(5, 1 + vi / 260), ax - l * 10, ay - 3, -l * 190 - vx * .05, -haut * (.5 + Math.abs(l)), haut * .10, .7, haut * 1.5); }
      if (tire || seul) place(); if (sale) creuse(); if (sale || tire || seul || (n / 60 | 0) % 2) { S.u('so', mx, my); S.peint(); }
      x.clearRect(0, 0, W, H); if (!Q.length) { x.save(); x.strokeStyle = '#c4213c'; x.lineWidth = W <= 800 ? 3 : 4; x.lineCap = 'round'; x.setLineDash([.1, 15]); x.lineDashOffset = -tS * 26; x.globalAlpha = .62; x.beginPath(); for (var i = 0; i <= 60; i++) { var g = guide(i / 60); x[i ? 'lineTo' : 'moveTo'](g.x, g.y); } x.stroke(); x.restore(); }
      if (Q.length || pente.classList.contains('arrivee') || !suit) { if (arrive) dessine(x, 'arret', lim((tS - debut) / .42, 0, 1) * 7 * 1, ax, ay, haut, 1, true); else dessine(x, 'face', l, ax, ay, haut, 1, true); } pd.tombe(x, dt, haut * 2.2, .9);
    }
    function finit() { seul = false; arrive = true; debut = tS; fem('arret'); pd.jette(70, ax + 12, ay - 2, 120, -haut * 1.6, haut * .13, 1.0, haut * 4); pente.classList.add('gagne'); place(); }
    var fait = false; new IntersectionObserver(function (e) {
      if (fait || !e[0].isIntersecting) return; fait = true; S = surface(neige, F, ['q', 'c']); if (!S) { pente.classList.add('sans'); return; } fem('face'); fem('arret'); fond_ = image('poudre.webp'); fond_.pret.then(function () { S.charge(0, fond_, true); cr.width = cr.height = 8; tex = S.charge(1, cr); taille(); refaire.push(taille); creuse(); neige.classList.add('la'); scene(pente, image_); addEventListener('resize', function () { if (pente.clientWidth !== W || Math.abs(pente.clientHeight - H) > 90) { recommence(); taille(); } }); });
    }, { rootMargin: '120% 0px' }).observe(pente);
  })();

  /* ================= la fin : un dérapage, un voile de neige sur le contact ================= */
  var fin = $('.fin'), book = $('.book');
  if (fin && book) (function () {
    var c = $('.fil', fin), x, W, H, h, t = -1, pd = new Neige(), pf = new Neige(), ch, jete = false, haut, U = .955, av = 0;
    function taille() { W = fin.clientWidth; h = $('figure', fin).offsetHeight; H = h + 330; c.style.height = H + 'px'; x = toile(c, W, H); var p1 = W <= 800; haut = p1 ? 118 : 176; var B = p1 ? h : Math.max(h, W * .394); ch = chemin({ x0: W * (p1 ? .12 : .10), y0: h - .225 * B, x1: W * (p1 ? .62 : .68), y1: h - .065 * B, a0: W * .015, a1: W * (p1 ? .13 : .10), n: 1.75, e: 1.25, w0: .5, w1: p1 ? 4 : 5, h0: p1 ? 24 : 30, h1: haut, f: PI * .5 }); }
    var s = scene(c, function (n, dt) {
      if (t < 0) { av = Math.max(av, pas(innerHeight * 1.5, innerHeight * .9, book.getBoundingClientRect().top)); if (av >= 1) t = 0; } if (t >= 0) t += dt; if (t > 9 && !pd.l.length) { if (t > 9.2) return; } fem('face'); fem('arret'); x.clearRect(0, 0, W, H);
      var u = U * (.42 * av + .58 * (function (v) { return v < .18 ? v * v / .36 : v > .82 ? 1 - Math.pow(1 - v, 2) / .36 * 1 : .09 + (v - .18) * .82 / .64; })(lim(t / 2.2, 0, 1))), p = signe(x, ch, Math.max(.01, u), { x: 0, y: 0, k: 1 }, .008), fr = lim((t - 1.72) / .5, 0, 1);
      if (t >= 0 && t < 1.9) pd.jette(1, p.x, p.y - 2, -p.l * p.h * .8, -p.h * .4, p.h * .09, .6, p.h * .8);
      if (t > 1.78 && t < 2.35) { pd.jette(8, p.x + haut * (.15 + hasard() * .4), p.y - 2, haut * (1.2 + hasard() * 3.4), -haut * (.7 + hasard() * 1.5), haut * .12, 1.15, haut * 1.8); pf.jette(2, p.x + haut * (hasard() - .4) * .8, p.y, haut * hasard(), -haut * .35, haut * .06, .8, haut * .8); }
      if (t > 1.95 && !jete) { jete = true; book.classList.add('poudree'); fin.classList.add('poudree'); } pd.tombe(x, dt, haut * 3.2, .95); if (fr > 0) dessine(x, 'arret', fr * 7, p.x, p.y, haut, 1, true); else dessine(x, 'face', p.l * .9, p.x, p.y, p.h, 1, true); pf.tombe(x, dt, haut * 2.4, .9);
    }, '0px'); taille(); addEventListener('resize', function () { if (fin.clientWidth !== W) { taille(); } });
    new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { fem('face'); fem('arret'); o.disconnect(); } }, { rootMargin: '150% 0px' }).observe(fin);
  })();

  /* ================= les deux autres pages : une seule courbe sur leur photo ================= */
  var tete = $('.page .fil');
  if (tete) (function () {
    var sec = tete.parentElement, im = $('.mt', sec), o = JSON.parse(tete.dataset.trace), x, W, H, T, t = 0, go = false, pd = new Neige(), ch;
    function taille() { W = sec.clientWidth; H = sec.clientHeight; x = toile(tete, W, H); var b = { w: im.offsetWidth, h: im.offsetHeight, x: im.offsetLeft, y: im.offsetTop }, iw = +im.getAttribute('width'), ih = +im.getAttribute('height'), k = Math.max(b.w / iw, b.h / ih), op = getComputedStyle(im).objectPosition.split(' ').map(parseFloat); T = { k: k, x: b.x + (b.w - iw * k) * op[0] / 100, y: b.y + (b.h - ih * k) * op[1] / 100 }; var p1 = W <= 800, q = Object.assign({}, o, p1 ? o.s : {}); q.y1 = Math.min(q.y1, (H - T.y) / k + 40); q.h1 = (p1 ? 118 : 150) / k; ch = chemin(q); }
    fem('face'); Promise.all([im.decode ? im.decode().catch(function () {}) : 0, FEM.face.im.pret]).then(function () { go = true; sec.classList.add('jour'); }); setTimeout(function () { go = true; sec.classList.add('jour'); }, 2500);
    scene(sec, function (n, dt) {
      if (!go) return; t += dt; x.clearRect(0, 0, W, H); var f = lim(-sec.getBoundingClientRect().top / H, 0, 1), v = lim((t - .7) / 2.6, 0, 1), u = .84 * (v < .5 ? 2 * v * v : 1 - Math.pow(2 - 2 * v, 2) / 2) + f * .6; if (u < .004) return; var e = signe(x, ch, Math.min(u, 1.03), T), p = ch(u), h = p.h * T.k, X = T.x + p.x * T.k, Y = T.y + p.y * T.k, l = mel(p.l * .9, .1 * Math.sin(t * 1.1), pas(3.1, 3.7, t) * (1 - pas(0, .05, f))); if (v < 1 && v > 0 || f > .01 && f < .6) pd.jette(1, X, Y - 2, -l * h * .9, -h * .35, h * .10, .7, h * .8); pd.tombe(x, dt, h * .8, .85); if (Y - h < H) dessine(x, 'face', l, X, Y, h, 1, true);
    });
    taille(); addEventListener('resize', taille); if (document.fonts) document.fonts.ready.then(taille);
  })();

  /* ---------- arrivées : seulement ce qui est encore sous l'écran ---------- */
  var arr = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('la'); arr.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  $$('.suis h2,.suis p,.suis .lk,.les>*,.path li,.tongues h2,.tongues li,.split figure,.send li,.wide img,.pente-t>*').forEach(function (e) {
    if (e.getBoundingClientRect().top < innerHeight) return; if (e.tagName === 'LI') e.style.setProperty('--d', Math.min([].indexOf.call(e.parentElement.children, e), 5) * .07 + 's'); e.classList.add('av'); arr.observe(e);
  });
})();
