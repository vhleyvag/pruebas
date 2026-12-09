/* ==========================================================================
   Interactivo : Sucesión alternante  bₙ = (−1)ⁿ⁺¹ · 1/n
   Slug        : sucesion-bn
   Prefijo     : sbn
   Clase host  : sbn-host     →  <div class="sbn-host"></div>
   Versión     : 2.0.0
   Fecha       : 2026-12-09

   Atributos data- admitidos en el contenedor (.sbn-host):
     data-n                       entero   1 … data-max-n     (defecto 9)
     data-max-n                   entero   10 … 200           (defecto 50)
     data-eps                     número   0.05 … 0.5, paso 0.05 (defecto 0.2)
     data-mostrar-banda           true/false                  (defecto true)
     data-mostrar-proyecciones    true/false                  (defecto true)
     data-mostrar-tabla           true/false                  (defecto true)
     data-mostrar-comportamiento  true/false                  (defecto true)

   Archivo autocontenido: no usa librerías externas, CDN ni fetch().
   Solo actúa en páginas que contienen al menos un elemento .sbn-host.
   ========================================================================== */
(function () {
  'use strict';

  var SLUG = 'sucesion-bn';
  var P = 'sbn';                 // prefijo de todas las clases
  var VERSION = '2.0.0';

  /* ------------------------------------------------------------------------
     CONFIG — todo lo editable del interactivo.
     Cambia aquí textos, rangos y opciones para TODO el sitio.
     Para una sola página, usa atributos data- en el contenedor.
     ------------------------------------------------------------------------ */
  var CONFIG = {
    titulo: 'Sucesión alternante',
    // Fórmula en HTML: se permiten <sub>, <sup> y la fracción con la clase sbn-frac
    formulaHTML: 'b<sub>n</sub> = (−1)<sup>n+1</sup> · ' +
                 '<span class="sbn-frac"><span>1</span><span>n</span></span>',
    simbolo: 'b',                  // letra de la sucesión (bₙ) usada en ejes y tabla

    controles: {
      n:   { etiqueta: 'Número de términos n', min: 1,    max: 50,  paso: 1,    valor: 9 },
      eps: { etiqueta: 'Margen ε',             min: 0.05, max: 0.5, paso: 0.05, valor: 0.2 },
      // Límites permitidos para data-max-n
      maxNPermitido: { min: 10, max: 200 }
    },

    grafica: {
      ariaLabel: 'Gráfica de los términos de la sucesión bₙ',
      yMin: -0.8,
      yMax: 1.2,
      marcasY: [-0.5, 0, 0.5, 1],
      decimalesProyeccion: 4,       // valor mostrado en la etiqueta del eje y
      mostrarBanda: true,           // banda ±ε alrededor del límite 0
      mostrarProyecciones: true     // líneas punteadas y etiquetas del término actual
    },

    leyenda: { terminos: 'términos', actual: 'término n', banda: 'banda ±ε' },

    tabla: {
      mostrar: true,
      ariaLabel: 'Últimos cinco términos de la sucesión',
      cantidad: 5,                  // cuántos términos mostrar (los últimos)
      decimales: 3,
      filaAprox: '≈'
    },

    comportamiento: {
      mostrar: true,
      titulo: 'Comportamiento',
      items: [
        'Alternante: positivo si n es impar, negativo si n es par.',
        'Acotada: −1/2 ≤ b<sub>n</sub> ≤ 1 (máximo 1 en n = 1, mínimo −1/2 en n = 2).',
        '|b<sub>n</sub>| = 1/n es decreciente: los términos se acercan a 0.'
      ],
      clave: 'Convergente: lím<sub>n→∞</sub> (−1)<sup>n+1</sup>/n = 0'
    },

    // Colores: deja vacío para usar la identidad gráfica.
    // Ejemplo: { accent: '#0b7a75', cur: '#13a89e' }
    colores: {}
  };

  /* Término general de la sucesión */
  function termino(k) { return (k % 2 === 1 ? 1 : -1) / k; }
  function fraccion(k) { return (k % 2 === 1 ? '' : '−') + '1' + (k === 1 ? '' : '/' + k); }

  /* ------------------------------------------------------------------------
     Estilos — inyectados una sola vez; todos bajo .sbn-host .sbn-root
     ------------------------------------------------------------------------ */
  var R = '.' + P + '-host .' + P + '-root';
  var CSS = [
    /* Paleta clara (identidad común) */
    R + '{--bg:#f6f5fa;--card:#ffffff;--ink:#1d1b2e;--ink2:#5b5873;--line:#dcd9e8;' +
      '--accent:#534ab7;--accent-soft:#eeedfe;--accent-ink:#3c3489;--point:#5b5873;' +
      '--cur:#7f77dd;--band:rgba(127,119,221,.18)}',
    /* Paleta oscura */
    '@media (prefers-color-scheme:dark){' + R + '{--bg:#14121f;--card:#1e1b2e;--ink:#eceaf7;' +
      '--ink2:#a6a2c0;--line:#383452;--accent:#7f77dd;--accent-soft:#2b2650;' +
      '--accent-ink:#cecbf6;--point:#a6a2c0;--cur:#afa9ec;--band:rgba(127,119,221,.22)}}',

    /* Contenedor + reset defensivo (el tema contenedor no debe alterar nada) */
    R + '{display:block;background:var(--bg);color:var(--ink);' +
      'font-family:"Segoe UI",system-ui,-apple-system,Roboto,sans-serif;font-size:16px;' +
      'font-weight:400;font-style:normal;line-height:1.5;text-align:left;text-transform:none;' +
      'letter-spacing:normal;word-spacing:normal;max-width:552px;margin:0 auto;padding:16px;' +
      'border-radius:16px;box-sizing:border-box}',
    R + ' *,' + R + ' *::before,' + R + ' *::after{box-sizing:border-box}',
    R + ' h1,' + R + ' h2,' + R + ' h3,' + R + ' h4,' + R + ' h5,' + R + ' h6,' + R + ' p,' +
      R + ' ul,' + R + ' li,' + R + ' table,' + R + ' figure,' + R + ' label{margin:0;padding:0;' +
      'font-family:inherit;font-size:inherit;font-weight:inherit;line-height:inherit;' +
      'letter-spacing:normal;text-transform:none;color:inherit;background:none;border:0}',
    R + ' sub,' + R + ' sup{font-size:.7em;line-height:0;position:relative;vertical-align:baseline}',
    R + ' sub{bottom:-.25em}' + R + ' sup{top:-.5em}',

    /* Tarjetas */
    R + ' .' + P + '-card{background:var(--card);border:1px solid var(--line);border-radius:12px;' +
      'padding:14px 16px;margin:0 0 12px}',
    R + ' .' + P + '-card:last-child{margin-bottom:0}',
    R + ' .' + P + '-hidden{display:none!important}',

    /* Título y fórmula */
    R + ' .' + P + '-title{text-align:center}',
    R + ' .' + P + '-title .' + P + '-kicker{display:block;color:var(--ink2);font-size:13px;margin-bottom:6px}',
    R + ' .' + P + '-formula{font-family:Georgia,"Times New Roman",serif;font-size:28px;line-height:1.3}',
    R + ' .' + P + '-frac{display:inline-flex;flex-direction:column;vertical-align:middle;' +
      'text-align:center;line-height:1.15;font-size:.86em}',
    R + ' .' + P + '-frac span:first-child{border-bottom:1.5px solid currentColor;padding:0 6px}',

    /* Controles */
    R + ' .' + P + '-ctrl{display:flex;align-items:center;gap:12px;padding:4px 0}',
    R + ' .' + P + '-ctrl label{flex:none;min-width:140px;white-space:nowrap;font-size:14px;' +
      'color:var(--ink2);display:block}',
    R + ' .' + P + '-ctrl input[type=range]{flex:1;min-width:0;width:auto;height:28px;margin:0;' +
      'padding:0;accent-color:var(--accent);background:transparent;border:0;box-shadow:none}',
    R + ' .' + P + '-ctrl output{flex:none;min-width:56px;white-space:nowrap;text-align:right;' +
      'font-weight:600;font-size:15px;color:var(--ink)}',
    '@media (max-width:480px){' + R + ' .' + P + '-ctrl{flex-wrap:wrap;row-gap:2px}' +
      R + ' .' + P + '-ctrl label{width:100%}}',

    /* Gráfica */
    R + ' .' + P + '-plot{padding:10px}',
    R + ' svg.' + P + '-svg{width:100%;height:auto;display:block;overflow:visible;font-family:inherit}',
    R + ' .' + P + '-legend{display:flex;flex-wrap:wrap;gap:14px;font-size:12.5px;color:var(--ink2);padding:2px 4px}',
    R + ' .' + P + '-legend span{display:flex;align-items:center;gap:6px}',
    R + ' .' + P + '-dot{width:10px;height:10px;border-radius:50%;display:inline-block}',
    R + ' .' + P + '-swatch{width:14px;height:9px;display:inline-block}',

    /* Tabla */
    R + ' table.' + P + '-table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:15px;color:var(--ink)}',
    R + ' .' + P + '-table th,' + R + ' .' + P + '-table td{border:1px solid var(--line);padding:8px 2px;' +
      'text-align:center;font-weight:400;background:transparent;color:inherit;vertical-align:middle}',
    R + ' .' + P + '-table th{background:var(--accent-soft);color:var(--accent-ink);font-weight:600}',
    R + ' .' + P + '-table td.' + P + '-cur{background:var(--accent-soft);font-weight:600}',
    R + ' .' + P + '-table td.' + P + '-approx{color:var(--ink2);font-size:13px}',

    /* Comportamiento */
    R + ' .' + P + '-beh{padding:0;overflow:hidden}',
    R + ' .' + P + '-beh h2{background:var(--accent);color:#fff;font-size:15px;font-weight:600;' +
      'line-height:1.4;padding:10px 16px}',
    R + ' .' + P + '-beh ul{list-style:none}',
    R + ' .' + P + '-beh li{display:flex;gap:10px;padding:10px 16px;border-top:1px solid var(--line);' +
      'font-size:15px;line-height:1.45}',
    R + ' .' + P + '-beh li:first-child{border-top:0}',
    R + ' .' + P + '-beh li::before{content:"";flex:none;width:7px;height:7px;border-radius:50%;' +
      'background:var(--accent);margin-top:8px}',
    R + ' .' + P + '-beh li.' + P + '-key{background:var(--accent-soft);color:var(--accent-ink);font-weight:600}',
    R + ' .' + P + '-beh li.' + P + '-key::before{background:var(--accent-ink)}',

    /* Foco visible */
    R + ' :focus-visible{outline:3px solid var(--cur);outline-offset:2px}'
  ].join('\n');

  function inyectarCSS() {
    if (document.getElementById(SLUG + '-css')) return;
    var s = document.createElement('style');
    s.id = SLUG + '-css';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  /* ------------------------------------------------------------------------
     Lectura y validación de atributos data-
     ------------------------------------------------------------------------ */
  function avisar(host, attr, valor, usado) {
    if (window.console && console.warn) {
      console.warn('[' + SLUG + '] Valor inválido en data-' + attr + '="' + valor +
                   '". Se usa ' + usado + '.', host);
    }
  }
  function leerEntero(host, attr, defecto, min, max) {
    var raw = host.getAttribute('data-' + attr);
    if (raw === null || raw === '') return defecto;
    var v = Number(raw);
    if (!isFinite(v)) { avisar(host, attr, raw, 'el valor por defecto (' + defecto + ')'); return defecto; }
    var r = Math.min(max, Math.max(min, Math.round(v)));
    if (r !== v) avisar(host, attr, raw, r + ' (ajustado al rango ' + min + '–' + max + ')');
    return r;
  }
  function leerNumero(host, attr, defecto, min, max, paso) {
    var raw = host.getAttribute('data-' + attr);
    if (raw === null || raw === '') return defecto;
    var v = Number(String(raw).replace(',', '.'));
    if (!isFinite(v)) { avisar(host, attr, raw, 'el valor por defecto (' + defecto + ')'); return defecto; }
    var r = Math.min(max, Math.max(min, v));
    r = +(Math.round((r - min) / paso) * paso + min).toFixed(6);
    if (Math.abs(r - v) > 1e-9) avisar(host, attr, raw, r + ' (rango ' + min + '–' + max + ', paso ' + paso + ')');
    return r;
  }
  function leerBooleano(host, attr, defecto) {
    var raw = host.getAttribute('data-' + attr);
    if (raw === null || raw === '') return defecto;
    var t = String(raw).trim().toLowerCase();
    if (t === 'true' || t === '1' || t === 'si' || t === 'sí') return true;
    if (t === 'false' || t === '0' || t === 'no') return false;
    avisar(host, attr, raw, 'el valor por defecto (' + defecto + ')');
    return defecto;
  }

  function opcionesInstancia(host) {
    var c = CONFIG.controles, g = CONFIG.grafica;
    var maxN = leerEntero(host, 'max-n', c.n.max, c.maxNPermitido.min, c.maxNPermitido.max);
    return {
      maxN: maxN,
      n: leerEntero(host, 'n', Math.min(c.n.valor, maxN), c.n.min, maxN),
      eps: leerNumero(host, 'eps', c.eps.valor, c.eps.min, c.eps.max, c.eps.paso),
      banda: leerBooleano(host, 'mostrar-banda', g.mostrarBanda),
      proyecciones: leerBooleano(host, 'mostrar-proyecciones', g.mostrarProyecciones),
      tabla: leerBooleano(host, 'mostrar-tabla', CONFIG.tabla.mostrar),
      comportamiento: leerBooleano(host, 'mostrar-comportamiento', CONFIG.comportamiento.mostrar)
    };
  }

  /* ------------------------------------------------------------------------
     Plantilla HTML (generada a partir de CONFIG)
     ------------------------------------------------------------------------ */
  function plantilla(uid, o) {
    var c = CONFIG.controles, L = CONFIG.leyenda, B = CONFIG.comportamiento, s = CONFIG.simbolo;
    var items = B.items.map(function (t) { return '<li><span>' + t + '</span></li>'; }).join('');
    return '' +
      '<div class="' + P + '-root">' +
        '<section class="' + P + '-card ' + P + '-title">' +
          '<span class="' + P + '-kicker">' + CONFIG.titulo + '</span>' +
          '<div class="' + P + '-formula">' + CONFIG.formulaHTML + '</div>' +
        '</section>' +

        '<section class="' + P + '-card">' +
          '<div class="' + P + '-ctrl">' +
            '<label for="' + uid + '-n">' + c.n.etiqueta + '</label>' +
            '<input type="range" id="' + uid + '-n" min="' + c.n.min + '" max="' + o.maxN +
              '" step="' + c.n.paso + '" value="' + o.n + '">' +
            '<output id="' + uid + '-nv" for="' + uid + '-n"></output>' +
          '</div>' +
          '<div class="' + P + '-ctrl' + (o.banda ? '' : ' ' + P + '-hidden') + '">' +
            '<label for="' + uid + '-e">' + c.eps.etiqueta + '</label>' +
            '<input type="range" id="' + uid + '-e" min="' + c.eps.min + '" max="' + c.eps.max +
              '" step="' + c.eps.paso + '" value="' + o.eps + '">' +
            '<output id="' + uid + '-ev" for="' + uid + '-e"></output>' +
          '</div>' +
        '</section>' +

        '<section class="' + P + '-card ' + P + '-plot">' +
          '<svg class="' + P + '-svg" viewBox="0 0 400 260" role="img" aria-label="' +
            CONFIG.grafica.ariaLabel + '"></svg>' +
          '<div class="' + P + '-legend">' +
            '<span><i class="' + P + '-dot" style="background:var(--point)"></i>' + L.terminos + '</span>' +
            '<span><i class="' + P + '-dot" style="background:var(--cur)"></i>' + L.actual + '</span>' +
            (o.banda ? '<span><i class="' + P + '-swatch" style="background:var(--band)"></i>' + L.banda + '</span>' : '') +
          '</div>' +
        '</section>' +

        '<section class="' + P + '-card' + (o.tabla ? '' : ' ' + P + '-hidden') + '">' +
          '<table class="' + P + '-table" aria-label="' + CONFIG.tabla.ariaLabel + '"></table>' +
        '</section>' +

        '<section class="' + P + '-card ' + P + '-beh' + (o.comportamiento ? '' : ' ' + P + '-hidden') + '">' +
          '<h2>' + B.titulo + '</h2>' +
          '<ul>' + items + '<li class="' + P + '-key"><span>' + B.clave + '</span></li></ul>' +
        '</section>' +
      '</div>';
  }

  /* ------------------------------------------------------------------------
     Lógica de cada instancia
     ------------------------------------------------------------------------ */
  var contador = 0;
  var NS = 'http://www.w3.org/2000/svg';

  function iniciar(host) {
    if (host.getAttribute('data-' + P + '-init') === '1') return;   // evita doble inicio
    host.setAttribute('data-' + P + '-init', '1');

    var uid = P + '-' + (++contador);
    var o = opcionesInstancia(host);
    host.innerHTML = plantilla(uid, o);

    var root = host.querySelector('.' + P + '-root');
    for (var k in CONFIG.colores) root.style.setProperty('--' + k, CONFIG.colores[k]);

    var inN = document.getElementById(uid + '-n'),
        inE = document.getElementById(uid + '-e'),
        outN = document.getElementById(uid + '-nv'),
        outE = document.getElementById(uid + '-ev'),
        svg = root.querySelector('svg'),
        tb = root.querySelector('table');
    var s = CONFIG.simbolo;

    function css(v) { return getComputedStyle(root).getPropertyValue(v).trim(); }
    function el(tag, attrs, txt) {
      var e = document.createElementNS(NS, tag);
      for (var a in attrs) e.setAttribute(a, attrs[a]);
      if (txt !== undefined) e.textContent = txt;
      svg.appendChild(e);
      return e;
    }
    function fmt(x, d) { return (x < 0 ? '−' : '') + Math.abs(x).toFixed(d); }

    function dibujar() {
      var n = +inN.value, eps = +inE.value, G = CONFIG.grafica;
      outN.textContent = 'n = ' + n;
      outE.textContent = 'ε = ' + eps.toFixed(2);
      while (svg.firstChild) svg.removeChild(svg.firstChild);

      var W = 400, H = 260, l = 48, r = 14, t = 14, bt = 34,
          xm = Math.max(10, n) + 1, y0 = G.yMin, y1 = G.yMax;
      var sx = function (x) { return l + x / xm * (W - l - r); },
          sy = function (y) { return t + (y1 - y) / (y1 - y0) * (H - t - bt); };
      var ink2 = css('--ink2'), line = css('--line'), point = css('--point'), cur = css('--cur'),
          band = css('--band'), card = css('--card'), accent = css('--accent');

      // Banda ±ε
      if (o.banda) el('rect', { x: l, y: sy(eps), width: W - l - r, height: sy(-eps) - sy(eps), fill: band });
      var bx = sx(n), by = sy(termino(n)), bn = termino(n);
      // Rejilla y marcas del eje y (se omite la marca que chocaría con la etiqueta del término)
      G.marcasY.forEach(function (y) {
        if (y !== 0) el('line', { x1: l, x2: W - r, y1: sy(y), y2: sy(y), stroke: line });
        if (o.proyecciones && Math.abs(sy(y) - by) < 16) return;
        el('text', { x: l - 8, y: sy(y) + 4, 'text-anchor': 'end', 'font-size': 12, fill: ink2 },
           String(y).replace('-', '−'));
      });
      // Marcas del eje x (paso adaptado al rango visible)
      var st = xm <= 12 ? 1 : (xm <= 24 ? 2 : (xm <= 60 ? 5 : (xm <= 120 ? 10 : 20)));
      for (var x = st; x < xm; x += st)
        el('text', { x: sx(x), y: H - bt + 16, 'text-anchor': 'middle', 'font-size': 12, fill: ink2 }, x);
      // Ejes
      el('line', { x1: l, x2: l, y1: t, y2: H - bt, stroke: line, 'stroke-width': 1.5 });
      el('line', { x1: l, x2: W - r, y1: sy(0), y2: sy(0), stroke: ink2, 'stroke-dasharray': '5 4' });
      if (!(o.proyecciones && bx > W - r - 60))   // evita choque con la etiqueta de n
        el('text', { x: W - r, y: sy(0) - 6, 'text-anchor': 'end', 'font-size': 12, fill: ink2 }, 'y = 0');
      el('text', { x: l + 8, y: t + 12, 'font-size': 13, fill: ink2, 'font-style': 'italic' }, s + 'ₙ');
      el('text', { x: W - r, y: H - 6, 'text-anchor': 'end', 'font-size': 13, fill: ink2, 'font-style': 'italic' }, 'n');

      // Términos anteriores
      for (var k = 1; k < n; k++) el('circle', { cx: sx(k), cy: sy(termino(k)), r: 4, fill: point });

      // Término actual con proyecciones a los ejes (como en la imagen de referencia)
      el('line', { x1: bx, x2: bx, y1: by, y2: sy(0), stroke: cur, 'stroke-dasharray': '3 3' });
      if (o.proyecciones) {
        el('line', { x1: l, x2: bx, y1: by, y2: by, stroke: cur, 'stroke-dasharray': '3 3' });
        // Etiqueta del valor en el eje y
        var txtY = fmt(bn, G.decimalesProyeccion), wY = 8 + txtY.length * 6.6;
        el('rect', { x: l - wY - 2, y: by - 9, width: wY, height: 18, rx: 4, fill: accent });
        el('text', { x: l - 6, y: by + 4, 'text-anchor': 'end', 'font-size': 11, 'font-weight': 600, fill: '#fff' }, txtY);
        // Etiqueta de n en el eje x (debajo de 0 si el término es positivo, encima si es negativo)
        var txtX = String(n), wX = 10 + txtX.length * 7, yX = bn > 0 ? sy(0) + 4 : sy(0) - 22;
        el('rect', { x: bx - wX / 2, y: yX, width: wX, height: 18, rx: 4, fill: accent });
        el('text', { x: bx, y: yX + 13, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 600, fill: '#fff' }, txtX);
      }
      el('circle', { cx: bx, cy: by, r: 7, fill: cur, stroke: card, 'stroke-width': 2.5 });

      // Tabla: los últimos CONFIG.tabla.cantidad términos
      var T = CONFIG.tabla, a = Math.max(1, n - T.cantidad + 1),
          f1 = '<tr><th scope="row">n</th>',
          f2 = '<tr><th scope="row">' + s + '<sub>n</sub></th>',
          f3 = '<tr><th scope="row">' + T.filaAprox + '</th>';
      for (var j = a; j <= n; j++) {
        var c = j === n ? ' class="' + P + '-cur"' : '';
        f1 += '<td' + c + '>' + j + '</td>';
        f2 += '<td' + c + '>' + fraccion(j) + '</td>';
        f3 += '<td class="' + P + '-approx' + (j === n ? ' ' + P + '-cur' : '') + '">' + fmt(termino(j), T.decimales) + '</td>';
      }
      tb.innerHTML = '<tbody>' + f1 + '</tr>' + f2 + '</tr>' + f3 + '</tr></tbody>';
    }

    inN.addEventListener('input', dibujar);
    inE.addEventListener('input', dibujar);
    if (window.matchMedia) {
      var mq = window.matchMedia('(prefers-color-scheme: dark)');
      if (mq.addEventListener) mq.addEventListener('change', dibujar);
      else if (mq.addListener) mq.addListener(dibujar);
    }
    dibujar();
  }

  function arrancar() {
    var hosts = document.querySelectorAll('.' + P + '-host');
    if (!hosts.length) return;          // página sin interactivo: no hace nada
    inyectarCSS();
    for (var i = 0; i < hosts.length; i++) iniciar(hosts[i]);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();
