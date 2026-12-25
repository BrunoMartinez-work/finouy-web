/* Fino: videos, mosca, alfajores, formulario y boleta de prueba. Sin dependencias. */
(function () {
  'use strict';
  var quieto = matchMedia('(prefers-reduced-motion: reduce)');

  var plata = function (n) { return (n < 0 ? '−' : '') + '$ ' + Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };

  /* 1. Los videos. La foto ya esta puesta; cada video entra cuando puede correr sin cortes y descansa cuando no se ve. */
  var red = navigator.connection || {}, frenado = quieto.matches || !!red.saveData, mueven = [];
  function acomodar() {
    document.documentElement.classList.toggle('frenado', frenado);
    mueven.forEach(function (m) { m(); });
  }
  document.querySelectorAll('.mueve video').forEach(function (v) {
    var aLaVista = false, trabado = false;
    v.addEventListener('playing', function () { v.classList.add('anda'); });
    v.addEventListener('error', function () { v.classList.remove('anda'); });
    mueven.push(function () {
      if (frenado || !aLaVista || document.hidden) { v.pause(); return; }
      if (!v.src) v.src = v.dataset.cel && matchMedia('(max-width: 820px)').matches ? v.dataset.cel : v.dataset.src;
      v.muted = true;
      var p = v.play();
      if (p) p.catch(function (e) {              // ahorro de bateria: arranca con el primer toque
        if (e.name !== 'NotAllowedError' || trabado) return;
        trabado = true; document.addEventListener('pointerdown', acomodar, { once: true });
      });
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { aLaVista = e[e.length - 1].isIntersecting; acomodar(); }, { rootMargin: '80px' }).observe(v);
    else aLaVista = true;
  });
  document.addEventListener('visibilitychange', acomodar);
  quieto.addEventListener('change', function () { frenado = quieto.matches || !!red.saveData; acomodar(); });
  acomodar();

  /* La charla: se cuenta con el scroll. El punto de "Fino." crece hasta ser el fondo de la seccion que sigue. */
  (function () {
    var sec = document.querySelector('.charla'); if (!sec || frenado) return;
    var $ = function (q) { return sec.querySelector(q); }, tablas = $('.tablas'), uno = $('.uno'), dos = $('.dos'), bien = $('.bien'), pregunta = $('.dos dt'), fino = $('.fino'), punto = $('.punto'), perro = $('.asoma'), telon = $('.telon'), pendiente = false;
    sec.classList.add('escena');
    function entre(s, a, b) { return Math.max(0, Math.min(1, (s - a) / (b - a))); }
    function sale(k) { return 1 - Math.pow(1 - k, 3); }
    function rebota(k) { var c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }
    function cuadro() {
      pendiente = false;
      var r = sec.getBoundingClientRect(), alto = tablas.clientHeight; if (r.bottom < -50 || r.top > innerHeight + 50) return;
      var s = -r.top / alto * 100, k;            // centesimos de pantalla recorridos
      k = entre(s, 4, 38); bien.style.opacity = entre(s, 4, 16); bien.style.transform = 'translateY(' + (1 - rebota(k)) * 45 + '%) scale(' + (.8 + .2 * rebota(k)) + ')';
      k = Math.pow(entre(s, 72, 112), 2); uno.style.transform = 'translateY(' + -k * alto + 'px)';
      k = sale(entre(s, 84, 122)); pregunta.style.transform = 'translateY(' + (1 - k) * alto + 'px)';
      k = entre(s, 146, 182); fino.style.opacity = entre(s, 146, 154); fino.style.transform = 'translateY(' + (1 - rebota(k)) * 55 + '%) scale(' + (1.5 - .5 * sale(k)) + ')';
      k = rebota(entre(s, 168, 214)); perro.style.transform = 'translate(-50%,' + (1 - k) * 105 + '%)'; perro.firstElementChild.nextElementSibling.style.transform = 'rotate(' + Math.sin(entre(s, 190, 242) * Math.PI) * -5 + 'deg)';
      perro.classList.toggle('guina', s > 222 && s < 232);
      k = entre(s, 240, 298);
      telon.style.visibility = k > 0 ? 'visible' : 'hidden';
      if (k > 0) {
        var t = tablas.getBoundingClientRect(), p = punto.getBoundingClientRect(), q = 1 - Math.pow(k, 2.6);
        telon.style.clipPath = 'inset(' + [p.top - t.top, t.right - p.right, t.bottom - p.bottom, p.left - t.left].map(function (n) { return Math.max(0, n * q).toFixed(1) + 'px'; }).join(' ') + ')';
      }
    }
    function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(cuadro); } }
    addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); if (document.fonts) document.fonts.ready.then(pedir); cuadro();
  })();

  /* La mosca: sale de la billetera, da unas vueltas, se para en el 19, camina y se va. Una vez por visita a la seccion. */
  (function () {
    var sec = document.querySelector('.billetera'), mosca = document.querySelector('.mosca');
    if (!sec || !mosca || !('IntersectionObserver' in window)) return;
    var foto = sec.querySelector('img'), diez = sec.querySelector('.dia'), id = 0, volando = false;
    function enFoto(u, v) {                      // de la foto (0 a 1) a la seccion, segun el recorte de object-fit
      var r = foto.getBoundingClientRect(), s = sec.getBoundingClientRect(), e = Math.max(r.width / 2000, r.height / 1335), pos = getComputedStyle(foto).objectPosition.split(' ').map(parseFloat);
      return [r.left - s.left + (r.width - 2000 * e) * pos[0] / 100 + u * 2000 * e, r.top - s.top + (r.height - 1335 * e) * pos[1] / 100 + v * 1335 * e];
    }
    function curva(p, t) {                       // Catmull-Rom por los puntos
      var n = p.length - 1, i = Math.min(n - 1, Math.floor(t * n)), k = t * n - i, a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n, i + 2)];
      return [0, 1].map(function (j) { return .5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k * k + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k * k * k); });
    }
    function salir() {
      if (volando || frenado || !foto.complete) return;
      volando = true; sec.classList.add('viva');
      var s = sec.getBoundingClientRect(), n = diez.getBoundingClientRect(), nx = n.left - s.left, ny = n.top - s.top, W = s.width, u = Math.min(1, W / 1100);
      var boca = enFoto(.375, .5), borde = enFoto(.315, .525), pared = [nx + n.width * .16, ny - 1], fin = [nx + n.width * .72, ny - 4];
      var ida = [borde, [borde[0] - 60 * u, borde[1] - 110 * u], [borde[0] + 130 * u, borde[1] - 210 * u], [borde[0] + 250 * u, borde[1] - 90 * u], [borde[0] + 60 * u, borde[1] - 60 * u], [borde[0] - 90 * u, borde[1] - 190 * u], [(borde[0] + pared[0]) / 2 + 90 * u, (borde[1] + pared[1]) / 2 - 70 * u], pared];
      var vuelta = [fin, [fin[0] + 60 * u, fin[1] - 90 * u], [W * .5, fin[1] + 60 * u], [W * .7, fin[1] - 130 * u], [W + 60, Math.max(20, fin[1] - 240 * u)]];
      var T0 = 1.1, T1 = 4.3, T2 = 7.3, T3 = 9, t0 = performance.now(), antes = boca, giro = -70;
      mosca.removeAttribute('hidden');
      (function paso(ahora) {
        var t = (ahora - t0) / 1000, p, vuela = false, esc = 1;
        if (frenado || t > T3) { mosca.setAttribute('hidden', ''); mosca.classList.remove('vuela'); sec.classList.remove('viva'); volando = false; return; }
        if (t < T0) { var k = Math.min(1, t / .8); p = [boca[0] + (borde[0] - boca[0]) * k, boca[1] + (borde[1] - boca[1]) * k]; esc = .55 + .45 * k; }
        else if (t < T1) { vuela = true; p = curva(ida, (t - T0) / (T1 - T0)); p[0] += Math.sin(t * 31) * 3.5; p[1] += Math.cos(t * 27) * 4; esc = 1.12; }
        else if (t < T2) { var q = (t - T1) / (T2 - T1), tramos = q < .2 ? 0 : q < .42 ? (q - .2) / .44 : q < .62 ? .5 : q < .84 ? .5 + (q - .62) / .44 : 1; p = [pared[0] + (fin[0] - pared[0]) * tramos, pared[1] + (fin[1] - pared[1]) * tramos]; }
        else { vuela = true; p = curva(vuelta, (t - T2) / (T3 - T2)); p[0] += Math.sin(t * 31) * 3; p[1] += Math.cos(t * 27) * 3; esc = 1.12; }
        var dx = p[0] - antes[0], dy = p[1] - antes[1];
        if (dx * dx + dy * dy > .16) { var meta = Math.atan2(dy, dx) * 57.3 + 90, dif = ((meta - giro + 540) % 360) - 180; giro += dif * (vuela ? .22 : .3); }
        antes = p;
        mosca.classList.toggle('vuela', vuela);
        mosca.style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px) translate(-50%,-50%) rotate(' + giro.toFixed(1) + 'deg) scale(' + esc + ')';
        id = requestAnimationFrame(paso);
      })(t0);
    }
    new IntersectionObserver(function (e) { if (e[0].isIntersecting) salir(); }, { threshold: .55 }).observe(sec);
  })();

  /* Los alfajores */
  (function () {
    var c = document.querySelector('#cuantos-alf'), p = document.querySelector('#precio-alf'), pila = document.querySelector('#pila');
    if (!c || !p) return;
    for (var i = 0; i < 60; i++) pila.append(document.createElement('i'));
    function sumar() {
      var n = +c.value, u = +p.value;
      document.querySelector('#v-cuantos').textContent = n;
      document.querySelector('#v-precio').textContent = plata(u);
      document.querySelector('#al-mes').textContent = plata(n * u);
      document.querySelector('#al-anio').textContent = plata(n * u * 12);
      [c, p].forEach(function (r) { r.style.setProperty('--va', (r.value - r.min) / (r.max - r.min)); });
      [].forEach.call(pila.children, function (a, k) { a.classList.toggle('va', k < n); });
    }
    c.addEventListener('input', sumar); p.addEventListener('input', sumar); sumar();
    c.form.addEventListener('submit', function (e) { e.preventDefault(); });
  })();

  /* Avisame. DESTINO es la direccion que recibe los datos; mientras este vacia se arma un mail y lo manda la persona. */
  (function () {
    var DESTINO = '', f = document.querySelector('#avisame'); if (!f) return;
    var campo = f.querySelector('input'), error = f.querySelector('#error-contacto'), ok = f.querySelector('#gracias'), boton = f.querySelector('button');
    function mal(t) { error.textContent = t; ok.textContent = ''; campo.setAttribute('aria-invalid', 'true'); campo.focus(); }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = campo.value.trim(), n = v.replace(/[\s().-]/g, '');
      if (!v) return mal('Falta tu mail o tu celular.');
      var mail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), cel = /^(09\d{7}|(\+|00)?5989\d{7}|\+\d{8,15})$/.test(n);
      if (v.indexOf('@') > -1 && !mail) return mal('Ese mail está incompleto. Fijate que tenga punto y terminación, como nombre@gmail.com.');
      if (!mail && !/\d/.test(v)) return mal('Poné un mail o un celular.');
      if (!mail && !cel) return mal('Ese celular no parece completo. Probá como 099 123 456.');
      error.textContent = ''; campo.removeAttribute('aria-invalid');
      if (!DESTINO) {
        location.href = 'mailto:admin@finouy.com?subject=' + encodeURIComponent('Avisame cuando salga Fino') + '&body=' + encodeURIComponent('Hola, avisame cuando salga Fino.\n\nMi contacto: ' + v);
        ok.textContent = 'Te abrimos el mail con todo escrito: mandalo y quedás en la lista. Si no se abrió, escribinos a admin@finouy.com.';
        return;
      }
      boton.disabled = true;
      fetch(DESTINO, { method: 'POST', body: JSON.stringify({ contacto: v, tipo: mail ? 'mail' : 'celular' }) })
        .then(function (r) { return r.json(); }).then(function (r) { if (!r || r.ok !== true) throw 0; f.classList.add('listo'); ok.textContent = 'Anotado. Te avisamos.'; campo.value = ''; })
        .catch(function () { mal('No se pudo guardar. Probá de nuevo o escribinos a admin@finouy.com.'); })
        .then(function () { boton.disabled = false; });
    });
  })();

  /* 2. La boleta: se escribe un gasto como sale y Fino lo anota (y opina). */
  var form = document.querySelector('#anotar');
  if (!form) return;
  var campo = form.querySelector('input'), error = document.querySelector('#error');
  var lista = document.querySelector('#gastos'), queda = document.querySelector('#queda');
  var papel = document.querySelector('.papel'), cuantos = document.querySelector('#cuantos');
  var dicho = document.querySelector('#dicho'), perro = document.querySelector('#perro'), anotar = form.querySelector('button');
  var ENTRA = 48000;
  var gastos = [
    { que: 'Alquiler', cuanto: 18500 }, { que: 'Comida', cuanto: 9200 }, { que: 'Luz', cuanto: 2450 },
    { que: 'Agua', cuanto: 780 }, { que: 'Wifi', cuanto: 1690 }, { que: 'Salidas', cuanto: 5000 }
  ];
  var OPINA = [
    [/bizcoch|factura|medialuna|croissant/, 'Bizcochos. No te juzgo.', 'pulgar'],
    [/deliver|pedido|pizza|hambur|chivito|sushi/, 'Había arroz en casa.', 'frena'],
    [/gim|gym/, '¿Y fuiste?', 'piensa'],
    [/netflix|spotify|disney|hbo|\bmax\b|suscri|stream/, '¿La seguís usando?', 'piensa'],
    [/asado|carne|carbon|carbón|leña/, 'Invertiste en amigos.', 'festeja'],
    [/birra|cerveza|vino|fernet|boliche|bar\b|salida/, 'Mañana lo hablamos.', 'frena'],
    [/uber|taxi|cabify/, 'El 121 también iba.', 'senala'],
    [/boleto|omnibus|ómnibus|bondi|stm|nafta/, 'Viajar cuesta. Anotado.', 'corbata'],
    [/alquiler|\bute\b|\bose\b|antel|luz|agua|internet|wifi|gastos comunes/, 'Esto no se discute.', 'corbata'],
    [/yerba|\bmate\b/, 'Primera necesidad.', 'pulgar'],
    [/super|súper|feria|almac|verdu/, 'Bien ahí. Se come.', 'pulgar'],
    [/regalo|cumple/, 'Qué fino.', 'saluda'],
    [/perro|veterin|racion|ración/, 'Excelente gasto.', 'festeja'],
    [/traje|corbata|ropa|championes|zapat/, 'Un traje nunca está de más.', 'corbata'],
    [/ahorr|guard/, 'Así se hace.', 'festeja']
  ];
  function resta() { return gastos.reduce(function (t, g) { return t - g.cuanto; }, ENTRA); }
  /* Fino, por piezas: cuerpo, cabeza, ojos cerrados y la mano del saludo. Medidas: ancho, alto y el cuello en %. */
  var POSES = { senala: [367, 434, 64.4, 47], pulgar: [411, 435, 64.2, 46], frena: [427, 436, 67.4, 46.3], festeja: [364, 435, 60.6, 46], saluda: [399, 433, 63.9, 46.7], corbata: [757, 870, 60.4, 48], piensa: [339, 429] };
  var figuras = {}, aLaVista = false, ultimo = 0, voz = document.querySelector('#dicho-voz'), hablando = 0, turno = 0;
  function armarPerro() {
    if (figuras.senala) return;
    Object.keys(POSES).forEach(function (p) {
      var m = POSES[p], f = document.createElement('div'), cab = document.createElement('span'), pieza = function (n) { var i = new Image(m[0], m[1]); i.src = 'img/fino-' + p + '-' + n + '.webp'; i.alt = ''; i.className = n; return i; };
      f.className = 'figura'; f.style.setProperty('--r', m[0] / m[1]); cab.className = 'cab';
      if (m[2]) { cab.style.transformOrigin = m[2] + '% ' + m[3] + '%'; cab.append(pieza('cabeza')); } else cab.classList.add('fija');
      cab.append(pieza('ojos')); f.append(pieza('cuerpo')); if (p === 'saluda') f.append(pieza('mano')); f.append(cab);
      figuras[p] = f;
    });
    var viejo = perro.firstElementChild, listas = [].slice.call(figuras.senala.querySelectorAll('img')).map(function (i) { return i.decode ? i.decode().catch(function () {}) : 0; });
    Object.keys(figuras).forEach(function (p) { perro.append(figuras[p]); });
    Promise.all(listas).then(function () { viejo.remove(); figuras[perro.dataset.pose].classList.add('esta'); });
  }
  function pose(p) {
    if (figuras.senala && !perro.querySelector(':scope > img')) Object.keys(figuras).forEach(function (n) { figuras[n].classList.toggle('esta', n === p); });
    perro.dataset.pose = p;
    if (frenado) return;
    perro.classList.remove('reacciona'); void perro.offsetWidth; perro.classList.add('reacciona');
  }
  /* El globo se escribe letra por letra mientras mueve la cabeza. Lo que dice solo, sin que nadie toque nada, no se le lee al lector de pantalla. */
  function decir(t, p, solo) {
    t = t.replace(/\$ /g, '$\u00a0'); clearInterval(hablando); hablando = 0; ultimo = performance.now(); pose(p); if (!solo) voz.textContent = t;
    if (frenado) { dicho.textContent = t; return; }
    var i = 0, sombra = document.createElement('span'), escrito = document.createTextNode('');
    sombra.className = 'falta'; sombra.textContent = t; dicho.replaceChildren(escrito, sombra); perro.classList.add('habla');
    hablando = setInterval(function () {
      i++; escrito.data = t.slice(0, i); sombra.textContent = t.slice(i);
      if (i >= t.length) { clearInterval(hablando); hablando = 0; ultimo = performance.now(); perro.classList.remove('habla'); }
    }, 32);
  }
  /* Dias que faltan para el proximo 5, que es cuando se cobra */
  var hoy = new Date(), cobro = new Date(hoy.getFullYear(), hoy.getMonth() + (hoy.getDate() >= 5 ? 1 : 0), 5), faltan = Math.max(1, Math.round((cobro - new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate())) / 864e5));
  var enDias = faltan === 1 ? 'mañana cobrás' : 'faltan ' + faltan + ' días para cobrar';
  var SOLO = [
    function () { return ['Acá sigo, eh.', 'saluda']; },
    function () { var r = resta(); return r > 0 ? ['Te quedan ' + plata(r) + ' y ' + enDias + '.', 'senala'] : ['Estás en rojo y ' + enDias + '.', 'frena']; },
    function () { return ['No me toques la corbata.', 'corbata']; },
    function () { var r = resta(); return r > 0 ? ['Son ' + plata(Math.floor(r / faltan)) + ' por día. Hice la cuenta.', 'piensa'] : ['Borrá algo. No le cuento a nadie.', 'piensa']; },
    function () { return ['¿Un café? ¿Un taxi? Algo hubo.', 'senala']; },
    function () { return ['El traje es alquilado. También lo anoté.', 'corbata']; },
    function () { return ['Escribí “300 taxi” y vemos.', 'pulgar']; },
    function () { return ['Anoto y bailo. Hoy, solo anoto.', 'festeja']; }
  ];
  var TOCA = [['Te dije que la corbata no.', 'frena'], ['Bueno, una caricia.', 'festeja'], ['Eso no se anota.', 'pulgar'], ['Estoy trabajando.', 'corbata']], toques = 0;
  perro.addEventListener('click', function () { if (!frenado) decir.apply(null, TOCA[toques++ % TOCA.length].concat(true)); });
  function girar(g) { perro.style.setProperty('--giro', Math.max(-5, Math.min(.8, g)).toFixed(2) + 'deg'); }
  var mouse = matchMedia('(hover: hover) and (pointer: fine)').matches, movio = 0;
  if (mouse) addEventListener('pointermove', function (e) {
    if (!aLaVista || frenado) return;
    var r = perro.getBoundingClientRect(); movio = performance.now();
    girar((r.left + r.width * .4 - e.clientX) / innerWidth * 5 + (r.top + r.height * .3 - e.clientY) / innerHeight * 6);
  }, { passive: true });
  function parpadear() {
    if (aLaVista && !frenado) { perro.classList.add('cierra'); setTimeout(function () { perro.classList.remove('cierra'); }, 130); }
    setTimeout(parpadear, Math.random() < .2 ? 260 : 1800 + Math.random() * 3000);
  }
  parpadear();
  setInterval(function () {
    if (!aLaVista || frenado || document.hidden) return;
    var ya = performance.now();
    if (ya - movio > 2500 && Math.random() < .5) girar(Math.random() * 6 - 5.2);
    if (!hablando && !campo.value && ya - ultimo > 5200) decir.apply(null, SOLO[turno++ % SOLO.length]().concat(true));
  }, 900);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); armarPerro(); } }, { rootMargin: '900px' }).observe(perro);
    var saludo = false;
    new IntersectionObserver(function (e) { aLaVista = e[e.length - 1].isIntersecting; if (aLaVista && !saludo) { saludo = true; decir('¿En qué gastaste hoy? Anotalo acá.', 'senala', true); } }, { threshold: .55 }).observe(document.querySelector('.charlatan'));
  } else armarPerro();
  function pintar(nuevo) {
    lista.textContent = '';
    gastos.forEach(function (g, i) {
      var li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span'), x = document.createElement('button');
      a.textContent = g.que; a.className = 'que';
      b.textContent = plata(g.cuanto).replace('$ ', '') + ',00'; b.className = 'cuanto';
      x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', 'Borrar ' + g.que);
      x.addEventListener('click', function () {
        gastos.splice(i, 1); pintar();
        decir('Borrado. Acá no pasó nada.', 'saluda'); lista.focus();
      });
      li.append(a, b, x);
      lista.append(li);
    });
    cuantos.textContent = gastos.length;
    if (nuevo) { papel.classList.remove('sale'); void papel.offsetWidth; papel.classList.add('sale'); }
    var r = resta();
    queda.textContent = plata(r);
    queda.classList.toggle('rojo', r < 0); queda.classList.toggle('poco', r >= 0 && r < 4000);
  }
  function leer(t) {
    var m = t.match(/\$?\s*(\d{1,3}(?:[.\s]\d{3})+|\d+)(?:,\d{1,2})?\s*(?:pesos|\$|\buyu\b)?/i);
    if (!m) return { error: 'Falta el monto. Probá con “450 bizcochos”.' };
    var n = parseInt(m[1].replace(/[.\s]/g, ''), 10);
    var que = t.replace(m[0], ' ').replace(/^\s*(en|de|por|para)\s+/i, '').replace(/\s+(en|de|por)\s*$/i, '').replace(/\s+/g, ' ').trim();
    if (!n) return { error: 'Con cero pesos no hay nada que anotar.' };
    if (n > 9999999) return { error: 'Es mucha plata para una prueba. Poné un monto más chico.' };
    if (!que) return { error: '¿En qué fue? Probá con “' + n + ' súper”.' };
    return { que: (que.charAt(0).toUpperCase() + que.slice(1)).slice(0, 28), cuanto: n };
  }
  /* Avisa antes de pasarse: mientras se escribe el monto, y otra vez antes de anotarlo. */
  var POCO = 4000, avisado = '', confirma = '', espera = 0;
  function soltar() { confirma = ''; anotar.textContent = 'Anotar'; }
  campo.addEventListener('input', function () {
    soltar(); clearTimeout(espera);
    espera = setTimeout(function () {
      var m = leer(campo.value + ' x'), r = resta(), t = '';
      if (m.error || r <= 0) return;
      if (m.cuanto > r) t = 'Ojo: con eso te pasás por ' + plata(m.cuanto - r) + '.';
      else if (r - m.cuanto < POCO) t = 'Cuidado: te quedarían ' + plata(r - m.cuanto) + ' y ' + enDias + '.';
      else if (m.cuanto > r / 2) t = 'Eso es más de la mitad de lo que te queda.';
      if (t && t !== avisado) decir(t, m.cuanto > r ? 'frena' : 'piensa');
      avisado = t;
    }, 450);
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); clearTimeout(espera);
    var escrito = campo.value.trim(), g = gastos.length > 12 ? { error: 'Se llenó la boleta. Borrá algo para seguir.' } : leer(escrito), antes = resta();
    if (g.error) { error.textContent = g.error; campo.setAttribute('aria-invalid', 'true'); campo.focus(); return; }
    error.textContent = ''; campo.removeAttribute('aria-invalid');
    if (antes >= 0 && g.cuanto > antes && confirma !== escrito) {
      confirma = escrito; anotar.textContent = 'Anotar igual';
      decir('Pará. Te vas a pasar por ' + plata(g.cuanto - antes) + '. ¿Va igual?', 'frena'); campo.focus(); return;
    }
    soltar(); avisado = ''; gastos.push(g); pintar(true);
    var r = resta(), op = OPINA.find(function (o) { return o[0].test(g.que.toLowerCase()); });
    if (r < 0) decir('Anotado. Estás ' + plata(-r) + ' en rojo.', 'frena');
    else if (r < POCO) decir('Anotado. Te quedan ' + plata(r) + ' y ' + enDias + '.', 'piensa');
    else if (op) decir(op[1], op[2]);
    else decir('Anotado.', 'pulgar');
    campo.value = ''; campo.focus();
  });
  var dos = function (n) { return (n < 10 ? '0' : '') + n; };
  document.querySelector('#mes').textContent = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Setiembre', 'Octubre', 'Noviembre', 'Diciembre'][hoy.getMonth()];
  document.querySelector('#fecha').textContent = dos(hoy.getDate()) + '/' + dos(hoy.getMonth() + 1) + '/' + hoy.getFullYear();
  document.querySelector('#hora').textContent = dos(hoy.getHours()) + ':' + dos(hoy.getMinutes());
  pintar();
})();
