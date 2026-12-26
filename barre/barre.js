/* La barre de la page : mêmes calculs et même dessin que DragonPulse Barre (barre/src/dessin.rs), portés en canvas. */
const HABITS = {
  'coeur-ia': {nom: 'Cœur d’IA', a: '#2fe6f0', b: '#a47bff', t: '#03080d', x: '#eafcff', c: 12, police: 0, cadre: [135, 64]},
  'encre-ronin': {nom: 'Encre du rônin', a: '#f2f2f2', b: '#e01824', t: '#060606', x: '#ffffff', c: 12, police: 1, cadre: [225, 74]},
  'dragon-orage': {nom: 'Dragon d’orage', a: '#2fdbe3', b: '#d8fbff', t: '#030d14', x: '#eafdff', c: 14, police: 1, cadre: [125, 42]},
  'system-compromised': {nom: 'System Compromised', a: '#14f056', b: '#7dffa6', t: '#020c09', x: '#e0ffec', c: 18, police: 1, cadre: [134, 33]},
  'verre-glace': {nom: 'Verre glacé', a: '#1C7FB8', b: '#3FB4DE', t: '#CFE6F2', x: '#08202E', c: 20, police: 0},
  'verre-clair': {nom: 'Verre clair', a: '#0A6CFF', b: '#6A5CFF', t: '#F1F3F7', x: '#16181D', c: 20, police: 0},
  'verre-sombre': {nom: 'Verre sombre', a: '#9FC2FF', b: '#E8F0FF', t: '#14161B', x: '#F5F6FA', c: 20, police: 0},
  'verre-aurore': {nom: 'Verre aurore', a: '#7BE8C8', b: '#C59BFF', t: '#1B1636', x: '#F4F0FF', c: 20, police: 0},
};
const APPS = [['explorateur', 'Explorateur de fichiers', 1], ['edge', 'Microsoft Edge', 3], ['notes', 'Bloc-notes', 0], ['calculatrice', 'Calculatrice', 1], ['paint', 'Paint', 0], ['terminal', 'Terminal', 2], ['store', 'Microsoft Store', 0]];
const POLICES = ['"Segoe UI Variable Display","Segoe UI",system-ui,sans-serif', 'Bahnschrift,"DIN Alternate","Segoe UI",sans-serif'];
const SIGNES = {  // sur 24 × 24, en traits
  loupe: 'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12M14.5 14.5 20 20', icones: 'M5 15l7-7 7 7', reseau: 'M2.5 10a13.5 13.5 0 0 1 19 0M5.8 13.2a9 9 0 0 1 12.4 0M9 16.3a4.3 4.3 0 0 1 6 0M12 19.4v.1',
  son: 'M4 10v4h3.2L12 18V6L7.200 10zM15.500 9.200a4 4 0 0 1 0 5.600M18 6.800a7.400 7.400 0 0 1 0 10.400', micro: 'M12 3.500a2.700 2.700 0 0 0-2.700 2.700v5.600a2.700 2.700 0 0 0 5.400 0V6.200A2.700 2.700 0 0 0 12 3.500M6.500 11.500a5.500 5.500 0 0 0 11 0M12 17v3.500',
  centre: 'M3 8h9M17 8h4M3 16h4M12 16h9M14.500 5.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5M9.500 13.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5',
  roue: 'M12 8.800a3.200 3.200 0 1 0 0 6.400 3.200 3.200 0 0 0 0-6.400M10.300 3h3.400l.5 2.500 1.700 1 2.400-.9 1.700 2.900-1.900 1.700v2l1.900 1.700-1.700 2.900-2.400-.9-1.700 1-.5 2.500h-3.400l-.5-2.500-1.700-1-2.400.9L4 13.900l1.900-1.700v-2L4 8.500l1.700-2.900 2.400.9 1.700-1z',
};
Object.assign(SIGNES, {bas: 'M6 9.5l6 6 6-6', haut: 'M6 14.5l6-6 6 6', gauche: 'M14.5 6l-6 6 6 6', droite: 'M9.5 6l6 6-6 6'});
const OPPOSE = {bas: 'haut', haut: 'bas', gauche: 'droite', droite: 'gauche'};
const TRACES = Object.fromEntries(Object.entries(SIGNES).map(([k, d]) => [k, new Path2D(d)]));
const RAPIDES = [['icones', 'Petites icônes de Windows'], ['reseau', 'Wi-Fi et réseau'], ['son', 'Son : 60 %'], ['micro', 'Micro ouvert'], ['centre', 'Réglages rapides']];
const IMAGES = {};
const image = (n) => IMAGES[n] ??= new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `images/${n}.webp`; });
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mel = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c, a = 1) => `rgba(${c.map(Math.round).join()},${a})`;
const BLANC = [255, 255, 255];
const bosse = (d) => (Math.cos(Math.PI * Math.min(1, Math.abs(d))) + 1) / 2;
/* Mesures inventées pour la page, qui bougent doucement. */
const jauges = (s) => { const f = (a, b, c) => Math.round(a + b * Math.sin(s / 2.3 + c) + b * .6 * Math.sin(s / 1.1 + 2 * c)); return [f(24, 9, 0), f(41, 14, 1), f(58, 2, 2)]; };

class Barre {
  /** o : habit, bord (bas, haut, gauche, droite), part (tout, raccourcis, infos), taille des icônes en px, champ de recherche. */
  constructor(toile, o) { this.toile = toile; this.o = {bord: 'bas', part: 'tout', taille: 46, champ: true, marge: 8, zoom: .55, ...o}; this.force = 0; this.plie = 0; this.pliee = false; this.souris = null; this.saut = {}; this.icones = {}; this.pret = this.habille(this.o.habit); }
  async habille(id) {
    const h = HABITS[id], [cadre, ...ic] = await Promise.all([h.cadre ? image('cadre-' + id) : null, ...APPS.map((a) => image(a[0]))]);
    this.o.habit = id; this.h = {...h, id, a: rgb(h.a), b: rgb(h.b), t: rgb(h.t), x: rgb(h.x), im: cadre}; APPS.forEach((a, i) => this.icones[a[0]] = ic[i]); this.peint();
  }
  get vert() { return this.o.bord === 'gauche' || this.o.bord === 'droite'; }
  elements() {
    const p = this.o.part, v = [];
    if (p !== 'infos') { v.push({g: 'dem', nom: 'Démarrer'}, {g: 'rech', nom: 'Rechercher'}); APPS.forEach((a, i) => v.push({g: 'app', nom: a[1], id: a[0], n: a[2], actif: i === 1})); if (p === 'tout') v.push({g: 'trait'}); }
    if (p !== 'raccourcis') { v.push({g: 'mes', nom: 'Processeur, carte graphique, mémoire'}); RAPIDES.forEach((r) => v.push({g: 'rap', id: r[0], nom: r[1]})); v.push({g: 'heure', nom: 'Heure et calendrier'}, {g: 'reg', nom: 'Réglages de la barre'}); }
    v.push({g: 'pli', nom: 'Replier la barre'}); return v;
  }
  tailleDe(e, t) { const champ = this.o.champ && !this.vert; return {app: t, dem: t, rech: champ ? t * 3.3 : t * .86, rap: t * .58, reg: t * .58, pli: t * .44, trait: t * .12, mes: t * .92 * 3 + t * .28, heure: t * (this.vert ? .9 : 1.65)}[e.g]; }
  dispose() {
    const long = this.vert ? this.H : this.L, el = this.elements(), T = this.o.taille, pad = T * .2 + (this.h.cadre ? 9 : 6) * T / 46, ep = T + 2 * pad, bout = pad * (this.h.cadre ? 1.35 : 1), G = T * 10 / 46;
    const somme = (t, g) => el.reduce((s, e) => s + this.tailleDe(e, t), 0) + g * (el.length - 1), k = Math.min(1, (long - 2 * bout - 2 * this.o.marge) / somme(T, G)), t = T * k, g = G * k;
    let a = (long - somme(t, g)) / 2; const repos = el.map((e) => { const l = this.tailleDe(e, t), r = [a, l]; a += l + g; return r; }), cases = repos.map((r) => [...r]), z = this.o.zoom * this.force, m = this.souris;
    if (m !== null && z > .001) {
      const gros = (i) => el[i].g === 'app' || el[i].g === 'dem';
      el.forEach((e, i) => { if (gros(i)) cases[i][1] *= 1 + z * bosse((repos[i][0] + repos[i][1] / 2 - m) / (t * 2.6)); });
      for (let i = 1; i < el.length; i++) cases[i][0] = cases[i - 1][0] + cases[i - 1][1] + repos[i][0] - repos[i - 1][0] - repos[i - 1][1];
      let i = 0, best = 1e9; repos.forEach((r, j) => { const d = Math.abs(r[0] + r[1] / 2 - m) - r[1] / 2; if (d < best) { best = d; i = j; } });
      const f = Math.min(1, Math.max(0, (m - repos[i][0]) / repos[i][1])), dec = repos[i][0] + repos[i][1] * f - cases[i][0] - cases[i][1] * f; cases.forEach((c) => c[0] += dec);
    }
    const borne = (v) => [v[0][0] - bout, v.at(-1)[0] + v.at(-1)[1] + bout];
    return {el, cases, corps: borne(cases), repos: borne(repos), ep, t, pad: (ep - t) / 2, bord: pad};
  }
  /** Rectangle x, y, l, h : a le long de la barre, c depuis le bord de l'écran. */
  cote(a0, c0, a1, c1) { return {bas: [a0, this.H - c1, a1 - a0, c1 - c0], haut: [a0, c0, a1 - a0, c1 - c0], gauche: [c0, a0, c1 - c0, a1 - a0], droite: [this.L - c1, a0, c1 - c0, a1 - a0]}[this.o.bord]; }
  peint() {
    const T = this.toile, r = T.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1); this.L = T.clientWidth; this.H = T.clientHeight; if (!this.h || !this.L || !r) return;
    if (T.width !== Math.round(this.L * d) || T.height !== Math.round(this.H * d)) { T.width = Math.round(this.L * d); T.height = Math.round(this.H * d); }
    const c = T.getContext('2d'), h = this.h, p = this.dispose(), e = this.o.taille / 46, m = this.o.marge, op = this.o.opacite ?? .78, sortie = this.plie * (m + p.ep + 6 * e); this.place = p; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, this.L, this.H); c.imageSmoothingQuality = 'high';
    const rr = (q, ray, co) => { c.beginPath(); c.roundRect(...q, Math.max(0, Math.min(ray, q[2] / 2, q[3] / 2))); c.fillStyle = co; c.fill(); };
    const contour = (q, ray, co, l) => { c.beginPath(); c.roundRect(q[0] + l / 2, q[1] + l / 2, q[2] - l, q[3] - l, Math.max(0, Math.min(ray, q[2] / 2, q[3] / 2) - l / 2)); c.strokeStyle = co; c.lineWidth = l; c.stroke(); };
    const deg = (q, a, b) => { const g = c.createLinearGradient(0, q[1], 0, q[1] + q[3]); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
    const txt = (s, t, x, y, co, gras = 400, al = 'center') => { c.font = `${gras} ${t}px ${POLICES[h.police]}`; c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = co; c.fillText(s, x, y); };
    const signe = (n, q, k, co) => { const t = Math.min(q[2], q[3]) * k / 24 * 1.25; c.save(); c.translate(q[0] + q[2] / 2 - 12 * t, q[1] + q[3] / 2 - 12 * t); c.scale(t, t); c.strokeStyle = co; c.lineWidth = 1.45; c.lineCap = c.lineJoin = 'round'; c.stroke(TRACES[n]); c.restore(); };
    if (this.plie > .5) this.languette(c, p, e, h, signe);
    c.translate(...{bas: [0, sortie], haut: [0, -sortie], gauche: [-sortie, 0], droite: [sortie, 0]}[this.o.bord]);
    const q = this.cote(p.corps[0], m, p.corps[1], m + p.ep), clair = mel(h.t, h.a, .13); this.corps = q;
    if (h.cadre) {
      const md = Math.min(h.cadre[1] * e * .62, p.ep * .46), i = md * .26, b = [q[0] + i, q[1] + i, q[2] - 2 * i, q[3] - 2 * i];
      rr(b, 3 * e, deg(b, css(clair, op), css(h.t, op))); if (h.im) this.neuf(c, h.im, q, h.cadre[0] * h.im.width / 1024, md);
    } else {
      const ray = Math.min(h.c * e, p.ep / 2), i = 2 * e, b = [q[0] + i, q[1] + i, q[2] - 2 * i, (this.vert ? q[3] : q[3] / 2) - i];
      rr(q, ray, deg(q, css(mel(h.t, BLANC, .16), op), css(h.t, op))); rr(b, ray - i, deg(b, css(BLANC, .16), css(BLANC, 0))); contour(q, ray, css(BLANC, .45), 1.5 * e);
    }
    const base = m + p.pad, V = jauges(performance.now() / 1000), t = p.t; let nom = null;
    p.el.forEach((x, i) => {
      const [a, l] = p.cases[i], vise = this.vise === i && this.force > .05, mid = (k) => this.cote(a, base + (t - k) / 2, a + l, base + (t + k) / 2); if (vise) nom = [x, a, l];
      if (x.g === 'app' || x.g === 'dem') {
        const s = this.saut[x.nom] ? Math.max(0, 1 - (performance.now() - this.saut[x.nom]) / 900) : 0, bd = Math.abs(Math.sin(s * Math.PI * 3)) * s * t * .5, z = this.cote(a, base + bd, a + l, base + bd + l), cx = z[0] + z[2] / 2, cy = z[1] + z[3] / 2;
        if (vise) { const g = c.createRadialGradient(cx, cy, 0, cx, cy, l * .85); g.addColorStop(0, css(h.a, .5 * this.force)); g.addColorStop(1, css(h.a, 0)); c.fillStyle = g; c.fillRect(cx - l, cy - l, 2 * l, 2 * l); }
        else if (x.actif) rr([z[0] - 3 * e, z[1] - 3 * e, z[2] + 6 * e, z[3] + 6 * e], 9 * e, css(h.a, .16));
        if (x.g === 'dem') { const u = l * .33, g = l * .05; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([dx, dy], k) => rr([cx + dx * (u + g) / 2 - u / 2, cy + dy * (u + g) / 2 - u / 2, u, u], l * .03, css(mel(h.a, h.b, k / 3)))); }
        else if (this.icones[x.id]) c.drawImage(this.icones[x.id], ...z);
        if (x.n) { const o = 3 * e, k0 = Math.max(m + 1, m + p.pad * (h.cadre ? .72 : .45) - o / 2), lt = x.actif ? l * .42 : o; let s0 = a + l / 2 - (lt + (x.n - 1) * o * 2) / 2; for (let k = 0; k < x.n; k++) { const w = k ? o : lt; rr(this.cote(s0, k0, s0 + w, k0 + o), o / 2, css(h.a, x.actif ? 1 : .8)); s0 += w + o; } }
      } else if (x.g === 'trait') rr(this.cote(a + l / 2 - .75 * e, base + t * .12, a + l / 2 + .75 * e, base + t * .88), e, css(h.a, .4));
      else if (x.g === 'rech') {
        const champ = this.o.champ && !this.vert, ht = champ ? t * .74 : l, z = mid(ht); rr(z, ht / 2, css(h.a, vise ? .28 : .13)); contour(z, ht / 2, css(h.a, vise ? .9 : .45), 1.2 * e);
        if (champ) { signe('loupe', [z[0] + ht * .2, z[1], ht * .7, ht], .6, css(h.a)); txt('Rechercher', ht * .38, z[0] + ht, z[1] + ht / 2, css(h.x, .85), 400, 'left'); } else signe('loupe', z, .44, css(h.a));
      } else if (x.g === 'mes') {
        const u = (l - 2 * t * .14) / 3; ['CPU', 'GPU', 'RAM'].forEach((n, k) => { const s = a + k * (u + t * .14), z = this.cote(s, base + (t - u) / 2, s + u, base + (t + u) / 2), cx = z[0] + u / 2, cy = z[1] + u / 2, arc = (v, co) => { c.beginPath(); c.arc(cx, cy, u * .46, -Math.PI / 2, -Math.PI / 2 + v * 2 * Math.PI); c.strokeStyle = co; c.lineWidth = u * .07; c.lineCap = 'round'; c.stroke(); }; arc(1, css(h.x, .14)); arc(V[k] / 100, css(mel(h.a, h.b, k * .5))); txt(V[k], u * .31, cx, cy - u * .1, css(h.x), 600); txt(n, u * .18, cx, cy + u * .2, css(h.x, .66)); });
      } else if (x.g === 'rap' || x.g === 'reg') { const z = mid(l); if (vise) rr(z, 8 * e, css(h.a, .22)); signe(x.g === 'reg' ? 'roue' : x.id, z, .66, x.g === 'reg' ? css(h.a) : css(h.x, .92)); }
      else if (x.g === 'pli') { const z = mid(l); if (vise) rr(z, 8 * e, css(h.a, .22)); signe(this.o.bord, z, .8, css(h.a)); }
      else if (x.g === 'heure') {
        const z = mid(t), my = z[1] + z[3] / 2, D = new Date(), th = t * (this.vert ? .34 : .44); if (vise) rr(z, 8 * e, css(h.a, .16));
        txt(D.toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'}), th, z[0] + z[2] / 2, my - th * .38, css(h.x), 600); txt(D.toLocaleDateString('fr-FR', {weekday: 'short', day: 'numeric', month: 'short'}), t * (this.vert ? .17 : .225), z[0] + z[2] / 2, my + th * .26 + t * .14, css(h.a));
      }
    });
    if (nom && nom[0].nom && this.force > .5) {
      const [x, a, l] = nom, th = 13 * e, ht = 28 * e; c.font = `600 ${th}px ${POLICES[0]}`; const w = c.measureText(x.nom).width + 24 * e, haut = base + (x.g === 'app' || x.g === 'dem' ? Math.max(l, p.ep - p.pad) : p.ep - p.pad) + 8 * e, mi = a + l / 2;
      const z = this.vert ? this.cote(mi - ht / 2, haut, mi + ht / 2, haut + w) : this.cote(Math.min(this.L - w - 4, Math.max(4, mi - w / 2)), haut, Math.min(this.L - 4, Math.max(4, mi - w / 2) + w), haut + ht), cl = h.t[0] + h.t[1] + h.t[2] > 382;
      rr(z, 8 * e, css(mel(h.t, cl ? BLANC : [0, 0, 0], .4), .94 * this.force)); contour(z, 8 * e, css(h.a, .5 * this.force), e); c.font = `600 ${th}px ${POLICES[0]}`; c.textAlign = 'center'; c.fillStyle = css(h.x, this.force); c.fillText(x.nom, z[0] + z[2] / 2, z[1] + z[3] / 2 + .5);
    }
  }
  /** Ce qui reste d'une barre repliée : une languette au milieu de son bord. */
  bornes(p, e) { const m = (p.repos[0] + p.repos[1]) / 2; return [m - 36 * e, m + 36 * e, 15 * e]; }
  languette(c, p, e, h, signe) {
    const f = (this.plie - .5) * 2, [a, b, ep] = this.bornes(p, e), r = 8 * e, q = this.cote(a, -r, b, ep * f), z = this.cote(a, 0, b, ep);
    c.globalAlpha = f; c.beginPath(); c.roundRect(...q, r); c.fillStyle = css(this.sur ? mel(h.t, h.a, .35) : h.t, .92); c.fill(); c.strokeStyle = css(h.a, this.sur ? 1 : .7); c.lineWidth = 1.5 * e; c.stroke(); signe(OPPOSE[this.o.bord], z, 1, css(this.sur ? h.x : h.a)); c.globalAlpha = 1;
  }
  replie() { this.pliee = !this.pliee; this.dedans = this.sur = false; this.vise = null; this.anime(); }
  /** Cadre en neuf morceaux : coins entiers, motif du bord répété un nombre entier de fois. */
  neuf(c, im, q, m, md) {
    const axe = (deb, long, src) => { const v = [[deb, md, 0, m]], reste = long - 2 * md, mil = src - 2 * m, n = Math.floor(reste / (mil * md / m)); if (reste > .5 && mil > .5) { if (n < 1) v.push([deb + md, reste, m, reste * m / md]); else for (let i = 0; i < n; i++) v.push([deb + md + i * reste / n, reste / n, m, mil]); } v.push([deb + long - md, md, src - m, m]); return v; };
    const xs = axe(q[0], q[2], im.width), ys = axe(q[1], q[3], im.height);
    xs.forEach((x, i) => ys.forEach((y, j) => { if (i && i < xs.length - 1 && j && j < ys.length - 1) return; c.drawImage(im, x[2], y[2], x[3], y[3], x[0], y[0], x[1] + .4, y[1] + .4); }));
  }
  /** Souris en coordonnées de la toile, ou null ; rend l'élément visé. */
  bouge(x, y) {
    const p = this.place; let dedans = false;
    if (this.pliee) { let sur = false; if (p && x !== null) { const [d, f, ep] = this.bornes(p, this.o.taille / 46), a = this.vert ? y : x, c = {bas: this.H - y, haut: y, gauche: x, droite: this.L - x}[this.o.bord]; sur = a > d - 6 && a < f + 6 && c >= 0 && c < ep + 8; } if (sur !== this.sur) { this.sur = sur; this.boucle || this.peint(); } return sur ? {g: 'pli'} : null; }
    if (p && x !== null) { const a = this.vert ? y : x, c = {bas: this.H - y, haut: y, gauche: x, droite: this.L - x}[this.o.bord], haut = this.o.marge + p.ep + (this.force > .3 ? p.t * .45 : 0); if (a > p.corps[0] && a < p.corps[1] && c >= 0 && c < haut) { dedans = true; this.souris = Math.min(p.repos[1], Math.max(p.repos[0], a)); const j = p.cases.findIndex(([d, l]) => a >= d - 2 && a <= d + l + 2); this.vise = j < 0 ? null : j; } }
    this.dedans = dedans; if (!dedans && !this.force) this.vise = null; this.anime(); return dedans && this.vise !== null ? p.el[this.vise] : null;
  }
  lance(nom) { this.saut[nom] = performance.now(); this.anime(); }
  anime() {
    if (this.boucle) return; this.boucle = true; let avant = performance.now();
    const pas = (n) => { const dt = Math.min(.05, (n - avant) / 1000); avant = n; const but = this.pliee ? 1 : 0; this.plie += (but - this.plie) * (1 - Math.exp(-dt * 11)); if (Math.abs(but - this.plie) < .004) this.plie = but; this.force += Math.sign((this.dedans ? 1 : 0) - this.force) * Math.min(dt * 7, Math.abs((this.dedans ? 1 : 0) - this.force)); this.peint(); const vit = Object.values(this.saut).some((s) => n - s < 950); if ((this.force > 0 && this.force < 1) || this.dedans || vit || this.plie !== but) requestAnimationFrame(pas); else { this.boucle = false; this.souris = this.vise = null; } };
    requestAnimationFrame(pas);
  }
}
