/* Las gráficas: un mes de ejemplo, un solo juego de datos para todo. Sin dependencias.
   Los totales coinciden con el ticket y el chat: Comida 10.266, Salidas 5.800, quedan 8.514 de 48.000. */
(function () {
  'use strict';
  var HOY = 19, DIAS = ['mar', 'mié', 'jue', 'vie', 'sáb', 'dom', 'lun'];
  // día, qué, monto, categoría, grupo del detalle, renglón del detalle, evitable
  var G = [
    [1, 'Súper', 916, 'Comida', 'Comida en casa', 'Súper'],
    [1, 'Bizcochos', 180, 'Comida', 'Comida en la calle', 'Café y bizcochos', 'cafe'],
    [2, 'Café con medialunas', 260, 'Comida', 'Comida en la calle', 'Café y bizcochos', 'cafe'],
    [3, 'Milanesa al pan', 390, 'Comida', 'Comida en la calle', 'Milanesa al pan', 'mila'],
    [4, 'Bar', 1250, 'Salidas', 'Salidas', 'Bar'],
    [4, 'Taxi a la vuelta', 380, 'Salidas', 'Salidas', 'Taxi', 'taxi'],
    [5, 'Feria', 420, 'Comida', 'Comida en casa', 'Verduras'],
    [5, 'Carnicería', 890, 'Comida', 'Comida en casa', 'Carne'],
    [6, 'Pizza a casa', 780, 'Comida', 'Delivery', 'Pizza', 'deli'],
    [7, 'Alquiler', 18500, 'Alquiler'],
    [7, 'Alfajor', 47, 'Comida', 'Comida en la calle', 'Alfajores', 'alfa'],
    [8, 'Luz', 2450, 'Luz'],
    [9, 'Agua', 780, 'Agua'],
    [9, 'Milanesa al pan', 390, 'Comida', 'Comida en la calle', 'Milanesa al pan', 'mila'],
    [10, 'Wifi', 1690, 'Wifi'],
    [10, 'Súper', 1148, 'Comida', 'Comida en casa', 'Súper'],
    [11, 'Bar', 1100, 'Salidas', 'Salidas', 'Bar'],
    [11, 'Taxi a la vuelta', 350, 'Salidas', 'Salidas', 'Taxi', 'taxi'],
    [12, 'Feria', 380, 'Comida', 'Comida en casa', 'Verduras'],
    [12, 'Carnicería', 760, 'Comida', 'Comida en casa', 'Carne'],
    [12, 'Cine', 620, 'Salidas', 'Salidas', 'Cine'],
    [13, 'Bizcochos', 210, 'Comida', 'Comida en la calle', 'Café y bizcochos', 'cafe'],
    [13, 'Regalo de cumpleaños', 700, 'Salidas', 'Salidas', 'Regalo'],
    [13, 'Hamburguesas a casa', 850, 'Comida', 'Delivery', 'Hamburguesas', 'deli'],
    [14, 'Alfajor', 47, 'Comida', 'Comida en la calle', 'Alfajores', 'alfa'],
    [15, 'Café con medialunas', 260, 'Comida', 'Comida en la calle', 'Café y bizcochos', 'cafe'],
    [16, 'Milanesa al pan', 390, 'Comida', 'Comida en la calle', 'Milanesa al pan', 'mila'],
    [17, 'Empanadas a casa', 690, 'Comida', 'Delivery', 'Empanadas', 'deli'],
    [18, 'Boliche', 600, 'Salidas', 'Salidas', 'Boliche'],
    [18, 'Coca de litro y medio', 145, 'Comida', 'Comida en la calle', 'Coca'],
    [18, 'Alfajor', 47, 'Comida', 'Comida en la calle', 'Alfajores', 'alfa'],
    [19, 'Asado', 800, 'Salidas', 'Salidas', 'Asado'],
    [19, 'Súper', 1019, 'Comida', 'Comida en casa', 'Súper'],
    [19, 'Alfajor', 47, 'Comida', 'Comida en la calle', 'Alfajores', 'alfa']
  ].map(function (g) { return { dia: g[0], que: g[1], cuanto: g[2], cat: g[3], grupo: g[4], sub: g[5], evita: g[6] }; });
  var EVITA = [['deli', 'Delivery'], ['mila', 'Milanesas al pan'], ['cafe', 'Café y bizcochos'], ['taxi', 'Taxis'], ['alfa', 'Alfajores']];

  var $ = function (q) { return document.querySelector(q); };
  if (!$('.numeros')) return;
  var quieto = matchMedia('(prefers-reduced-motion: reduce)');
  var plata = function (n) { return '$ ' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
  var suma = function (l) { return l.reduce(function (t, g) { return t + g.cuanto; }, 0); };
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  var svg = function (t, a) { var e = document.createElementNS('http://www.w3.org/2000/svg', t); for (var k in a) e.setAttribute(k, a[k]); return e; };
  var veces = function (n) { return n === 1 ? '1 vez' : n + ' veces'; };

  /* 1. El mes, día por día */
  var fuera = {}; EVITA.forEach(function (e) { fuera[e[0]] = true; });
  var varia = G.filter(function (g) { return g.grupo; });
  function acumulado(sin) {
    var r = [], t = 0;
    for (var d = 1; d <= HOY; d++) {
      varia.forEach(function (g) { if (g.dia === d && !(sin && g.evita && fuera[g.evita])) t += g.cuanto; });
      r.push(t);
    }
    return r;
  }
  var REAL = acumulado(false), sin = acumulado(true), pintado = sin.slice(), dia = null, cuadro = 0;
  var lienzo = $('#lienzo'), titulo = $('#ahorro'), voz = $('#dia-voz');
  var globito = el('div', 'dato'); globito.hidden = true;

  var fichas = el('div'); $('#sacar').append(fichas);
  EVITA.forEach(function (e) {
    var b = el('button', '', ''), t = suma(G.filter(function (g) { return g.evita === e[0]; }));
    b.type = 'button'; b.setAttribute('aria-pressed', 'true');
    b.append(el('span', '', e[1]), el('b', '', plata(t)));
    b.addEventListener('click', function () {
      fuera[e[0]] = !fuera[e[0]]; b.setAttribute('aria-pressed', String(fuera[e[0]]));
      sin = acumulado(true); resaltar(); mover();
    });
    fichas.append(b);
  });

  function mover() {
    cancelAnimationFrame(cuadro);
    if (quieto.matches) { pintado = sin.slice(); dibujar(); return; }
    var de = pintado.slice(), t0 = performance.now();
    (function paso(t) {
      var k = Math.min(1, Math.max(0, (t - t0) / 650)); k = 1 - Math.pow(1 - k, 3);
      pintado = de.map(function (v, i) { return v + (sin[i] - v) * k; });
      dibujar();
      if (k < 1) cuadro = requestAnimationFrame(paso);
    })(t0);
  }

  var X, Y, alto, ancho;
  function dibujar() {
    ancho = lienzo.clientWidth; if (!ancho) return;
    alto = Math.max(300, Math.min(520, ancho * .46));
    var chico = ancho < 700, m = { i: 4, d: chico ? 10 : 232, a: chico ? 44 : 26, b: 34 }, techo = 17500;
    X = function (d) { return m.i + 46 + (d - 1) / (HOY - 1) * (ancho - m.i - m.d - 46); };
    Y = function (v) { return alto - m.b - v / techo * (alto - m.b - m.a); };
    var s = svg('svg', { width: ancho, height: alto, viewBox: '0 0 ' + ancho + ' ' + alto, 'aria-hidden': 'true', 'class': chico ? 'chicas' : '' });
    [0, 5000, 10000, 15000].forEach(function (v) {
      s.append(svg('line', { x1: X(1), x2: ancho - m.d, y1: Y(v), y2: Y(v), 'class': 'guia' }));
      var t = svg('text', { x: X(1) - 8, y: Y(v) + 5, 'class': 'eje', 'text-anchor': 'end' }); t.textContent = v ? v / 1000 + ' mil' : '0'; s.append(t);
    });
    (chico ? [1, 7, 13, 19] : [1, 4, 7, 10, 13, 16, 19]).forEach(function (d) {
      var t = svg('text', { x: X(d), y: alto - 8, 'class': 'eje', 'text-anchor': d === 1 ? 'start' : d === HOY ? 'end' : 'middle' });
      t.textContent = d === HOY ? 'hoy, ' + d : d; s.append(t);
    });
    var linea = function (v) { return v.map(function (n, i) { return (i ? 'L' : 'M') + X(i + 1).toFixed(1) + ' ' + Y(n).toFixed(1); }).join(''); };
    var vuelta = pintado.map(function (n, i) { return 'L' + X(i + 1).toFixed(1) + ' ' + Y(n).toFixed(1); }).reverse().join('');
    s.append(svg('path', { d: linea(REAL) + vuelta + 'Z', 'class': 'ahorrado' }));
    s.append(svg('path', { d: linea(pintado), 'class': 'l-sin' }), svg('path', { d: linea(REAL), 'class': 'l-real' }));
    s.append(svg('circle', { cx: X(HOY), cy: Y(pintado[HOY - 1]), r: 5, 'class': 'c-sin' }), svg('circle', { cx: X(HOY), cy: Y(REAL[HOY - 1]), r: 5, 'class': 'c-real' }));
    var dif = REAL[HOY - 1] - pintado[HOY - 1], hueco = Y(pintado[HOY - 2]) - Y(REAL[HOY - 2]);
    if (hueco > 44 && chico) {
      var t = svg('text', { x: X(HOY) - 14, y: (Y(REAL[HOY - 2]) + Y(pintado[HOY - 2])) / 2 + 7, 'class': 'fin', 'text-anchor': 'end' });
      var tn = svg('tspan', { 'class': 'n' }); tn.textContent = plata(dif); t.append(tn); s.append(t);
    }
    if (dia) {
      s.append(svg('line', { x1: X(dia), x2: X(dia), y1: m.a - 14, y2: Y(0), 'class': 'mira' }));
      s.append(svg('circle', { cx: X(dia), cy: Y(pintado[dia - 1]), r: 5, 'class': 'c-sin' }), svg('circle', { cx: X(dia), cy: Y(REAL[dia - 1]), r: 5, 'class': 'c-real' }));
    }
    finales(s, dif, chico);
    lienzo.replaceChildren(s, globito);
    titulo.textContent = plata(dif) + '.';
  }
  /* Los tres valores del final, siempre a la vista: lo que gastaste, lo que podias ahorrar y lo que hubieras gastado. */
  function finales(s, dif, chico) {
    function letrero(clase, x, y, ancla, n, que, junto) {
      var g = svg('text', { x: x, y: y, 'class': 'fin ' + clase, 'text-anchor': ancla }), a = svg('tspan', { 'class': 'n' }), b = svg('tspan', junto ? { dx: 6 } : { x: x, dy: 21 });
      a.textContent = plata(n); b.textContent = que;
      if (junto) g.append(b, a); else g.append(a, b);
      if (junto) { b.removeAttribute('dx'); a.setAttribute('dx', 6); }
      s.append(g);
    }
    var yr = Y(REAL[HOY - 1]), ys = Y(pintado[HOY - 1]), xf = X(HOY), ahorro = dif > 0;
    if (chico) {
      letrero('', xf, yr - 14, 'end', REAL[HOY - 1], 'Gastaste', true);
      if (ahorro) {
        var bajo = Math.max.apply(null, pintado.slice(8).map(function (v) { return Y(v); }));
        letrero('', xf, Math.min(Y(0) - 12, Math.max(ys + 30, bajo + 26)), 'end', pintado[HOY - 1], 'Hubieras gastado', true);
      }
      return;
    }
    var x = xf + 30, hueco = ys - yr;
    letrero('', x, yr + 4, 'start', REAL[HOY - 1], ahorro ? 'gastaste' : 'gastaste, y no sacaste nada');
    if (!ahorro) return;
    letrero('', x, Math.max(ys + 4, yr + 62), 'start', pintado[HOY - 1], 'hubieras gastado');
    if (hueco > 18) s.append(svg('path', { d: 'M' + (xf + 10) + ' ' + (yr + 7) + 'h7V' + (ys - 7) + 'h-7', 'class': 'llave' }));
    if (hueco > 116) letrero('medio', x, (yr + ys) / 2 + 9, 'start', dif, 'hubieras podido ahorrar');
  }
  function ver(d) {
    dia = d; globito.hidden = !d;
    if (d) {
      var hubo = varia.filter(function (g) { return g.dia === d; });
      globito.replaceChildren(el('p', 'cuando', DIAS[(d - 1) % 7] + ' ' + d));
      [['real', REAL[d - 1], 'gastaste'], ['sin', sin[d - 1], 'hubieras gastado'], ['podias', REAL[d - 1] - sin[d - 1], 'podías ahorrar']].forEach(function (r) {
        var p = el('p', r[0]); p.append(el('i'), el('b', '', plata(r[1])), el('span', '', r[2])); globito.append(p);
      });
      globito.append(el('p', 'hubo', hubo.length ? hubo.map(function (g) { return g.que + ' ' + plata(g.cuanto).slice(2); }).join(', ') : 'Ese día, nada.'));
      voz.textContent = [].map.call(globito.children, function (p) { return [].map.call(p.childNodes, function (n) { return n.textContent; }).join(' ').trim(); }).join('. ');
    }
    dibujar();
    if (d) {
      var w = globito.offsetWidth, x = X(d) + 14;
      if (x + w > ancho) x = X(d) - w - 14;
      globito.style.transform = 'translate(' + Math.max(0, x) + 'px,6px)';
    }
  }
  lienzo.addEventListener('pointermove', function (e) {
    var x = e.clientX - lienzo.getBoundingClientRect().left, d = Math.round((x - X(1)) / (X(2) - X(1))) + 1;
    d = Math.max(1, Math.min(HOY, d)); if (d !== dia) ver(d);
  });
  lienzo.addEventListener('pointerleave', function () { ver(null); });
  lienzo.addEventListener('blur', function () { ver(null); });
  lienzo.addEventListener('keydown', function (e) {
    var d = { ArrowRight: (dia || 0) + 1, ArrowLeft: (dia || HOY + 1) - 1, Home: 1, End: HOY }[e.key];
    if (d) { e.preventDefault(); ver(Math.max(1, Math.min(HOY, d))); } else if (e.key === 'Escape') ver(null);
  });
  new ResizeObserver(function () { if (lienzo.clientWidth !== ancho) dibujar(); }).observe(lienzo);
  dibujar();
  // La diferencia se abre la primera vez que se llega a la gráfica.
  if ('IntersectionObserver' in window && !quieto.matches) {
    var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); pintado = REAL.slice(); mover(); } }, { threshold: .55 });
    io.observe(lienzo);
  }

  /* 2. A dónde se fue: el sueldo se reparte como un río. Se toca una parte y el detalle sale en el ticket. */
  function juntar(l, k) {
    var o = {}; l.forEach(function (g) { (o[g[k]] = o[g[k]] || []).push(g); });
    return Object.keys(o).map(function (n) { return { n: n, l: o[n], t: suma(o[n]) }; }).sort(function (a, b) { return b.t - a.t; });
  }
  var SUELDO = 48000, QUEDAN = SUELDO - suma(G), COLOR = { Comida: '--comida', Salidas: '--salidas', Quedan: '--queda' };
  var color = function (c) { return 'var(' + (COLOR[c] || '--fijo') + ')'; };
  var CORTO = { 'Comida en casa': 'En casa', 'Comida en la calle': 'En la calle' };
  var cats = ['Comida', 'Salidas', 'Alquiler', 'Luz', 'Wifi', 'Agua'].map(function (c) { var l = G.filter(function (g) { return g.cat === c; }); return { id: c, n: c, cat: c, l: l, t: suma(l) }; });
  cats.push({ id: 'Quedan', n: 'Te quedan', cat: 'Quedan', l: [], t: QUEDAN });
  var hijos = juntar(cats[0].l, 'grupo').map(function (g) { return { id: g.n, n: CORTO[g.n] || g.n, largo: g.n, cat: 'Comida', l: g.l, t: g.t }; })
    .concat(juntar(cats[1].l, 'sub').map(function (g) { return { id: 'S-' + g.n, n: g.n, cat: 'Salidas', l: g.l, t: g.t }; }));
  var todos = cats.concat(hijos), rio = $('#flujo'), calendario = $('#dias'), talon = $('#talon'), elegido = 'Comida', elDia = 18, tocado = false, modo = 'flujo', anchoRio = 0;

  function rama(x0, a0, x1, a1, h) {                 // cinta entre dos columnas
    var c = (x1 - x0) * .5, p = function (x, y) { return x.toFixed(1) + ' ' + y.toFixed(1); };
    return 'M' + p(x0, a0) + 'C' + p(x0 + c, a0) + ' ' + p(x1 - c, a1) + ' ' + p(x1, a1) + 'V' + (a1 + h).toFixed(1) + 'C' + p(x1 - c, a1 + h) + ' ' + p(x0 + c, a0 + h) + ' ' + p(x0, a0 + h) + 'Z';
  }
  rio.addEventListener('pointerleave', function () { tocado = false; marcar(); });
  function fluir() {
    var W = rio.clientWidth; if (!W) return; anchoRio = W;
    var tres = W >= 640, H = tres ? 640 : 590, baja = tres ? 0 : 36, sep = 21, esc = (H - sep * (cats.length - 1)) / SUELDO, w = tres ? 16 : 12;
    var x0 = 0, x1 = tres ? W * .33 : W * .42, x2 = W * .75, alto0 = SUELDO * esc, y0 = (H - alto0) / 2 + baja;
    var s = svg('svg', { width: W, height: H + 10 + baja, viewBox: '0 0 ' + W + ' ' + (H + 10 + baja) }), defs = svg('defs', {}), rios = svg('g', {}), nodos = svg('g', {}); s.append(defs, rios, nodos);
    function tinte(id, a, oa, b, ob) {
      var g = svg('linearGradient', { id: id }); [[0, a, oa], [1, b, ob]].forEach(function (p) { var q = svg('stop', { offset: p[0] }); q.style.stopColor = p[1]; q.style.stopOpacity = p[2]; g.append(q); }); defs.append(g); return 'url(#' + id + ')';
    }
    function nodo(n, x, y, h, gordo) {
      var g = svg('g', { 'class': 'nodo' + (gordo ? ' gordo' : ''), role: 'button', tabindex: 0, 'data-id': n.id, 'aria-label': (n.largo || n.n) + ', ' + plata(n.t) });
      g.append(svg('rect', { x: x, y: y - 6, width: Math.min(W - x, tres ? 220 : W - x), height: h + 12, fill: 'transparent' }));
      var r = svg('rect', { x: x, y: y, width: w, height: Math.max(3, h), rx: 2, 'class': 'marco' }); r.style.fill = color(n.cat); g.append(r);
      var t = svg('text', { x: x + w + 12, y: gordo ? y + h / 2 - 5 : y + h / 2 + 6 }), a = svg('tspan', {}), b = svg('tspan', { 'class': 'n' });
      a.textContent = n.n + (gordo ? '' : ' '); b.textContent = plata(n.t);
      if (gordo) { b.setAttribute('x', x + w + 12); b.setAttribute('dy', 28); }
      t.append(a, b); g.append(t); nodos.append(g);
      g.addEventListener('click', function () { elegir(n.id); acercar(); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); elegir(n.id); } });
      g.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') elegir(n.id); });
    }
    function cinta(n, xa, a, xb, b, h, relleno, padre) {
      var p = svg('path', { d: rama(xa, a, xb, b, Math.max(1.5, h)), fill: relleno, 'class': 'rio', 'data-id': n.id, 'data-padre': padre || '' }); rios.append(p);
      if (quieto.matches || !p.animate) return;
      var c = (xb - xa) * .5, cuantas = Math.max(1, Math.round(h / 34));       // las monedas que se van con la corriente
      for (var i = 0; i < cuantas; i++) {
        var corr = h * (i + .5) / cuantas, m = svg('circle', { r: h > 16 ? 3.4 : 2.2, 'class': 'moneda' }), dur = 3.4 + (i * 1.7 + n.t / 900) % 2.6;
        var an = svg('animateMotion', { dur: dur.toFixed(2) + 's', begin: (-(i * 1.31 + n.t / 700) % dur).toFixed(2) + 's', repeatCount: 'indefinite', path: 'M' + xa + ' ' + (a + corr) + 'C' + (xa + c) + ' ' + (a + corr) + ' ' + (xb - c) + ' ' + (b + corr) + ' ' + xb + ' ' + (b + corr) });
        m.append(an, svg('animate', { attributeName: 'opacity', values: '0;.9;.9;0', keyTimes: '0;.12;.85;1', dur: dur.toFixed(2) + 's', begin: an.getAttribute('begin'), repeatCount: 'indefinite' })); rios.append(m);
      }
    }
    var bar = svg('rect', { x: x0, y: y0, width: w, height: alto0, rx: 2, fill: '#fff' }); nodos.append(bar);
    var st = svg('text', { x: 0, y: tres ? y0 - 30 : 15, 'class': 'sueldo' }), sg = svg('g', { 'class': 'nodo va', style: 'pointer-events:none' }), sn = svg('tspan', { 'class': 'n' }); st.textContent = 'Sueldo '; sn.textContent = plata(SUELDO); st.append(sn); sg.append(st); nodos.append(sg);
    var y = baja, sale = y0, yh = 0;
    cats.forEach(function (c) {
      var h = c.t * esc; c.y = y; c.h = h;
      cinta(c, x0 + w, sale, x1, y, h, tinte('t-' + c.id, '#fff', .28, color(c.cat), .72));
      if (tres) {
        var dentro = y; yh = Math.max(yh, y);
        hijos.filter(function (k) { return k.cat === c.id; }).forEach(function (k) {
          var hk = k.t * esc; k.y = yh; cinta(k, x1 + w, dentro, x2, yh, hk, tinte('t-' + hijos.indexOf(k), color(c.cat), .22, color(c.cat), .72), c.id);
          nodo(k, x2, yh, hk); dentro += hk; yh += Math.max(hk + 11, 28);
        }); yh += 12;
      }
      nodo(c, x1, y, h, h > 56); sale += h; y += h + sep;
    });
    rio.replaceChildren(s); marcar();
    if (!visto) s.pauseAnimations();
  }
  function marcar() {
    var s = rio.firstElementChild; if (!s) return; s.classList.toggle('hay', tocado);
    var yo = todos.filter(function (n) { return n.id === elegido; })[0], hijo = hijos.indexOf(yo) > -1;
    s.querySelectorAll('.rio,.nodo[data-id]').forEach(function (e) {
      var id = e.dataset.id, va = id === elegido || (hijo && id === yo.cat) || (!hijo && hijos.some(function (k) { return k.id === id && k.cat === elegido; }));
      e.classList.toggle('va', va);
      if (e.classList.contains('nodo')) e.setAttribute('aria-pressed', String(id === elegido));
    });
  }
  function elegir(id) { if (elegido === id && tocado) return; var otro = elegido !== id; tocado = true; elegido = id; marcar(); if (otro) imprimir(true); }
  function acercar() {                             // en pantallas chicas el ticket queda abajo: se trae a la vista
    if (innerWidth <= 1100 && talon.getBoundingClientRect().top > innerHeight * .72) talon.parentNode.scrollIntoView({ behavior: quieto.matches ? 'auto' : 'smooth', block: 'center' });
  }

  function fila(nombre, nota, monto, evita) {
    var li = el('li', evita && fuera[evita] ? 'evitable' : ''), q = el('span'); q.append(el('mark', '', nombre)); if (nota) q.append(' ', el('small', '', nota));
    li.append(q, el('b', '', plata(monto).slice(2))); return li;
  }
  function imprimir(anima) {
    var ul = el('ul'), n, l;
    if (modo === 'flujo') {
      n = todos.filter(function (x) { return x.id === elegido; })[0]; l = n.l;
      talon.replaceChildren(el('h3', '', n.largo || n.n), el('p', 'monto', plata(n.t)), el('p', 'nota', (Math.round(n.t / SUELDO * 100) || 1) + ' % del sueldo'));
      if (n.id === 'Quedan') talon.append(el('p', 'podias', 'Faltan 17 días para cobrar. Son ' + plata(Math.floor(QUEDAN / 17)) + ' por día.'));
      else if (l.length === 1) ul.append(fila(DIAS[(l[0].dia - 1) % 7] + ' ' + l[0].dia, '', l[0].cuanto));
      else {
        var subs = juntar(l, 'sub');
        if (subs.length > 1) subs.forEach(function (p) { ul.append(fila(p.n, veces(p.l.length), p.t, p.l[0].evita)); });
        else l.forEach(function (g) { ul.append(fila(DIAS[(g.dia - 1) % 7] + ' ' + g.dia, '', g.cuanto, g.evita)); });
      }
    } else {
      l = G.filter(function (g) { return g.dia === elDia; });
      talon.replaceChildren(el('h3', '', DIAS[(elDia - 1) % 7] + ' ' + elDia), el('p', 'monto', plata(suma(l))), el('p', 'nota', l.length === 1 ? '1 gasto' : l.length + ' gastos'));
      l.forEach(function (g) { ul.append(fila(g.que, g.cat === g.que ? '' : g.cat, g.cuanto, g.evita)); });
    }
    if (ul.children.length) talon.append(ul);
    var podias = suma(l.filter(function (g) { return g.evita && fuera[g.evita]; }));
    if (podias) { var p = el('p', 'podias', 'Podías ahorrar '); p.append(el('mark', '', plata(podias))); talon.append(p); }
    if (anima && !quieto.matches) { var c = talon.parentNode; c.classList.remove('sale'); void c.offsetWidth; c.classList.add('sale'); }
  }
  function resaltar() { imprimir(); }

  /* 3. El mes, un día por casillero: el círculo es lo que se fue ese día. */
  calendario.className = 'dias';
  ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'].forEach(function (d) { calendario.append(el('span', '', d)); });
  for (var n = 1; n <= 31; n++) (function (d) {
    var l = G.filter(function (g) { return g.dia === d; }), t = suma(l), c = el(t ? 'button' : 'i'); c.append(el('em', '', d));
    if (d === 1) c.style.gridColumnStart = 2;
    if (t) {
      var u = el('u'); u.style.setProperty('--t', Math.max(9, Math.sqrt(t / 18500) * 80) + '%'); u.style.setProperty('--c', color(juntar(l, 'cat')[0].n)); c.append(u);
      c.type = 'button'; c.setAttribute('aria-label', DIAS[(d - 1) % 7] + ' ' + d + ', ' + plata(t)); c.setAttribute('aria-pressed', String(d === elDia));
      c.addEventListener('click', function () { elDia = d; calendario.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === c)); }); imprimir(true); acercar(); });
    }
    calendario.append(c);
  })(n);

  document.querySelectorAll('.modos button').forEach(function (b, i, todosB) {
    b.addEventListener('click', function () {
      modo = b.dataset.modo; todosB.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      rio.hidden = modo !== 'flujo'; calendario.hidden = modo === 'flujo'; if (modo === 'flujo') fluir(); imprimir(true);
    });
  });
  var visto = !('IntersectionObserver' in window);
  if (!visto) new IntersectionObserver(function (e) { visto = e[e.length - 1].isIntersecting; var s = rio.firstElementChild; if (s) s[visto ? 'unpauseAnimations' : 'pauseAnimations'](); }).observe(rio);
  new ResizeObserver(function () { if (rio.clientWidth && rio.clientWidth !== anchoRio) fluir(); }).observe(rio);
  fluir(); imprimir();
})();
