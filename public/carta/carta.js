(function () {
  'use strict';

  var CARTAS = {
    con: {
      name: 'Cócteles',
      title: 'Con alcohol',
      other: { href: '../sin-alcohol/', label: 'Carta sin alcohol', small: 'Ver también' },
      note: 'Bebe con responsabilidad · +18',
      drinks: [
        {
          name: 'Mojito', tag: 'El clásico', glass: 'highball',
          liquid: ['#e6f4d6', '#8cc56f'], tint: '#8cc56f',
          garnish: ['mint', 'lime', 'straw'], ice: 'cubes', bubbles: true,
          desc: 'Fresco, cítrico y con mucha hierbabuena.',
          en: 'Fresh, zesty & minty — the Cuban classic',
          ings: ['Ron blanco*', 'Lima', 'Hierbabuena', 'Azúcar', 'Soda']
        },
        {
          name: 'Piña Colada', tag: 'Tropical', glass: 'hurricane',
          liquid: ['#fff6d6', '#f3cd5c'], tint: '#f3cd5c',
          garnish: ['pineapple', 'straw'], ice: 'frozen',
          desc: 'Cremosa, dulce y con sabor a coco.',
          en: 'Creamy pineapple & coconut, blended',
          ings: ['Ron blanco*', 'Zumo de piña', 'Crema de coco', 'Hielo picado']
        },
        {
          name: 'Daiquiri', tag: 'Frozen', glass: 'coupe',
          liquid: ['#fbfbe8', '#d9e79c'], tint: '#d9e79c',
          garnish: ['limeRim'], ice: 'frozen',
          desc: 'Ron, lima y azúcar, granizado.',
          en: 'Rum, lime & sugar — frozen & sharp',
          ings: ['Ron blanco*', 'Lima', 'Sirope de azúcar', 'Hielo picado']
        },
        {
          name: 'Mojito de Piña', tag: 'De la casa', glass: 'highball',
          liquid: ['#fbeea8', '#c3cf55'], tint: '#e4c74a',
          garnish: ['mint', 'pineapple', 'straw'], ice: 'cubes', bubbles: true,
          desc: 'El mojito de siempre, con un toque de piña.',
          en: 'Our mojito with a tropical pineapple twist',
          ings: ['Ron blanco*', 'Lima', 'Hierbabuena', 'Zumo de piña', 'Soda']
        }
      ]
    },
    sin: {
      name: 'Mocktails',
      title: 'Sin alcohol',
      other: { href: '../con-alcohol/', label: 'Carta con alcohol', small: 'Ver también' },
      note: '0,0 % alcohol · Alcohol free',
      drinks: [
        {
          name: 'Virgin Mojito', tag: 'El clásico', glass: 'highball',
          liquid: ['#e6f4d6', '#8cc56f'], tint: '#8cc56f',
          garnish: ['mint', 'lime', 'straw'], ice: 'cubes', bubbles: true,
          desc: 'Toda la frescura del mojito, sin alcohol.',
          en: 'Lime, mint & soda — all fresh, no rum',
          ings: ['Lima', 'Hierbabuena', 'Azúcar', 'Soda']
        },
        {
          name: 'Virgin Colada', tag: 'Tropical', glass: 'hurricane',
          liquid: ['#fff6d6', '#f3cd5c'], tint: '#f3cd5c',
          garnish: ['pineapple', 'straw'], ice: 'frozen',
          desc: 'Piña y coco, cremosa y granizada.',
          en: 'Pineapple & coconut, blended smooth',
          ings: ['Zumo de piña', 'Crema de coco', 'Hielo picado']
        },
        {
          name: 'Piña Fizz', tag: 'Burbujas', glass: 'tumbler',
          liquid: ['#fff0b3', '#f2bf3b'], tint: '#f2bf3b',
          garnish: ['pineapple', 'lime'], ice: 'cubes', bubbles: true,
          desc: 'Zumo de piña con lima, y soda para darle burbuja.',
          en: 'Pineapple & lime topped with soda',
          ings: ['Zumo de piña', 'Lima', 'Sirope', 'Soda']
        },
        {
          name: 'Limonada de Coco', tag: 'Frozen', glass: 'coupe',
          liquid: ['#ffffff', '#e3efcf'], tint: '#e3efcf',
          garnish: ['limeRim'], ice: 'frozen',
          desc: 'Lima y crema de coco, granizada y muy fresca.',
          en: 'Frozen coconut limeade',
          ings: ['Lima', 'Crema de coco', 'Sirope', 'Hielo picado']
        }
      ]
    }
  };

  /* ---------- Glass illustrations (viewBox 0 0 112 150) ---------- */
  var GLASS = {
    highball: { path: 'M33 34 L79 34 L76 139 Q75.5 144 71 144 L41 144 Q36.5 144 36 139 Z', level: 52, rim: [33, 79, 34] },
    tumbler: { path: 'M28 66 L84 66 L81 138 Q80.5 144 75 144 L37 144 Q31.5 144 31 138 Z', level: 80, rim: [28, 84, 66] },
    hurricane: {
      path: 'M34 26 C33 52 44 64 43 84 C42 100 36 106 38 118 C40 128 49 131 52 132 L52 138 L42 141 Q40 144 44 144 L68 144 Q72 144 70 141 L60 138 L60 132 C63 131 72 128 74 118 C76 106 70 100 69 84 C68 64 79 52 78 26 Z',
      level: 40, rim: [34, 78, 26]
    },
    coupe: {
      path: 'M20 56 L92 56 C91 80 76 92 59 93 L59 134 L72 139 Q75 144 70 144 L42 144 Q37 144 40 139 L53 134 L53 93 C36 92 21 80 20 56 Z',
      level: 61, rim: [20, 92, 56], bowlBottom: 93
    }
  };

  function el(s) { return s; }

  function glassSVG(d, i) {
    var g = GLASS[d.glass];
    var id = 'g' + i;
    var bottom = d.glass === 'coupe' ? g.bowlBottom : 144;
    var s = '';
    s += '<svg viewBox="0 0 112 150" role="img" aria-label="' + d.name + '">';
    s += '<defs>';
    s += '<clipPath id="' + id + 'c"><path d="' + g.path + '"/></clipPath>';
    s += '<linearGradient id="' + id + 'l" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + d.liquid[0] + '"/><stop offset="1" stop-color="' + d.liquid[1] + '"/></linearGradient>';
    s += '<linearGradient id="' + id + 's" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".25" stop-color="#fff" stop-opacity=".35"/>' +
      '<stop offset=".4" stop-color="#fff" stop-opacity="0"/></linearGradient>';
    s += '</defs>';

    // Straw (behind liquid, inside glass)
    if (d.garnish.indexOf('straw') > -1) {
      var sx = g.rim[1] - 14;
      s += '<g><path d="M' + (sx - 10) + ' ' + (bottom - 12) + ' L' + (sx + 10) + ' ' + (g.rim[2] - 26) + '" stroke="#b5160f" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M' + (sx - 10) + ' ' + (bottom - 12) + ' L' + (sx + 10) + ' ' + (g.rim[2] - 26) + '" stroke="#e7e1d6" stroke-width="5" stroke-dasharray="4 5" stroke-linecap="butt"/></g>';
    }

    // Liquid
    s += '<g clip-path="url(#' + id + 'c)">';
    s += '<rect x="0" y="' + g.level + '" width="112" height="' + (150 - g.level) + '" fill="url(#' + id + 'l)" opacity=".92"/>';
    if (d.ice === 'cubes') {
      var top = g.level;
      s += '<rect x="' + (g.rim[0] + 6) + '" y="' + (top + 6) + '" width="20" height="18" rx="4" fill="#fff" opacity=".38" transform="rotate(-10 ' + (g.rim[0] + 16) + ' ' + (top + 15) + ')"/>';
      s += '<rect x="' + (g.rim[0] + 22) + '" y="' + (top + 22) + '" width="19" height="17" rx="4" fill="#fff" opacity=".3" transform="rotate(12 ' + (g.rim[0] + 31) + ' ' + (top + 30) + ')"/>';
      s += '<rect x="' + (g.rim[0] + 8) + '" y="' + (top + 40) + '" width="18" height="16" rx="4" fill="#fff" opacity=".25" transform="rotate(6 ' + (g.rim[0] + 17) + ' ' + (top + 48) + ')"/>';
    }
    if (d.ice === 'frozen') {
      for (var k = 0; k < 26; k++) {
        var fx = 22 + ((k * 37) % 68), fy = g.level + 3 + ((k * 53) % Math.max(10, bottom - g.level - 6));
        s += '<circle cx="' + fx + '" cy="' + fy + '" r="' + (1.2 + (k % 3) * 0.6) + '" fill="#fff" opacity=".55"/>';
      }
      // foam top
      s += '<path d="M10 ' + (g.level + 2) + ' Q22 ' + (g.level - 6) + ' 34 ' + (g.level + 1) + ' T58 ' + (g.level) + ' T82 ' + (g.level + 1) + ' T104 ' + g.level + ' V' + (g.level + 6) + ' H10 Z" fill="#fff" opacity=".7"/>';
    }
    if (d.bubbles) {
      for (var b = 0; b < 7; b++) {
        var bx = g.rim[0] + 10 + ((b * 23) % (g.rim[1] - g.rim[0] - 16));
        var by = bottom - 10 - b * 9;
        s += '<circle class="bub" cx="' + bx + '" cy="' + by + '" r="' + (1.4 + (b % 2)) + '" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".8">' +
          '<animate attributeName="cy" from="' + by + '" to="' + (g.level + 4) + '" dur="' + (2.4 + b * 0.35) + 's" repeatCount="indefinite"/>' +
          '<animate attributeName="opacity" values="0;1;1;0" dur="' + (2.4 + b * 0.35) + 's" repeatCount="indefinite"/></circle>';
      }
    }
    // Mint leaves inside
    if (d.garnish.indexOf('mint') > -1) {
      s += leaf(g.rim[0] + 18, g.level + 30, -30, '#3f8a3a') + leaf(g.rim[0] + 32, g.level + 52, 40, '#4e9d45');
    }
    s += '</g>';

    // Glass outline + sheen
    s += '<path d="' + g.path + '" fill="rgba(255,255,255,.05)" stroke="rgba(231,225,214,.75)" stroke-width="1.6" stroke-linejoin="round"/>';
    s += '<path d="' + g.path + '" fill="url(#' + id + 's)" opacity=".8"/>';

    // Garnish on top
    if (d.garnish.indexOf('mint') > -1) {
      var mx = g.rim[0] + 14, my = g.rim[2];
      s += leaf(mx, my - 4, -40, '#5bb04f') + leaf(mx + 9, my - 8, 10, '#4a9a42') + leaf(mx + 18, my - 3, 55, '#66bd58');
    }
    if (d.garnish.indexOf('pineapple') > -1) {
      var px = g.rim[0] + 2, py = g.rim[2];
      s += '<g transform="translate(' + px + ' ' + py + ') rotate(-18)">' +
        '<path d="M-2 -18 L4 -34 L8 -18 Z M4 -18 L12 -36 L14 -18 Z M10 -18 L20 -32 L18 -18 Z" fill="#4c9a3f"/>' +
        '<path d="M-8 -18 L26 -18 L20 4 L-2 4 Z" fill="#f2c230" stroke="#c9900f" stroke-width="1"/>' +
        '<path d="M-4 -12 L22 -12 M-2 -6 L21 -6 M0 0 L20 0" stroke="#c9900f" stroke-width=".8" opacity=".7"/>' +
        '<path d="M-8 -18 L26 -18 L25 -15 L-7 -15 Z" fill="#fff4c2"/></g>';
    }
    if (d.garnish.indexOf('lime') > -1) {
      s += lime(g.rim[1] - 2, g.rim[2] + 2, 13);
    }
    if (d.garnish.indexOf('limeRim') > -1) {
      s += lime(g.rim[1] - 4, g.rim[2] - 2, 14);
    }
    s += '</svg>';
    return s;
  }

  function leaf(x, y, rot, color) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')">' +
      '<path d="M0 0 C6 -6 6 -16 0 -22 C-6 -16 -6 -6 0 0 Z" fill="' + color + '"/>' +
      '<path d="M0 -2 L0 -19" stroke="#2a6a28" stroke-width=".7"/></g>';
  }

  function lime(x, y, r) {
    var s = '<g transform="translate(' + x + ' ' + y + ')">';
    s += '<circle r="' + r + '" fill="#6fae2f"/><circle r="' + (r - 2) + '" fill="#e9f5b8"/><circle r="' + (r - 3.2) + '" fill="#b9dc5b"/>';
    for (var a = 0; a < 8; a++) {
      var ang = (a / 8) * Math.PI * 2;
      s += '<line x1="0" y1="0" x2="' + (Math.cos(ang) * (r - 3)).toFixed(1) + '" y2="' + (Math.sin(ang) * (r - 3)).toFixed(1) + '" stroke="#e9f5b8" stroke-width="1.1"/>';
    }
    s += '<circle r="1.6" fill="#e9f5b8"/></g>';
    return s;
  }

  /* ---------- Render ---------- */
  var key = document.body.getAttribute('data-carta');
  var c = CARTAS[key];
  if (!c) return;

  var html = '';
  html += '<div class="carta-head"><div class="carta-name">' + c.name + '</div>' +
    '<h2 class="display carta-title">' + c.title + '</h2>' +
    '<div class="price-pill">Todos <b>12 €</b></div></div>';
  html += '<section class="drinks">';
  c.drinks.forEach(function (d, i) {
    html += '<article class="drink" style="--tint:' + d.tint + ';animation-delay:' + (0.08 + i * 0.09) + 's">';
    html += glassSVG(d, key + i);
    html += '<div class="drink-body"><span class="drink-tag">' + d.tag + '</span>' +
      '<h3 class="display">' + d.name + '</h3>' +
      '<p class="en">' + d.desc + '<em>' + d.en + '</em></p><ul class="ings">';
    d.ings.forEach(function (ing) {
      var spirit = ing.slice(-1) === '*';
      html += '<li' + (spirit ? ' class="spirit"' : '') + '>' + (spirit ? ing.slice(0, -1) : ing) + '</li>';
    });
    html += '</ul></div></article>';
  });
  html += '</section>';
  var otherHref = c.other.href + (location.protocol === 'file:' ? 'index.html' : '');
  html += '<a class="switch" href="' + otherHref + '"><div><small>' + c.other.small + '</small><span class="display">' + c.other.label + '</span></div><div class="arrow">→</div></a>';
  html += '<footer><p class="lineup">Saint Levant [DJ Set] + NEMZ</p>' +
    '<p>' + c.note + '</p>' +
    '<p>Pregunta en barra por alérgenos · Ask the bar about allergens</p>' +
    '<img class="foot-logo" src="../../brand/quartier-barcelona-white.svg" alt="Quartier Barcelona" width="96" height="23"></footer>';

  document.getElementById('carta').innerHTML = html;

  /* ---------- Offline: cache everything after first visit ---------- */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/carta/sw.js', { scope: '/carta/' }).catch(function () {});
    });
  }
})();
