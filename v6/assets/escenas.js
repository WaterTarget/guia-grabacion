/* =====================================================================
   LIB3D - Biblioteca de piezas de ilustracion isometrica (SVG puro)
   Guia de grabacion de fotos y video para tecnicos de campo.

   Convenciones
   - Isometrico verdadero 30 grados:
       eje x -> (cos30, sin30) = ( 0.866, 0.5 )   (hacia abajo-derecha)
       eje y -> (-cos30, sin30) = (-0.866, 0.5 )  (hacia abajo-izquierda)
       eje z -> arriba (0,-1)
   - Luz desde arriba-izquierda: cara superior clara, cara izquierda
     (plano y = const) media, cara derecha (plano x = const) oscura.
   - Cada pieza es una funcion que recibe {x, y, escala, ...} y devuelve
     un string "<g>...</g>". (x, y) es el punto de pantalla donde queda
     el ORIGEN de la pieza (normalmente el punto del piso bajo la esquina
     trasera, o los pies en las personas). Todos los ids de gradientes
     llevan un prefijo unico por pieza, asi que se pueden repetir piezas.
   ===================================================================== */
(function (global) {
  'use strict';

  var C = 0.8660254037844386, S = 0.5;          // cos30 y sin30
  var RX = 1.2247449, RY = 0.7071068;           // elipse isometrica de un circulo horizontal: rx=r*RX, ry=r*RY
  var _contador = 0;                            // contador global para ids unicos

  function f(v) { return Math.round(v * 100) / 100; }

  /* ---------- color ---------- */
  function aRgb(h) {
    h = String(h).replace('#', '');
    if (h.length === 3) h = h.split('').map(function (x) { return x + x; }).join('');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function aHex(r) {
    return '#' + r.map(function (v) {
      v = Math.max(0, Math.min(255, Math.round(v)));
      return (v < 16 ? '0' : '') + v.toString(16);
    }).join('');
  }
  function mezcla(a, b, t) {
    var A = aRgb(a), B = aRgb(b);
    return aHex(A.map(function (v, i) { return v + (B[i] - v) * t; }));
  }
  function aclara(c, t) { return mezcla(c, '#ffffff', t); }
  function oscurece(c, t) { return mezcla(c, '#000000', t); }

  /* ---------- constructores de elementos SVG (devuelven strings) ---------- */
  function kebab(k) { return k.replace(/[A-Z]/g, function (m) { return '-' + m.toLowerCase(); }); }
  function attrs(a) {
    var s = '';
    if (!a) return s;
    for (var k in a) {
      var v = a[k];
      if (v === undefined || v === null || v === false) continue;
      s += ' ' + kebab(k) + '="' + v + '"';
    }
    return s;
  }
  function el(t, a, inner) {
    return inner === undefined ? '<' + t + attrs(a) + '/>' : '<' + t + attrs(a) + '>' + inner + '</' + t + '>';
  }
  function mg(a, b) { return Object.assign({}, a, b); }
  function R(x, y, w, h, fill, a) { return el('rect', mg({ x: f(x), y: f(y), width: f(w), height: f(h), fill: fill }, a)); }
  function Ci(cx, cy, r, fill, a) { return el('circle', mg({ cx: f(cx), cy: f(cy), r: f(r), fill: fill }, a)); }
  function El(cx, cy, rx, ry, fill, a) { return el('ellipse', mg({ cx: f(cx), cy: f(cy), rx: f(rx), ry: f(ry), fill: fill }, a)); }
  function Pa(d, fill, a) { return el('path', mg({ d: d, fill: fill }, a)); }
  function Po(pts, fill, a) {
    return el('polygon', mg({ points: pts.map(function (p) { return f(p[0]) + ',' + f(p[1]); }).join(' '), fill: fill }, a));
  }
  function Li(x1, y1, x2, y2, stroke, w, a) {
    return el('line', mg({ x1: f(x1), y1: f(y1), x2: f(x2), y2: f(y2), stroke: stroke, strokeWidth: w, strokeLinecap: 'round' }, a));
  }
  function G(inner, a) { return el('g', a, inner); }
  /* polilinea con puntas redondas (para extremidades, cables) */
  function Pl(pts, stroke, w, a) {
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]); }).join(' ');
    return el('path', mg({ d: d, fill: 'none', stroke: stroke, strokeWidth: w, strokeLinecap: 'round', strokeLinejoin: 'round' }, a));
  }
  /* pseudo-aleatorio determinista (mulberry32) para piezas "naturales" */
  function azar(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* =====================================================================
     Clase Pz: "lienzo" de una pieza. Acumula defs y elementos en
     coordenadas locales (x,y,z del mundo isometrico) y al final se
     envuelve en <g transform="translate(x y) scale(s)">.
     ===================================================================== */
  function Pz(o) {
    o = o || {};
    this.x = o.x || 0; this.y = o.y || 0;
    this.s = o.escala || 1;
    this.espejo = !!o.espejo;
    this.opacidad = o.opacidad;
    this.id = 'l3d' + (++_contador);
    this.k = 0;
    this.defs = [];
    this.out = [];
  }
  var PP = Pz.prototype;

  /* proyeccion isometrica (x,y,z) -> [px,py] local */
  PP.P = function (x, y, z) { return [f((x - y) * C), f((x + y) * S - (z || 0))]; };
  PP.nid = function () { return this.id + '_' + (++this.k); };
  PP.add = function (s) { this.out.push(s); return this; };

  /* degradados / filtros: devuelven "url(#id)" */
  PP.lg = function (stops, x1, y1, x2, y2, user) {
    var id = this.nid();
    var st = stops.map(function (s) {
      return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] !== undefined ? ' stop-opacity="' + s[2] + '"' : '') + '/>';
    }).join('');
    this.defs.push('<linearGradient id="' + id + '" x1="' + f(x1 === undefined ? 0 : x1) + '" y1="' + f(y1 === undefined ? 0 : y1) +
      '" x2="' + f(x2 === undefined ? 0 : x2) + '" y2="' + f(y2 === undefined ? 1 : y2) + '"' + (user ? ' gradientUnits="userSpaceOnUse"' : '') + '>' + st + '</linearGradient>');
    return 'url(#' + id + ')';
  };
  PP.rg = function (stops, cx, cy, r, user, fx, fy) {
    var id = this.nid();
    var st = stops.map(function (s) {
      return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] !== undefined ? ' stop-opacity="' + s[2] + '"' : '') + '/>';
    }).join('');
    this.defs.push('<radialGradient id="' + id + '" cx="' + (cx === undefined ? 0.5 : cx) + '" cy="' + (cy === undefined ? 0.5 : cy) + '" r="' + (r === undefined ? 0.5 : r) + '"' +
      (fx !== undefined ? ' fx="' + fx + '" fy="' + fy + '"' : '') + (user ? ' gradientUnits="userSpaceOnUse"' : '') + '>' + st + '</radialGradient>');
    return 'url(#' + id + ')';
  };
  PP.blur = function (sd) {
    var id = this.nid();
    this.defs.push('<filter id="' + id + '" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="' + sd + '"/></filter>');
    return 'url(#' + id + ')';
  };
  PP.clip = function (shape) {
    var id = this.nid();
    this.defs.push('<clipPath id="' + id + '">' + shape + '</clipPath>');
    return 'url(#' + id + ')';
  };

  /* ---------- plano: dibuja contenido 2D (u,v) pegado a una cara ----------
     eje 'y' : plano y = val  (cara izquierda; u a lo largo de x, v hacia arriba)
     eje 'x' : plano x = val  (cara derecha;   u a lo largo de y, v hacia arriba)
     eje 'z' : plano z = val  (horizontal;     u a lo largo de x, v a lo largo de y)  */
  PP.planoS = function (eje, val, inner, extra) {
    var m, o;
    if (eje === 'y') { o = this.P(0, val, 0); m = [C, S, 0, -1, o[0], o[1]]; }
    else if (eje === 'x') { o = this.P(val, 0, 0); m = [-C, S, 0, -1, o[0], o[1]]; }
    else { o = this.P(0, 0, val); m = [C, S, -C, S, o[0], o[1]]; }
    return '<g transform="matrix(' + m.map(f).join(' ') + ')"' + (extra || '') + '>' + inner + '</g>';
  };
  PP.plano = function (eje, val, inner, extra) { this.out.push(this.planoS(eje, val, inner, extra)); return this; };

  /* circulo en un plano isometrico (devuelve string). eje = normal del plano */
  PP.disco = function (eje, x, y, z, r, fill, a) {
    var p = this.P(x, y, z), m;
    if (eje === 'x') m = [-C, S, 0, -1];      // plano y-z
    else if (eje === 'y') m = [C, S, 0, -1];  // plano x-z
    else m = [C, S, -C, S];                   // plano x-y
    return el('circle', mg({ r: f(r), fill: fill, transform: 'matrix(' + m.concat([p[0], p[1]]).map(f).join(' ') + ')' }, a));
  };

  /* ---------- caja isometrica ----------
     ocupa [x,x+w] x [y,y+d] x [z,z+h]. Caras visibles: arriba, y=y+d (izq), x=x+w (der).
     o: {c: color base, top, left, right: colores, borde:false para quitar brillos} */
  PP.box = function (x, y, z, w, d, h, o) {
    o = o || {};
    var c = o.c || '#C9D3E0';
    var ct = o.top || aclara(c, 0.28), cl = o.left || c, cr = o.right || oscurece(c, 0.22);
    var P = this.P.bind(this);
    var top = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
    var izq = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)];
    var der = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)];
    var gt = this.lg([[0, aclara(ct, 0.14)], [1, oscurece(ct, 0.03)]], 0, 0, 1, 1);
    var gl = this.lg([[0, aclara(cl, 0.10)], [1, oscurece(cl, 0.10)]], 0, 0, 0.6, 1);
    var gr = this.lg([[0, cr], [1, oscurece(cr, 0.16)]], 0, 0, 0.4, 1);
    var op = o.opacidad;
    var sw = o.borde === false ? 0 : 0.8;
    var base = { strokeLinejoin: 'round', strokeWidth: sw, opacity: op };
    this.out.push(
      Po(izq, gl, mg(base, { stroke: aclara(cl, 0.35), strokeOpacity: 0.55 })) +
      Po(der, gr, mg(base, { stroke: aclara(cr, 0.2), strokeOpacity: 0.45 })) +
      Po(top, gt, mg(base, { stroke: aclara(ct, 0.45), strokeOpacity: 0.7 })));
    if (o.borde !== false) {
      this.out.push(
        Li(top[3][0], top[3][1], top[2][0], top[2][1], '#fff', 1.1, { strokeOpacity: 0.55 }) +
        Li(top[2][0], top[2][1], top[1][0], top[1][1], '#fff', 1.1, { strokeOpacity: 0.3 }) +
        Li(izq[1][0], izq[1][1], izq[2][0], izq[2][1], '#fff', 1, { strokeOpacity: 0.28 }));
    }
    return this;
  };

  /* ---------- prisma con base poligonal arbitraria (cajas giradas) ----------
     pts: [[x,y],...] en sentido antihorario visto desde arriba (cualquier sentido vale, se corrige). */
  PP.prisma = function (pts, z, h, c, o) {
    o = o || {};
    var P = this.P.bind(this);
    // sentido: area con signo
    var a = 0;
    for (var i = 0; i < pts.length; i++) { var p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }
    if (a < 0) pts = pts.slice().reverse();
    var caras = [];
    for (var j = 0; j < pts.length; j++) {
      var A = pts[j], B = pts[(j + 1) % pts.length];
      var ex = B[0] - A[0], ey = B[1] - A[1], L = Math.hypot(ex, ey) || 1;
      var nx = ey / L, ny = -ex / L;                    // normal saliente (antihorario en x-y)
      if (nx + ny <= 0.001) continue;                   // cara no visible desde (+,+)
      var br = 0.5 + 0.5 * (-nx * 0.6 + ny * 0.15);
      var col = br >= 0.58 ? aclara(c, (br - 0.58) * 0.8) : oscurece(c, (0.58 - br) * 0.9);
      caras.push({ prof: (A[0] + A[1] + B[0] + B[1]), col: col, pts: [P(A[0], A[1], z), P(B[0], B[1], z), P(B[0], B[1], z + h), P(A[0], A[1], z + h)] });
    }
    caras.sort(function (u, v) { return u.prof - v.prof; });
    var self = this;
    caras.forEach(function (cr) {
      var g = self.lg([[0, aclara(cr.col, 0.08)], [1, oscurece(cr.col, 0.1)]], 0, 0, 0.5, 1);
      self.out.push(Po(cr.pts, g, { stroke: aclara(cr.col, 0.3), strokeWidth: 0.7, strokeOpacity: 0.6, strokeLinejoin: 'round' }));
    });
    var topc = o.top || aclara(c, 0.28);
    var gt = this.lg([[0, aclara(topc, 0.12)], [1, oscurece(topc, 0.04)]], 0, 0, 1, 1);
    this.out.push(Po(pts.map(function (p) { return P(p[0], p[1], z + h); }), gt, { stroke: aclara(topc, 0.45), strokeWidth: 0.8, strokeLinejoin: 'round', strokeOpacity: 0.7 }));
    return this;
  };
  PP.cajaGirada = function (cx, cy, z, w, d, h, ang, c, o) {
    var a = ang * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    var base = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(function (p) {
      return [cx + p[0] * ca - p[1] * sa, cy + p[0] * sa + p[1] * ca];
    });
    return this.prisma(base, z, h, c, o);
  };

  /* ---------- tubo / cilindro isometrico ----------
     eje 'x' | 'y' | 'z', desde (x,y,z) una longitud len, radio r.
     o: {tapa: color tapa visible, sinTapaIni, sinTapaFin, stops, brillo} */
  PP.tube = function (eje, x, y, z, len, r, c, o) {
    o = o || {};
    var P = this.P.bind(this);
    var x1 = eje === 'x' ? x + len : x, y1 = eje === 'y' ? y + len : y, z1 = eje === 'z' ? z + len : z;
    var a = P(x, y, z), b = P(x1, y1, z1);
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    dx /= L; dy /= L;
    var nx = -dy, ny = dx;
    if (nx * -0.5 + ny * -0.8 < 0) { nx = -nx; ny = -ny; }   // normal apuntando a la luz
    var w = r * RX;
    var stops = o.stops || [[0, aclara(c, 0.22)], [0.2, aclara(c, 0.62)], [0.45, c], [1, oscurece(c, 0.4)]];
    var g = this.lg(stops, a[0] + nx * w, a[1] + ny * w, a[0] - nx * w, a[1] - ny * w, true);
    var m;
    if (eje === 'x') m = [-C, S, 0, -1]; else if (eje === 'y') m = [C, S, 0, -1]; else m = [C, S, -C, S];
    function disco(p, fill, extra) {
      return el('circle', mg({ r: f(r), fill: fill, transform: 'matrix(' + m.concat([p[0], p[1]]).map(f).join(' ') + ')' }, extra));
    }
    var tapa = o.tapa || (eje === 'z' ? aclara(c, 0.35) : eje === 'y' ? aclara(c, 0.05) : oscurece(c, 0.12));
    var s = '';
    if (!o.sinTapaIni) s += disco(a, g);
    s += Po([[a[0] + nx * w, a[1] + ny * w], [b[0] + nx * w, b[1] + ny * w], [b[0] - nx * w, b[1] - ny * w], [a[0] - nx * w, a[1] - ny * w]], g);
    if (!o.sinTapaFin) {
      s += disco(b, g);
      var gt = this.rg([[0, aclara(tapa, 0.25)], [1, tapa]], 0.35, 0.3, 0.8);
      s += disco(b, gt, { stroke: aclara(c, 0.5), strokeWidth: 0.6 / Math.max(0.4, r / 8), strokeOpacity: 0.6 });
      if (o.anillo) s += disco(b, 'none', { transform: 'matrix(' + m.map(function (v) { return f(v * 0.62); }).concat([b[0], b[1]]).join(' ') + ')', stroke: oscurece(c, 0.25), strokeWidth: 1, strokeOpacity: 0.5 });
    }
    this.out.push(s);
    return this;
  };

  /* ---------- sombras de contacto ---------- */
  /* huella rectangular difuminada en el piso (z = zp) */
  PP.sombraCaja = function (x, y, w, d, o) {
    o = o || {};
    var pad = o.pad === undefined ? 5 : o.pad, ox = o.dx === undefined ? 6 : o.dx, oy = o.dy === undefined ? 3 : o.dy, zp = o.z || 0;
    var P = this.P.bind(this);
    var pts = [P(x - pad + ox, y - pad + oy, zp), P(x + w + pad + ox, y - pad + oy, zp), P(x + w + pad + ox, y + d + pad + oy, zp), P(x - pad + ox, y + d + pad + oy, zp)];
    this.out.push(Po(pts, o.color || '#0F2A47', { opacity: o.op === undefined ? 0.26 : o.op, filter: this.blur(o.blur || 6) }));
    return this;
  };
  /* sombra elipse (circulo en el piso) */
  PP.sombraElipse = function (cx, cy, r, o) {
    o = o || {};
    var p = this.P(cx + (o.dx || 3), cy + (o.dy || 2), o.z || 0);
    var g = this.rg([[0, '#0F2A47', o.op === undefined ? 0.34 : o.op], [0.65, '#0F2A47', (o.op === undefined ? 0.34 : o.op) * 0.45], [1, '#0F2A47', 0]], 0.5, 0.5, 0.5);
    this.out.push(El(p[0], p[1], r * RX * 1.12, r * RY * 1.12, g));
    return this;
  };

  /* ---------- salida ---------- */
  PP.render = function (extra) {
    var sc = this.espejo ? '-' + this.s + ' ' + this.s : this.s;
    return '<g transform="translate(' + f(this.x) + ' ' + f(this.y) + ') scale(' + sc + ')"' + (this.opacidad !== undefined ? ' opacity="' + this.opacidad + '"' : '') + (extra || '') + '>' +
      (this.defs.length ? '<defs>' + this.defs.join('') + '</defs>' : '') + this.out.join('') + '</g>';
  };

  /* contenedor global: se completa en los demas archivos */
  var LIB3D = global.LIB3D = global.LIB3D || {};
  LIB3D._n = { C: C, S: S, RX: RX, RY: RY, f: f, mezcla: mezcla, aclara: aclara, oscurece: oscurece, el: el, R: R, Ci: Ci, El: El, Pa: Pa, Po: Po, Li: Li, G: G, Pl: Pl, mg: mg, azar: azar, Pz: Pz };
  /* proyeccion publica: pantalla de un punto (wx,wy,wz) de una pieza colocada en {x,y,escala} */
  LIB3D.punto = function (base, wx, wy, wz) {
    var s = (base && base.escala) || 1;
    return [f((base.x || 0) + (wx - wy) * C * s), f((base.y || 0) + ((wx + wy) * S - (wz || 0)) * s)];
  };
  LIB3D.iso = function (x, y, z) { return [f((x - y) * C), f((x + y) * S - (z || 0))]; };
  LIB3D.paleta = {
    marino: '#1F3A5F', teal: '#14B8A6', fondo: '#EDF2F7', ok: '#1FA34C', error: '#E03E3E', luz: '#FFC94D',
    tanqueA: '#2F6FD1', tanqueB: '#1E4FA8', acero: '#C9D1DB', blanco: '#FFFFFF'
  };


  /* =====================================================================
     PERSONAS - tecnico() y cliente()
     Ilustracion plana con degradados suaves, vista 3/4 mirando a la
     derecha-abajo (hacia el sujeto en la escena isometrica).
     Origen (x,y) = punto de los pies; altura aprox. 205 px * escala.
     opciones: {x, y, escala, pose, espejo, celular}
       tecnico.pose: 'grabando' | 'caminando' | 'parado' | 'senalando'
       cliente.pose: 'hablando' | 'parada' | 'senalando'
     ===================================================================== */

  /* extremidad con borde redondeado: color base + brillo + sombra lateral */
  function miembro(pts, w, col) {
    var luz = pts.map(function (q) { return [q[0] - w * 0.2, q[1]]; });
    var som = pts.map(function (q) { return [q[0] + w * 0.28, q[1]]; });
    return Pl(pts, col, w) + Pl(som, oscurece(col, 0.22), w * 0.34, { opacity: 0.55 }) + Pl(luz, aclara(col, 0.3), w * 0.26, { opacity: 0.45 });
  }
  function manoSVG(x, y, r, piel, osc, abierta) {
    var s = Ci(x, y, r, piel) + Ci(x + r * 0.25, y + r * 0.35, r * 0.7, osc, { opacity: 0.25 });
    if (abierta) { // dedos extendidos
      for (var i = 0; i < 4; i++) s += el('ellipse', { cx: f(x + r * 0.9 + i * 0.6), cy: f(y - r * 0.9 + i * r * 0.55), rx: f(r * 0.85), ry: f(r * 0.3), fill: piel, transform: 'rotate(' + (-25 + i * 8) + ' ' + f(x + r) + ' ' + f(y) + ')' });
    }
    return s;
  }
  function zapatoSVG(p, x, rot, col) {
    var g = p.lg([[0, aclara(col, 0.25)], [1, oscurece(col, 0.15)]], 0, 0, 0, 1);
    return '<g transform="translate(' + x + ' 0) rotate(' + (rot || 0) + ' 0 -14)">' +
      Pa('M-10 -15 L2 -16 Q14 -14 20 -7 Q22 -4 20 0 L-10 0 Z', g) +
      R(-10, -3.6, 31, 3.6, '#F4F7FB', { rx: 1.8 }) + Pa('M-3 -15 Q4 -12 8 -10', 'none', { stroke: '#fff', strokeWidth: 1.2, opacity: 0.45, strokeLinecap: 'round' }) +
      '</g>';
  }

  function persona(o, E) {
    var p = new Pz(o);
    var pose = o.pose || E.poseDef;
    var tieneCel = o.celular !== undefined ? o.celular : (pose === 'grabando' || pose === 'caminando');
    var caminando = pose === 'caminando';
    var bob = caminando ? -2 : 0;
    var S_ = [];

    // ---- sombra en el piso ----
    S_.push(El(6, 2, 36, 9.5, p.rg([[0, '#0F2A47', 0.4], [0.7, '#0F2A47', 0.16], [1, '#0F2A47', 0]]), {}));

    // ---- piernas ----
    var farL, nearL, farR = 0, nearR = 0, farX, nearX;
    if (caminando) {
      farL = [[9, -84], [2, -52], [-14, -22]]; nearL = [[-3, -84], [12, -54], [24, -15]];
      farX = -14; nearX = 24; farR = -26; nearR = 4;
    } else {
      farL = [[10, -84], [12, -50], [13, -14]]; nearL = [[-3, -84], [-3, -50], [-2, -14]];
      farX = 13; nearX = -2;
    }
    var pant = E.pantalon, pantOsc = oscurece(E.pantalon, 0.2);
    var cuerpo = [];
    cuerpo.push('<g transform="translate(0 ' + bob + ')">'); // el cuerpo sube y baja al caminar
    var pies = '';
    pies += (caminando ? zapatoSVG(p, farX, farR, E.zapato) : zapatoSVG(p, farX, 0, E.zapato));
    S_.push(pies.replace('</g>', '</g>'));
    S_.push(miembro(farL, 19, pantOsc));
    if (caminando) { S_.push(zapatoSVG(p, nearX, nearR, E.zapato)); } else { S_.push(zapatoSVG(p, nearX, 0, E.zapato)); }
    S_.push(miembro(nearL, 19, pant));
    // dobladillo claro del pantalon (da forma)
    S_.push(Pl([[nearL[2][0] - 8, nearL[2][1] + 3], [nearL[2][0] + 8, nearL[2][1] + 3]], oscurece(pant, 0.3), 3, { opacity: 0.5 }));

    // ---- brazos y mano (posiciones por pose) ----
    var A = {
      grabando: { n: [[-4, -146], [4, -113], [29, -116]], f: [[13, -148], [21, -116], [45, -124]], hn: [32, -118], hf: [48, -127] },
      caminando: { n: [[-4, -146], [4, -113], [29, -116]], f: [[13, -148], [21, -116], [45, -124]], hn: [32, -118], hf: [48, -127] },
      parado: { n: [[-4, -146], [-7, -118], [-4, -94]], f: [[13, -148], [20, -120], [22, -96]], hn: [-4, -92], hf: [22, -94] },
      parada: { n: [[-4, -146], [-7, -118], [-4, -94]], f: [[13, -148], [20, -120], [22, -96]], hn: [-4, -92], hf: [22, -94] },
      senalando: { n: [[-4, -146], [14, -136], [40, -143]], f: [[13, -148], [21, -120], [22, -98]], hn: [44, -144], hf: [22, -96] },
      hablando: { n: [[-4, -146], [9, -118], [33, -134]], f: [[13, -148], [26, -120], [17, -100]], hn: [37, -136], hf: [16, -97] }
    }[pose] || null;
    if (!A) A = { n: [[-4, -146], [-7, -118], [-4, -94]], f: [[13, -148], [20, -120], [22, -96]], hn: [-4, -92], hf: [22, -94] };

    var cam = E.camisa, camOsc = oscurece(E.camisa, 0.2), acc = E.acento, piel = E.piel, pielOsc = E.pielOsc;
    // brazo lejano (detras del torso)
    S_.push(miembro(A.f, 15, camOsc));
    S_.push(Pl([A.f[2], [A.f[2][0] - (A.f[2][0] - A.f[1][0]) * 0.18, A.f[2][1] - (A.f[2][1] - A.f[1][1]) * 0.18]], acc, 15.4, { opacity: 0.95 }));

    // ---- torso ----
    var gT = p.lg([[0, aclara(cam, 0.12)], [0.55, cam], [1, oscurece(cam, 0.22)]], 0, 0, 1, 0);
    S_.push(Pa('M-19 -146 Q-21 -153 -12 -156 L15 -156 Q25 -154 25 -145 L22 -90 Q21 -82 13 -82 L-13 -82 Q-21 -82 -21 -90 Z', gT));
    // cintura / cinturon
    S_.push(Pa('M-21 -92 L22 -92 L21.5 -86 Q21 -82 13 -82 L-13 -82 Q-21 -82 -21.5 -86 Z', oscurece(cam, 0.4)));
    S_.push(R(-21, -93.5, 43, 3.2, acc, { opacity: 0.95 }));
    if (E.delantal) {
      // delantal con peto y tirantes
      S_.push(Pa('M-12 -142 L12 -142 L16 -82 Q10 -78 0 -78 Q-10 -78 -16 -82 Z', E.delantal, { opacity: 0.96, stroke: oscurece(E.delantal, 0.12), strokeWidth: 0.8 }));
      S_.push(R(-8, -126, 16, 11, oscurece(E.delantal, 0.06), { rx: 2 }));
      S_.push(Pl([[-10, -142], [-5, -154]], acc, 2.4) + Pl([[10, -142], [8, -154]], acc, 2.4));
    } else {
      // bolsillo + insignia (sin texto)
      S_.push(Ci(12, -136, 4.6, acc, { stroke: '#fff', strokeWidth: 1.4 }) + Pa('M10 -136 q2 -3 4 0 q-2 3 -4 0', '#fff', { opacity: 0.9 }));
      // franja reflejante diagonal
      S_.push(Pa('M-21 -108 L22 -116 L22 -111 L-21 -103 Z', aclara(acc, 0.35), { opacity: 0.55 }));
    }
    // cuello y cuello de camisa
    S_.push(Pa('M-4 -163 L12 -163 L12 -153 Q4 -148 -4 -153 Z', pielOsc));
    S_.push(Pa('M-9 -157 Q4 -140 17 -157 L14 -159 Q4 -150 -6 -159 Z', aclara(cam, 0.22), { stroke: acc, strokeWidth: 1.1 }));

    // ---- cabeza ----
    var hx = 6, hy = -178;
    var gC = p.rg([[0, aclara(piel, 0.18)], [1, piel]], 0.4, 0.35, 0.75);
    if (E.mujer) { // cabello largo por detras
      S_.push(Pa('M' + (hx - 21) + ' ' + (hy - 6) + ' C' + (hx - 26) + ' ' + (hy + 20) + ' ' + (hx - 20) + ' ' + (hy + 40) + ' ' + (hx - 6) + ' ' + (hy + 38) + ' L' + (hx + 6) + ' ' + (hy + 18) + ' L' + (hx + 2) + ' ' + (hy - 14) + ' Z', oscurece(E.pelo, 0.12)));
    }
    S_.push(Ci(hx, hy, 19.5, gC));
    S_.push(El(hx - 11, hy + 3, 3.6, 5, pielOsc)); // oreja
    // nariz
    S_.push(Pa('M' + (hx + 17) + ' ' + (hy - 1) + ' Q' + (hx + 24) + ' ' + (hy + 6) + ' ' + (hx + 17) + ' ' + (hy + 8), piel, { stroke: pielOsc, strokeWidth: 0.8 }));
    // mejilla
    S_.push(El(hx + 6, hy + 9, 5, 3.2, '#F08A7A', { opacity: 0.32 }));
    // ojos y cejas
    var ojo = function (cx) { return El(cx, hy + 1, 2.3, 3, '#2A1A12') + Ci(cx + 0.7, hy - 0.3, 0.9, '#fff'); };
    S_.push(ojo(hx + 5) + ojo(hx + 14.5));
    S_.push(Pl([[hx + 2, hy - 6], [hx + 8, hy - 7.2]], E.pelo, 1.8, { opacity: 0.9 }) + Pl([[hx + 11.5, hy - 7.2], [hx + 17, hy - 6]], E.pelo, 1.8, { opacity: 0.9 }));
    // boca
    if (pose === 'hablando') {
      S_.push(Pa('M' + (hx + 6) + ' ' + (hy + 10) + ' Q' + (hx + 11) + ' ' + (hy + 11) + ' ' + (hx + 16) + ' ' + (hy + 10) + ' Q' + (hx + 11) + ' ' + (hy + 18) + ' ' + (hx + 6) + ' ' + (hy + 10) + 'Z', '#8E2F3A') +
        Pa('M' + (hx + 7.5) + ' ' + (hy + 10.4) + ' Q' + (hx + 11) + ' ' + (hy + 11.4) + ' ' + (hx + 14.5) + ' ' + (hy + 10.4) + ' L' + (hx + 14) + ' ' + (hy + 12) + ' Q' + (hx + 11) + ' ' + (hy + 12.6) + ' ' + (hx + 8) + ' ' + (hy + 12) + 'Z', '#fff'));
    } else {
      S_.push(Pa('M' + (hx + 6) + ' ' + (hy + 10) + ' Q' + (hx + 11.5) + ' ' + (hy + 16) + ' ' + (hx + 17) + ' ' + (hy + 10), 'none', { stroke: '#8E2F3A', strokeWidth: 1.7, strokeLinecap: 'round' }));
    }
    // pelo / gorra
    if (E.gorra) {
      // pelo de la nuca
      S_.push(Pa('M' + (hx - 19) + ' ' + (hy - 2) + ' Q' + (hx - 20) + ' ' + (hy + 10) + ' ' + (hx - 13) + ' ' + (hy + 14) + ' L' + (hx - 9) + ' ' + (hy + 6) + ' L' + (hx - 10) + ' ' + (hy - 2) + ' Z', E.pelo));
      var gG = p.lg([[0, aclara(E.gorraC, 0.25)], [1, oscurece(E.gorraC, 0.2)]], 0, 0, 1, 1);
      S_.push(Pa('M' + (hx - 21) + ' ' + (hy - 3) + ' C' + (hx - 23) + ' ' + (hy - 22) + ' ' + (hx - 6) + ' ' + (hy - 31) + ' ' + (hx + 8) + ' ' + (hy - 28) + ' C' + (hx + 18) + ' ' + (hy - 26) + ' ' + (hx + 22) + ' ' + (hy - 14) + ' ' + (hx + 21) + ' ' + (hy - 6) + ' Q' + (hx) + ' ' + (hy - 2) + ' ' + (hx - 21) + ' ' + (hy - 3) + ' Z', gG));
      S_.push(Pa('M' + (hx + 3) + ' ' + (hy - 28.5) + ' C' + (hx + 14) + ' ' + (hy - 26) + ' ' + (hx + 21) + ' ' + (hy - 16) + ' ' + (hx + 21) + ' ' + (hy - 6) + ' L' + (hx + 12) + ' ' + (hy - 5) + ' C' + (hx + 12) + ' ' + (hy - 16) + ' ' + (hx + 8) + ' ' + (hy - 24) + ' ' + (hx + 3) + ' ' + (hy - 28.5) + ' Z', acc, { opacity: 0.95 }));
      S_.push(Ci(hx + 15, hy - 14, 3.2, '#fff', { opacity: 0.95 }));
      // visera
      S_.push(Pa('M' + (hx + 12) + ' ' + (hy - 8) + ' Q' + (hx + 32) + ' ' + (hy - 10) + ' ' + (hx + 37) + ' ' + (hy - 3) + ' Q' + (hx + 26) + ' ' + (hy - 1) + ' ' + (hx + 10) + ' ' + (hy - 3) + ' Z', oscurece(E.gorraC, 0.15), { stroke: acc, strokeWidth: 1 }));
      S_.push(Pa('M' + (hx - 20) + ' ' + (hy - 5) + ' Q' + hx + ' ' + (hy - 1) + ' ' + (hx + 21) + ' ' + (hy - 7), 'none', { stroke: oscurece(E.gorraC, 0.3), strokeWidth: 2.2 }));
    } else if (E.mujer) {
      // flequillo de lado + cabello sobre la oreja
      S_.push(Pa('M' + (hx - 21) + ' ' + (hy + 4) + ' C' + (hx - 25) + ' ' + (hy - 22) + ' ' + (hx - 4) + ' ' + (hy - 30) + ' ' + (hx + 10) + ' ' + (hy - 26) + ' C' + (hx + 20) + ' ' + (hy - 23) + ' ' + (hx + 23) + ' ' + (hy - 10) + ' ' + (hx + 20) + ' ' + (hy - 4) + ' C' + (hx + 12) + ' ' + (hy - 8) + ' ' + (hx + 2) + ' ' + (hy - 12) + ' ' + (hx - 6) + ' ' + (hy - 8) + ' C' + (hx - 12) + ' ' + (hy - 4) + ' ' + (hx - 14) + ' ' + (hy + 6) + ' ' + (hx - 12) + ' ' + (hy + 22) + ' C' + (hx - 18) + ' ' + (hy + 20) + ' ' + (hx - 22) + ' ' + (hy + 12) + ' ' + (hx - 21) + ' ' + (hy + 4) + ' Z', E.pelo));
      S_.push(Pa('M' + (hx - 6) + ' ' + (hy - 24) + ' Q' + (hx + 6) + ' ' + (hy - 27) + ' ' + (hx + 16) + ' ' + (hy - 18), 'none', { stroke: aclara(E.pelo, 0.3), strokeWidth: 2, opacity: 0.5, strokeLinecap: 'round' }));
      S_.push(Ci(hx - 11, hy + 8, 1.8, E.acento)); // arete
    } else {
      S_.push(Pa('M' + (hx - 20) + ' ' + (hy + 3) + ' C' + (hx - 23) + ' ' + (hy - 17) + ' ' + (hx - 6) + ' ' + (hy - 27) + ' ' + (hx + 8) + ' ' + (hy - 23) + ' C' + (hx + 18) + ' ' + (hy - 21) + ' ' + (hx + 22) + ' ' + (hy - 10) + ' ' + (hx + 19) + ' ' + (hy - 4) + ' C' + (hx + 14) + ' ' + (hy - 10) + ' ' + (hx + 6) + ' ' + (hy - 14) + ' ' + (hx - 2) + ' ' + (hy - 12) + ' C' + (hx - 8) + ' ' + (hy - 10) + ' ' + (hx - 13) + ' ' + (hy - 4) + ' ' + (hx - 13) + ' ' + (hy + 9) + ' C' + (hx - 17) + ' ' + (hy + 8) + ' ' + (hx - 20) + ' ' + (hy + 6) + ' ' + (hx - 20) + ' ' + (hy + 3) + ' Z', E.pelo));
    }

    // ---- celular + manos ----
    var nearHand = A.hn, farHand = A.hf;
    var celularStr = tieneCel ? LIB3D.celularIso({ x: 40, y: -112, escala: 1 }) : '';
    if (tieneCel) {
      S_.push(Ci(farHand[0], farHand[1], 6.4, pielOsc));         // mano lejana detras
      S_.push(celularStr);
      // dedos de la mano lejana sobre el borde
      S_.push(el('ellipse', { cx: 45.5, cy: -134, rx: 2.4, ry: 4.4, fill: piel, transform: 'rotate(60 45.5 -134)' }) + el('ellipse', { cx: 44, cy: -128, rx: 2.4, ry: 4.4, fill: piel, transform: 'rotate(60 44 -128)' }));
    }
    // brazo cercano (delante del torso)
    S_.push(miembro(A.n, 15.5, cam));
    S_.push(Pl([A.n[2], [A.n[2][0] - (A.n[2][0] - A.n[1][0]) * 0.16, A.n[2][1] - (A.n[2][1] - A.n[1][1]) * 0.16]], acc, 16));
    if (tieneCel) {
      S_.push(manoSVG(nearHand[0], nearHand[1], 6.6, piel, pielOsc));
      // dedos que rodean el celular por la tapa trasera
      for (var d = 0; d < 3; d++) S_.push(el('ellipse', { cx: 37.5, cy: f(-124 + d * 4.4), rx: 2.5, ry: 4.6, fill: piel, stroke: pielOsc, strokeWidth: 0.5, transform: 'rotate(58 37.5 ' + f(-124 + d * 4.4) + ')' }));
    } else if (pose === 'senalando') {
      S_.push(manoSVG(nearHand[0], nearHand[1], 6.4, piel, pielOsc));
      S_.push(Pl([[nearHand[0] + 3, nearHand[1] - 1], [nearHand[0] + 14, nearHand[1] - 4]], piel, 5.4) + Ci(nearHand[0] + 14.5, nearHand[1] - 4.2, 2.6, piel));
    } else if (pose === 'hablando') {
      S_.push(manoSVG(nearHand[0], nearHand[1], 6.8, piel, pielOsc, true));
    } else {
      S_.push(manoSVG(nearHand[0], nearHand[1], 6.4, piel, pielOsc));
    }
    if (!tieneCel) S_.push(manoSVG(farHand[0], farHand[1], 6.2, pielOsc, pielOsc));

    cuerpo.push(S_.join(''));
    cuerpo.push('</g>');
    // burbuja de habla (opcional)
    var extra = '';
    if (o.burbuja) {
      extra = '<g transform="translate(34 -222)">' + Pa('M0 0 Q0 -14 14 -14 L40 -14 Q54 -14 54 0 Q54 14 40 14 L24 14 L12 24 L14 14 Q0 14 0 0 Z', '#fff', { stroke: '#C9D4E3', strokeWidth: 1.2 }) +
        Ci(15, 0, 3.4, E.acento) + Ci(27, 0, 3.4, E.acento) + Ci(39, 0, 3.4, E.acento) + '</g>';
    }
    p.out.push(cuerpo.join('') + extra);
    return p.render();
  }

  /* ---------- tecnico: uniforme azul marino con detalles teal y gorra ---------- */
  LIB3D.tecnico = function (o) {
    return persona(o || {}, {
      poseDef: 'parado', camisa: '#1F3A5F', acento: '#14B8A6', pantalon: '#2E3E58', zapato: '#26303F',
      piel: '#E3AE84', pielOsc: '#C98E64', pelo: '#2B1B12', gorra: true, gorraC: '#1F3A5F', mujer: false
    });
  };
  /* ---------- cliente: persona con ropa clara (blusa celeste, delantal blanco) ---------- */
  LIB3D.cliente = function (o) {
    return persona(o || {}, {
      poseDef: 'hablando', camisa: '#BFD8F2', acento: '#F2A950', pantalon: '#C9B596', zapato: '#8A6A4B',
      piel: '#F0C4A0', pielOsc: '#D9A27C', pelo: '#5A3724', gorra: false, mujer: true, delantal: '#FBFCFE'
    });
  };


  /* =====================================================================
     CELULAR (vista frontal) - celular({x, y, alto, contenido, rec, enfoque, ui, inclinacion, sombra})
       (x, y)      centro del celular en pantalla
       alto        alto total del equipo en px (por defecto 300)
       contenido   string SVG dibujado en coordenadas de pantalla 0..100 x 0..200
       rec         true -> punto rojo parpadeante + "REC" arriba (unica excepcion de texto)
       enfoque     {x, y} (coord. de pantalla 0..100 x 0..200) -> cuadro de enfoque teal
       ui          true (def.) -> controles de camara abajo (boton de grabar, miniatura, girar)
       inclinacion grados de giro del celular
     ===================================================================== */
  LIB3D.celular = function (o) {
    o = o || {};
    var alto = o.alto || 300, k = alto / 214;
    var p = new Pz({ x: o.x || 0, y: o.y || 0, escala: k });
    var ui = o.ui !== false, rec = !!o.rec;
    var cls = p.id + 'c';
    // sombra suave
    if (o.sombra !== false) {
      p.out.push(R(-52, -96, 114, 214, '#0F2A47', { rx: 20, opacity: 0.22, filter: p.blur(9), transform: 'translate(0 8)' }));
    }
    var gCuerpo = p.lg([[0, '#4A5670'], [0.25, '#1C2536'], [1, '#0A0F1A']], 0, 0, 1, 1);
    var gBorde = p.lg([[0, '#9AA8C0'], [0.5, '#3B4660'], [1, '#6F7D96']], 0, 0, 1, 1);
    var gBtn = p.lg([[0, '#5B6882'], [1, '#2A3347']], 0, 0, 1, 0);
    // botones laterales
    p.out.push(R(56.5, -42, 3.5, 30, gBtn, { rx: 1.6 }) + R(-60, -66, 3.5, 20, gBtn, { rx: 1.6 }) + R(-60, -40, 3.5, 20, gBtn, { rx: 1.6 }));
    // cuerpo con marco metalico
    p.out.push(R(-57, -107, 114, 214, gBorde, { rx: 19 }));
    p.out.push(R(-55.4, -105.4, 110.8, 210.8, gCuerpo, { rx: 17.6 }));
    // pantalla
    var clip = p.clip(R(0, 0, 100, 200, '#000', { rx: 11 }));
    var defecto = p.lg([[0, '#1B2B45'], [1, '#0B1322']], 0, 0, 0, 1);
    var pant = '<g transform="translate(-50 -100)">' + R(0, 0, 100, 200, '#06090F', { rx: 11 }) +
      '<g clip-path="' + clip + '">' + (o.contenido || R(0, 0, 100, 200, defecto)) + '</g>';

    // overlays de camara
    var ov = '';
    if (ui) {
      var sc = p.lg([[0, '#000', 0], [1, '#000', 0.55]], 0, 0, 0, 1);
      ov += R(0, 150, 100, 50, sc);
      // miniatura
      ov += R(10, 169, 15, 15, '#2F6FD1', { rx: 4, stroke: '#fff', strokeWidth: 1.4 }) + Pa('M11 183 L17 175 L21 180 L24 177 L24 183 Z', '#CFE0FF', { opacity: 0.8 });
      // boton de grabar
      ov += Ci(50, 176.5, 12.5, 'none', { stroke: '#fff', strokeWidth: 2.4 });
      ov += rec ? R(43, 169.5, 14, 14, '#E03E3E', { rx: 3.5 }) : Ci(50, 176.5, 9.2, '#E03E3E');
      // girar camara
      ov += Ci(82, 176.5, 8.5, 'rgba(255,255,255,0.18)') +
        Pa('M77.5 175.5 A5 5 0 0 1 86 173.6 M86.8 177.8 A5 5 0 0 1 78 179.6', 'none', { stroke: '#fff', strokeWidth: 1.5, strokeLinecap: 'round' }) +
        Pa('M85 171.5 L86.4 173.8 L83.8 174.4 Z M79 181.8 L77.6 179.5 L80.2 178.9 Z', '#fff');
    }
    if (rec) {
      ov += '<style>@keyframes ' + cls + 'a{0%,100%{opacity:1}50%{opacity:.25}}.' + cls + '{animation:' + cls + 'a 1.2s infinite}</style>';
      ov += R(6, 24, 46, 14, 'rgba(0,0,0,0.5)', { rx: 7 }) + Ci(15, 31, 3.6, '#E03E3E', { class: cls }) +
        el('text', { x: 23, y: 34, fill: '#fff', fontFamily: 'Segoe UI, Arial, sans-serif', fontSize: 8.5, fontWeight: 800, letterSpacing: 0.8 }, 'REC');
    }
    if (o.enfoque) {
      var ex = o.enfoque.x, ey = o.enfoque.y, h = (o.enfoque.t || 26) / 2, q = 6, tc = '#14B8A6';
      var esq = 'M' + (ex - h) + ' ' + (ey - h + q) + ' V' + (ey - h) + ' H' + (ex - h + q) +
        ' M' + (ex + h - q) + ' ' + (ey - h) + ' H' + (ex + h) + ' V' + (ey - h + q) +
        ' M' + (ex + h) + ' ' + (ey + h - q) + ' V' + (ey + h) + ' H' + (ex + h - q) +
        ' M' + (ex - h + q) + ' ' + (ey + h) + ' H' + (ex - h) + ' V' + (ey + h - q);
      ov += Pa(esq, 'none', { stroke: '#0A3D38', strokeWidth: 4, strokeLinecap: 'round', strokeLinejoin: 'round', opacity: 0.35 }) +
        Pa(esq, 'none', { stroke: tc, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }) +
        Ci(ex, ey, 1.6, tc);
    }
    // isla de la camara frontal
    ov += R(35, 6, 30, 8.5, '#04070C', { rx: 4.2 }) + Ci(58, 10.2, 2, '#16233A') + Ci(58, 10.2, 0.8, '#3A5A88');
    // brillo diagonal del vidrio
    var gl = p.lg([[0, '#fff', 0.16], [1, '#fff', 0]], 0, 0, 1, 1);
    ov += '<g clip-path="' + clip + '">' + Po([[0, 0], [58, 0], [0, 108]], gl) + '</g>';
    p.out.push(pant + ov + '</g>');
    if (o.inclinacion) p.out = ['<g transform="rotate(' + o.inclinacion + ')">' + p.out.join('') + '</g>'];
    return p.render();
  };

  /* =====================================================================
     CELULAR ISOMETRICO pequeno - celularIso({x, y, escala, lado})
       lado 'atras' (def.): se ve la tapa trasera con camaras (el tecnico
       lo sostiene apuntando al equipo); 'frente' muestra pantalla encendida.
       (x,y) = centro de la base del celular.
     ===================================================================== */
  LIB3D.celularIso = function (o) {
    o = o || {};
    var p = new Pz(o);
    var atras = o.lado !== 'frente';
    var W = 16, H = 30, T = 3;
    // cuerpo: espesor en x, ancho en y, alto en z (la cara +x es la que da al sujeto)
    p.box(-T / 2, -W / 2, 0, T, W, H, { c: atras ? '#2A3550' : '#161E2E', right: atras ? '#34425F' : '#1B2438', top: '#6B7A98', left: '#222B42' });
    var inner = '';
    if (atras) {
      var gm = p.lg([[0, '#3B4A6B'], [1, '#222C44']], 0, 0, 1, 1);
      inner += R(1, 1, W - 2, H - 2, gm, { rx: 2.6 });
      inner += R(2.2, H - 11.5, 8.4, 9.2, '#0F1522', { rx: 2.4, stroke: '#4A5878', strokeWidth: 0.5 });
      inner += Ci(4.9, H - 8.8, 1.9, '#1C2C4F', { stroke: '#8FA3C9', strokeWidth: 0.5 }) + Ci(4.9, H - 8.8, 0.7, '#5E8CFF');
      inner += Ci(4.9, H - 4.6, 1.9, '#1C2C4F', { stroke: '#8FA3C9', strokeWidth: 0.5 }) + Ci(4.9, H - 4.6, 0.7, '#5E8CFF');
      inner += Ci(8.6, H - 7, 0.9, '#FFE9A8');
      inner += Pa('M0 0 L7 0 L0 9 Z', '#fff', { opacity: 0.08 });
    } else {
      var gp = p.lg([[0, '#2EC4B6'], [1, '#1F3A5F']], 0, 0, 1, 1);
      inner += R(1, 1, W - 2, H - 2, gp, { rx: 2.4 }) + R(3, H - 6, 6, 1.6, '#fff', { opacity: 0.8, rx: 0.8 }) + R(3, H - 10, W - 6, 6, '#fff', { opacity: 0.22, rx: 1.4 });
    }
    p.plano('x', T / 2, '<g transform="translate(' + (-W / 2) + ' 0)">' + inner + '</g>');
    return p.render();
  };


  /* =====================================================================
     EQUIPOS DE LAS TRES MARCAS (isometricos)
     Origen (x,y) = esquina trasera de la base, a nivel del piso.
     Todos aceptan {x, y, escala, encendido, espejo}.
     ===================================================================== */

  /* arco circular svg (angulos en grados, sentido horario en pantalla) */
  function arco(cx, cy, r, a0, a1) {
    var t0 = a0 * Math.PI / 180, t1 = a1 * Math.PI / 180;
    var x0 = cx + r * Math.cos(t0), y0 = cy + r * Math.sin(t0), x1 = cx + r * Math.cos(t1), y1 = cy + r * Math.sin(t1);
    return 'M' + f(x0) + ' ' + f(y0) + ' A' + r + ' ' + r + ' 0 ' + ((a1 - a0) > 180 ? 1 : 0) + ' 1 ' + f(x1) + ' ' + f(y1);
  }

  /* manometro de frente (coordenadas locales de pantalla). val 0..1 */
  function manometro(p, cx, cy, r, val) {
    var gB = p.lg([[0, '#F7F9FB'], [0.5, '#AEB8C5'], [1, '#657184']], 0, 0, 1, 1);
    var s = Ci(cx + 1, cy + 1.8, r + 1, '#0F2A47', { opacity: 0.25, filter: p.blur(1.3) });
    s += Ci(cx, cy, r, gB) + Ci(cx, cy, r * 0.8, '#FBFCFE') + Ci(cx, cy, r * 0.8, 'none', { stroke: '#8A94A3', strokeWidth: 0.4 });
    s += Pa(arco(cx, cy, r * 0.62, 135, 135 + 270 * 0.5), 'none', { stroke: '#1FA34C', strokeWidth: r * 0.14, opacity: 0.85 });
    s += Pa(arco(cx, cy, r * 0.62, 135 + 270 * 0.5, 135 + 270 * 0.78), 'none', { stroke: '#FFC94D', strokeWidth: r * 0.14, opacity: 0.9 });
    s += Pa(arco(cx, cy, r * 0.62, 135 + 270 * 0.78, 135 + 270), 'none', { stroke: '#E03E3E', strokeWidth: r * 0.14, opacity: 0.9 });
    for (var i = 0; i <= 10; i++) {
      var a = (135 + 270 * i / 10) * Math.PI / 180;
      s += Li(cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7, cx + Math.cos(a) * r * 0.76, cy + Math.sin(a) * r * 0.76, '#4A5568', 0.5);
    }
    var an = (135 + 270 * val) * Math.PI / 180;
    s += Li(cx, cy, cx + Math.cos(an) * r * 0.62, cy + Math.sin(an) * r * 0.62, '#D12F2F', r * 0.1);
    s += Ci(cx, cy, r * 0.13, '#2D3748') + Ci(cx - r * 0.3, cy - r * 0.45, r * 0.5, '#fff', { opacity: 0.12 });
    return s;
  }

  /* cubos de hielo: rejilla con alturas variables dentro de [x0..] */
  function cubosHielo(p, x0, y0, z0, nx, ny, sz, seed, capas, clip) {
    var rnd = azar(seed), it = [];
    for (var i = 0; i < nx; i++) for (var j = 0; j < ny; j++) {
      var n = 1 + Math.floor(rnd() * capas);
      for (var k = 0; k < n; k++) it.push({ x: x0 + i * sz * 0.92 + (rnd() - 0.5) * sz * 0.35, y: y0 + j * sz * 0.92 + (rnd() - 0.5) * sz * 0.35, z: z0 + k * sz * 0.88 });
    }
    it.sort(function (a, b) { return (a.x + a.y + a.z * 0.01) - (b.x + b.y + b.z * 0.01) || a.z - b.z; });
    var base = p.out.length;
    it.forEach(function (c) {
      p.box(c.x, c.y, c.z, sz, sz, sz * 0.9, { top: '#EAF8FF', left: '#BDE2F6', right: '#74B3DD', opacidad: 0.97 });
    });
    if (clip) {
      var tr = p.out.splice(base);
      p.out.push('<g clip-path="' + clip + '">' + tr.join('') + '</g>');
    }
  }

  /* =====================================================================
     A GRANEL 24-7 - maquinaVending({x,y,escala,encendido,agua,garrafon})
     Gabinete alto: cabecera con franja LED, pantalla tactil, botonera,
     lector de tarjeta/monedero y ventanilla de despacho con boquilla.
     ===================================================================== */
  LIB3D.maquinaVending = function (o) {
    o = o || {};
    var p = new Pz(o), on = !!o.encendido;
    var W = 64, D = 56, H = 184, teal = '#14B8A6', navy = '#1F3A5F';
    p.sombraCaja(0, 0, W, D, { pad: 9, blur: 7, op: 0.3, dx: 8, dy: 4 });
    if (on) {
      var gg = p.rg([[0, teal, 0.34], [1, teal, 0]], 0.5, 0.5, 0.5);
      var c0 = p.P(W / 2 - 4, D + 26, 0);
      p.out.push(El(c0[0], c0[1], 82, 36, gg));
    }
    p.box(2, 2, 0, W - 4, D - 4, 12, { c: '#2A3A52' });
    p.box(0, 0, 12, W, D, H - 12, { c: '#E8EEF6' });
    p.box(-1.6, -1.6, H - 3, W + 3.2, D + 3.2, 5, { c: navy, top: '#7C97BC' });

    /* ---- cara izquierda (frente): plano y = D ---- */
    var A = '';
    var gH = p.lg([[0, '#3A64A0'], [1, navy]], 0, 0, 0, 1);
    A += R(0, H - 30, W, 27, gH);
    A += R(0, H - 33, W, 3, teal);
    A += R(6, H - 21, W - 12, 4.5, on ? '#B5FFF4' : '#40597B', { rx: 2.2 });
    if (on) A += R(6, H - 21, W - 12, 4.5, teal, { rx: 2.2, filter: p.blur(2.6), opacity: 0.95 });
    // pantalla tactil
    if (on) A += R(3.5, 97, 37, 49, teal, { rx: 5, filter: p.blur(4), opacity: 0.45 });
    A += R(5, 99, 34, 45, '#0E1624', { rx: 3.5, stroke: '#7E8DA6', strokeWidth: 0.9 });
    var gS = on ? p.lg([[0, '#1B4F9C'], [1, '#18C2B0']], 0, 0, 1, 1) : p.lg([[0, '#1B2638'], [1, '#0A101B']], 0, 0, 1, 1);
    A += R(7, 101, 30, 41, gS, { rx: 2.2 });
    if (on) {
      A += Pa('M22 136 C22 136 13.5 126 13.5 121.5 A8.5 8.5 0 0 0 30.5 121.5 C30.5 126 22 136 22 136 Z', '#fff', { opacity: 0.95 });
      A += Pa('M18.5 121 Q19 124.5 22 125.2', 'none', { stroke: '#7FD4FF', strokeWidth: 1.2, strokeLinecap: 'round' });
      A += R(10, 111, 24, 5.5, '#fff', { rx: 2.7, opacity: 0.85 }) + R(10, 104, 11, 5.2, '#fff', { rx: 2.4, opacity: 0.55 }) + R(23, 104, 11, 5.2, '#FFC94D', { rx: 2.4, opacity: 0.95 });
    } else {
      A += Po([[7, 101], [24, 101], [7, 124]], '#fff', { opacity: 0.08 });
    }
    // botonera
    A += R(43, 99, 15, 45, '#C3CEDC', { rx: 3, stroke: '#9FACBE', strokeWidth: 0.7 });
    A += R(45, 135, 11, 6, '#0E1624', { rx: 1.5 });
    if (on) A += R(46.5, 137.2, 8, 1.8, teal, { rx: 0.9 });
    for (var r_ = 0; r_ < 4; r_++) for (var c_ = 0; c_ < 3; c_++) {
      var bx = 45 + c_ * 3.9, by = 102 + r_ * 8;
      A += R(bx, by, 3.3, 6.2, '#8794A8', { rx: 1 }) + R(bx, by + 0.9, 3.3, 5.3, '#F7F9FC', { rx: 1 });
    }
    // lector de tarjeta + monedero
    A += R(43, 74, 15, 21, '#2A3A52', { rx: 3 });
    A += R(45, 87, 11, 3, '#05080D', { rx: 1.5 }) + R(45, 87, 11, 3, 'none', { rx: 1.5, stroke: '#7E8DA6', strokeWidth: 0.5 });
    A += R(49, 77, 3, 6.5, '#05080D', { rx: 1.5 });
    A += Ci(46.5, 91.8, 1.1, on ? '#1FA34C' : '#2F4A38') + Ci(50.5, 91.8, 1.1, on ? '#FFC94D' : '#4A4430');
    A += Pa('M52.6 78 q2.4 2.4 0 4.8 M54.4 76.6 q3.8 3.8 0 7.6', 'none', { stroke: on ? teal : '#51647F', strokeWidth: 0.9, strokeLinecap: 'round', opacity: 0.0 });
    // ventanilla de despacho
    A += R(5, 16, 54, 54, '#C0CBDA', { rx: 5 });
    var gV = p.lg([[0, '#2C3E57'], [1, '#0A111C']], 0, 0, 0, 1);
    A += R(7, 18, 50, 50, gV, { rx: 4 });
    // rejilla de apoyo
    A += R(8, 19, 48, 6, '#7A889D', { rx: 1.8 });
    for (var s_ = 0; s_ < 11; s_++) A += R(10 + s_ * 4.2, 20.2, 2.4, 3.4, '#1B2434', { rx: 0.6 });
    if (o.garrafon !== false) {
      var gJ = p.lg([[0, '#9CC6FA'], [0.45, '#3E86E8'], [1, '#1E4FA8']], 0, 0, 1, 0);
      A += R(18, 25.5, 28, 22, gJ, { rx: 7, opacity: 0.96 }) + R(26, 45, 12, 6, gJ, { rx: 2 }) + R(27.5, 50, 9, 3.2, '#1B3F8A', { rx: 1.2 });
      A += R(21, 38, 5, 8, '#fff', { opacity: 0.35, rx: 2.5 });
      A += R(19, 27, 26, 7, '#fff', { opacity: 0.0 });
    }
    // boquilla
    A += R(22, 56, 20, 9, '#8DA0BA', { rx: 2.5 }) + R(22, 61.5, 20, 3.5, '#5D7089', { rx: 1.5 }) + R(29.5, 51.5, 5, 6, '#CCD6E3', { rx: 1.5 });
    A += R(23, 63.4, 18, 1, '#fff', { opacity: 0.35 });
    if (o.agua) A += R(31.2, 30, 1.6, 22, '#8BD8FF', { opacity: 0.9 });
    p.plano('y', D, A);

    /* ---- cara derecha (costado): plano x = W ---- */
    var B = '';
    B += R(0, H - 30, D, 27, p.lg([[0, navy], [1, '#162C49']], 0, 0, 0, 1));
    B += R(0, H - 33, D, 3, teal, { opacity: 0.85 });
    B += R(7, 26, D - 14, 110, '#CFD8E4', { rx: 4, stroke: '#A6B2C3', strokeWidth: 0.8 });
    for (var v_ = 0; v_ < 12; v_++) B += R(12, 32 + v_ * 8.6, D - 24, 3, '#8B99AD', { rx: 1.5 }) + R(12, 35.2 + v_ * 8.6, D - 24, 0.9, '#fff', { opacity: 0.7 });
    B += R(D - 14, 146, 8, 14, '#9EABBE', { rx: 2 }) + R(D - 12.2, 146, 4.4, 3, '#4A5870', { rx: 1.2 });
    p.plano('x', W, B);
    // brillo en tapa
    p.plano('z', H + 2, R(1, 1, W + 0.4, D + 0.4, '#fff', { opacity: 0.12, rx: 2 }));
    return p.render();
  };

  /* =====================================================================
     WATER TARGET - sistemaPurificacion({x,y,escala,encendido})
     3 tanques de fibra azul con cabezales y colector, equipo de osmosis
     inversa en bastidor (membranas horizontales, bomba, manometros),
     tuberias y tablero de control.
     ===================================================================== */
  LIB3D.sistemaPurificacion = function (o) {
    o = o || {};
    var p = new Pz(o), on = !!o.encendido, teal = '#14B8A6', azul = '#4C8DF0';
    var tcol = '#2F6FD1';
    var cxs = [28, 82, 136], cy = 28, rt = 24, ht = 104;
    var Sx = 180, Sy = 6, Sl = 124, Sd = 42;       // skid de osmosis (en linea con los tanques)
    var Xd = Sx - 14;                              // bajante de alimentacion
    p.sombraCaja(0, 0, 350, 56, { pad: 4, blur: 9, op: 0.22, dx: 10, dy: 5 });
    var codo = function (x, y, z, r) {
      var q = p.P(x, y, z);
      p.out.push(Ci(q[0], q[1], r || 5.2, p.rg([[0, '#EAF0F8'], [1, '#6E7E93']], 0.35, 0.3, 0.7)));
    };

    // ---- tanques de fibra (de atras hacia adelante) ----
    cxs.forEach(function (cx, idx) {
      p.sombraElipse(cx, cy, rt + 3, { op: 0.36 });
      p.tube('z', cx, cy, 0, 6, rt + 2, '#33465F', { tapa: '#41556F' });
      p.tube('z', cx, cy, 6, ht, rt, tcol, { stops: [[0, '#8EBAF5'], [0.18, '#A9CCFA'], [0.42, '#3F7FDC'], [0.75, '#2459B8'], [1, '#14397E']], tapa: '#5E96EA' });
      [0.12, 0.5, 0.88].forEach(function (k, i) {
        var q = p.P(cx, cy, 6 + ht * k), rx = rt * RX - 1.4, ry = rt * RY - 0.8;
        p.out.push(Pa('M' + f(q[0] - rx) + ' ' + f(q[1]) + ' A' + f(rx) + ' ' + f(ry) + ' 0 0 0 ' + f(q[0] + rx) + ' ' + f(q[1]), 'none', { stroke: i === 1 ? teal : '#0F2E6B', strokeWidth: i === 1 ? 3.2 : 1.6, opacity: i === 1 ? 0.95 : 0.35 }));
        if (i !== 1) p.out.push(Pa('M' + f(q[0] - rx) + ' ' + f(q[1] + 2) + ' A' + f(rx) + ' ' + f(ry) + ' 0 0 0 ' + f(q[0] + rx) + ' ' + f(q[1] + 2), 'none', { stroke: '#fff', strokeWidth: 1, opacity: 0.22 }));
      });
      p.tube('z', cx, cy, 6 + ht, 5, rt * 0.55, '#6E8FBF', { tapa: '#9CB7DA' });
      p.tube('z', cx, cy, 11 + ht, 10, rt * 0.34, '#B7C2D1', { tapa: '#E4EAF2' });
      p.tube('x', cx - 2, cy, 16 + ht, 14, 3.6, '#AAB6C6');
      var vp = p.P(cx + 12, cy, 16 + ht + 5), vc = idx === 1 ? teal : '#E03E3E';
      p.out.push(El(vp[0], vp[1], 8, 3.4, vc, { stroke: oscurece(vc, 0.3), strokeWidth: 0.8 }) + Li(vp[0], vp[1], vp[0], vp[1] + 6, '#8795A9', 2));
      p.tube('z', cx - 7, cy, 11 + ht + 10, 22, 3.4, '#C2CCD9');
    });
    // colector superior de acero
    var zc = 11 + ht + 32;
    p.tube('x', cxs[0] - 7, cy, zc, Xd - (cxs[0] - 7), 3.8, '#C2CCD9');
    // bajante y tramo hacia el skid (quedan detras del skid)
    p.tube('z', Xd, cy, 14, zc - 14, 3.8, azul);
    p.tube('y', Xd, cy, 14, Sy + 36 - cy, 3.8, azul);
    codo(Xd, cy, zc); codo(Xd, cy, 14); codo(Xd, Sy + 36, 14);

    // ---- skid de osmosis inversa ----
    p.sombraCaja(Sx, Sy, Sl, Sd, { pad: 5, blur: 5, op: 0.32 });
    p.box(Sx, Sy, 0, Sl, Sd, 6, { c: '#7C8CA3' });
    p.box(Sx + 1, Sy + 1, 6, 4, 4, 58, { c: '#2F4A72' });
    p.box(Sx + Sl - 5, Sy + 1, 6, 4, 4, 58, { c: '#2F4A72' });
    p.box(Sx + 1, Sy + 1, 58, Sl - 2, 3, 3, { c: '#2F4A72' });
    // bomba y motor
    p.box(Sx + 12, Sy + 15, 6, 52, 10, 3, { c: '#556379', borde: false });
    p.tube('x', Sx + 14, Sy + 20, 17, 32, 9, '#1E5BC0', { tapa: '#3F7FDC' });
    for (var m_ = 0; m_ < 5; m_++) p.tube('x', Sx + 17 + m_ * 6, Sy + 20, 17, 1.6, 9.8, '#12336F', { sinTapaIni: true, tapa: '#1B4C9E' });
    p.tube('x', Sx + 46, Sy + 20, 17, 16, 10.5, '#C9D2DD', { tapa: '#E8EDF4' });
    p.tube('x', Sx + 62, Sy + 20, 17, 54, 3.6, azul);                  // descarga de la bomba
    // membranas (3) sobre cunas
    var zm = 46, y3 = [8, 21, 34];
    [Sx + 24, Sx + 94].forEach(function (cx0) { p.box(cx0, Sy + 3, zm - 12, 6, Sd - 6, 4, { c: '#2F4A72' }); });
    y3.forEach(function (yy) {
      var ya = Sy + yy;
      p.tube('x', Sx + 10, ya, zm, 104, 6, '#E4EBF3', { tapa: '#F7FAFC', stops: [[0, '#FFFFFF'], [0.2, '#F4F8FC'], [0.5, '#D7E0EB'], [1, '#8F9DB2']] });
      p.tube('x', Sx + 8, ya, zm, 6, 6.8, '#2F6FD1', { tapa: '#5E96EA' });
      p.tube('x', Sx + 110, ya, zm, 6, 6.8, '#2F6FD1', { tapa: '#5E96EA' });
      p.tube('x', Sx + 28, ya, zm, 3, 6.5, '#3C4B63', { sinTapaIni: true, tapa: '#556379' });
      p.tube('x', Sx + 86, ya, zm, 3, 6.5, '#3C4B63', { sinTapaIni: true, tapa: '#556379' });
      p.tube('x', Sx + 52, ya, zm, 12, 6.3, teal, { sinTapaIni: true, tapa: aclara(teal, 0.2), stops: [[0, aclara(teal, 0.5)], [0.3, aclara(teal, 0.35)], [0.55, teal], [1, oscurece(teal, 0.45)]] });
    });
    // colectores: alimentacion (derecha, azul) y permeado (izquierda, teal)
    p.tube('y', Sx + 118, Sy + 6, zm, 32, 3.6, azul);
    p.tube('z', Sx + 118, Sy + 20, 17, zm - 17, 3.6, azul);
    p.tube('y', Sx + 3, Sy + 6, zm, 36, 3.6, teal);
    p.tube('y', Sx + 3, Sy + 40, zm, 6, 3.6, teal);
    p.tube('z', Sx + 3, Sy + 46, 6, zm - 6, 3.6, teal);
    codo(Sx + 118, Sy + 20, 17, 4.4); codo(Sx + 118, Sy + 6, zm, 4.4); codo(Sx + 3, Sy + 46, zm, 4.4);
    // manometros
    [[Sx + 118, Sy + 36, 0.62], [Sx + 3, Sy + 36, 0.4]].forEach(function (g) {
      p.tube('z', g[0], g[1], zm, 14, 1.8, '#9AA8BA');
      var q = p.P(g[0], g[1], zm + 24);
      p.out.push(manometro(p, q[0], q[1], 9.5, g[2]));
    });
    // alimentacion exterior hacia la succion de la bomba (delante de la bomba)
    p.tube('x', Xd, Sy + 36, 14, Sx + 58 - Xd, 3.8, azul);
    p.tube('y', Sx + 58, Sy + 20, 14, 16, 3.8, azul);
    codo(Sx + 58, Sy + 36, 14);

    // ---- tablero de control a la derecha ----
    var Tx = Sx + Sl + 10, Ty = Sy + 8;
    p.sombraCaja(Tx, Ty, 28, 14, { pad: 3, blur: 3, op: 0.3 });
    p.box(Tx + 3, Ty + 2, 0, 3, 3, 10, { c: '#58667A' });
    p.box(Tx + 22, Ty + 2, 0, 3, 3, 10, { c: '#58667A' });
    p.box(Tx, Ty, 10, 28, 14, 62, { c: '#C4CEDB' });
    var T = '';
    T += R(3, 46, 22, 20, '#0E1624', { rx: 2.5, stroke: '#7E8DA6', strokeWidth: 0.8 });
    T += R(4.8, 47.8, 18.4, 16.4, on ? p.lg([[0, '#1B5FAF'], [1, '#18C2B0']], 0, 0, 1, 1) : '#16202F', { rx: 1.6 });
    if (on) T += Pl([[7, 52], [11, 57], [14, 54], [20, 60]], '#fff', 1.4, { opacity: 0.9 }) + R(6.5, 49.5, 8, 2, '#fff', { opacity: 0.6, rx: 1 });
    T += Ci(7, 36, 2.2, on ? '#1FA34C' : '#2F4A38') + Ci(13, 36, 2.2, '#FFC94D', { opacity: on ? 0.55 : 0.35 }) + Ci(19, 36, 2.2, on ? '#7A2A2A' : '#4A2A2A');
    if (on) T += Ci(7, 36, 4, '#1FA34C', { opacity: 0.4, filter: p.blur(1.5) });
    T += Ci(8, 22, 3.6, '#2A3A52') + Pl([[8, 22], [9.6, 24.6]], '#fff', 1) + R(15, 19, 4.5, 4.5, '#E03E3E', { rx: 1.2 }) + R(21, 19, 4.5, 4.5, '#1FA34C', { rx: 1.2 }) + R(3, 12, 22, 2.5, '#8795A9', { rx: 1.2 });
    p.plano('y', Ty + 14, '<g transform="translate(' + Tx + ' 0)">' + T + '</g>');
    // conduit electrico del tablero al skid
    p.tube('x', Sx + Sl - 4, Ty + 7, 66, Tx - (Sx + Sl - 4) + 1, 1.6, '#3A4558');
    return p.render();
  };

  /* =====================================================================
     ICE SUPPLY - fabricadoraHielo({x,y,escala,encendido,puertaAbierta})
     Cabeza fabricadora de acero inoxidable sobre deposito (bin) con
     puerta abatible, panel de control y cubos de hielo.
     ===================================================================== */
  LIB3D.fabricadoraHielo = function (o) {
    o = o || {};
    var p = new Pz(o), on = !!o.encendido, abierta = !!o.puertaAbierta, teal = '#14B8A6';
    var W = 74, D = 66, zb = 8, Hb = 78, Hh = 58;
    p.sombraCaja(0, 0, W, D + (abierta ? 40 : 0), { pad: 8, blur: 7, op: 0.3, dx: 8, dy: 4 });
    // patas
    [[3, 3], [W - 7, 3], [3, D - 7], [W - 7, D - 7]].forEach(function (q) { p.box(q[0], q[1], 0, 4, 4, zb, { c: '#6F7E94' }); });
    // deposito
    p.box(0, 0, zb, W, D, Hb, { c: '#EEF2F7' });
    p.box(-1, -1, zb + Hb - 3, W + 2, D + 2, 3, { c: '#B6C1CF' });
    var op = '';
    var zi = zb + Hb;
    // ---- frente del deposito (plano y = D) ----
    var gF = p.lg([[0, '#F7F9FC'], [1, '#DCE4EE']], 0, 0, 0, 1);
    var Bf = '';
    Bf += R(0, zb, W, 5, '#B6C1CF');
    Bf += R(5, zb + 8, W - 10, Hb - 18, '#C9D3DF', { rx: 4 });
    var vx0 = 8, vx1 = W - 8, vz0 = zb + 12, vz1 = zb + Hb - 14;
    if (abierta) {
      Bf += R(vx0, vz0, vx1 - vx0, vz1 - vz0, p.lg([[0, '#2E4A6A'], [1, '#0B1828']], 0, 0, 0, 1), { rx: 2.5 });
    } else {
      Bf += R(vx0, vz0, vx1 - vx0, vz1 - vz0, gF, { rx: 3, stroke: '#9CA9BA', strokeWidth: 1 });
      Bf += R(vx0 + 3, vz0 + 3, vx1 - vx0 - 6, vz1 - vz0 - 6, 'none', { rx: 2, stroke: '#B8C4D2', strokeWidth: 0.8 });
      // asa
      Bf += R(W / 2 - 17, vz1 - 11, 34, 6, '#8A97AA', { rx: 3 }) + R(W / 2 - 16, vz1 - 9, 32, 2, '#E6ECF3', { rx: 1, opacity: 0.8 });
      // bisagras
      Bf += R(vx0 + 3, vz0 - 3, 8, 4, '#7F8DA2', { rx: 1.5 }) + R(vx1 - 11, vz0 - 3, 8, 4, '#7F8DA2', { rx: 1.5 });
      // brillo
      Bf += Po([[vx0 + 4, vz0 + 4], [vx0 + 22, vz0 + 4], [vx0 + 4, vz0 + 30]], '#fff', { opacity: 0.35 });
    }
    // ---- lateral del deposito (plano x = W): rejilla + franja teal ----
    var Bd = '';
    Bd += R(6, zb + 10, D - 12, 4, teal, { opacity: 0.9, rx: 2 });
    for (var i = 0; i < 6; i++) Bd += R(10, zb + 22 + i * 7, 24, 2.4, '#B3BFCD', { rx: 1.2 });
    var cav = p.clip(Po([p.P(vx0, D, vz0), p.P(vx1, D, vz0), p.P(vx1, D, vz1), p.P(vx0, D, vz1)], '#000'));
    p.plano('x', W, Bd);

    // ---- cabeza fabricadora ----
    var cH = '#CDD5DF';
    p.box(0, 0, zi, W, D, Hh, { c: cH, top: '#EEF2F7', left: '#D7DEE7', right: '#98A5B6' });
    // cara frontal de la cabeza (acero cepillado + panel)
    var zH0 = zi, Hf = '';
    for (var l_ = 0; l_ < 14; l_++) Hf += R(1, zH0 + 2 + l_ * 4, W - 2, 0.7, l_ % 2 ? '#fff' : '#7F8CA0', { opacity: 0.17 });
    Hf += R(0, zH0 + Hh - 3, W, 3, '#fff', { opacity: 0.35 });
    // panel de control
    Hf += R(7, zH0 + 12, 40, 34, '#2B3A50', { rx: 3.5, stroke: '#8794A9', strokeWidth: 0.8 });
    var gD = on ? p.lg([[0, '#0A7FB4'], [1, '#18C2B0']], 0, 0, 1, 1) : p.lg([[0, '#1B2638'], [1, '#0B1220']], 0, 0, 1, 1);
    if (on) Hf += R(7, zH0 + 12, 40, 34, '#7FD4FF', { rx: 4, filter: p.blur(3.5), opacity: 0.4 });
    Hf += R(10, zH0 + 24, 34, 19, gD, { rx: 2 });
    if (on) {
      // copo de nieve (icono de hielo) y barra de nivel
      var cx = 21, cz = zH0 + 33.5;
      [0, 60, 120].forEach(function (a) {
        var t = a * Math.PI / 180;
        Hf += Li(cx - Math.cos(t) * 6, cz - Math.sin(t) * 6, cx + Math.cos(t) * 6, cz + Math.sin(t) * 6, '#fff', 1.3);
      });
      Hf += R(30, zH0 + 28, 11, 3, '#fff', { rx: 1.5, opacity: 0.9 }) + R(30, zH0 + 34, 7, 3, '#fff', { rx: 1.5, opacity: 0.6 }) + R(30, zH0 + 39.5, 9, 2, '#fff', { rx: 1, opacity: 0.5 });
    } else {
      Hf += Po([[10, zH0 + 24], [26, zH0 + 24], [10, zH0 + 38]], '#fff', { opacity: 0.08 });
    }
    // LEDs y botones
    Hf += Ci(14, zH0 + 18, 1.8, on ? '#1FA34C' : '#2F4A38') + Ci(20, zH0 + 18, 1.8, on ? '#7FD4FF' : '#2A4151') + Ci(26, zH0 + 18, 1.8, '#4B3F1E');
    if (on) Hf += Ci(14, zH0 + 18, 4, '#1FA34C', { opacity: 0.45, filter: p.blur(1.4) });
    var bt = function (x, z, c) { return Ci(x, z, 4.6, '#6E7C91') + Ci(x, z + 0.6, 4, c) + Ci(x - 1, z + 1.8, 1.6, '#fff', { opacity: 0.45 }); };
    Hf += bt(57, zH0 + 38, on ? '#2EC4B6' : '#8895A9') + bt(66, zH0 + 38, '#E7EDF4') + bt(57, zH0 + 24, '#E7EDF4') + bt(66, zH0 + 24, '#E7EDF4');
    Hf += R(53, zH0 + 12, 17, 2.6, '#8794A9', { rx: 1.3 });
    // junta de panel de servicio
    // dibujo del frente de la cabeza va despues de ordenar cubos
    // ---- lateral de la cabeza (plano x = W): louvers ----
    var Hd = '';
    for (var k = 0; k < 7; k++) Hd += R(8, zH0 + 8 + k * 6, D - 16, 3, '#5E6C80', { rx: 1.5 }) + R(8, zH0 + 11 + k * 6, D - 16, 0.9, '#fff', { opacity: 0.55 });
    Hd += R(5, zH0 + Hh - 7, D - 10, 2, teal, { opacity: 0.9 });
    p.plano('x', W, Hd);
    // tapa superior: rejilla del ventilador + tuberia
    var Ht = '';
    Ht += Ci(W / 2, D / 2, 18, '#9FABBB') + Ci(W / 2, D / 2, 16, '#2B3647');
    for (var q_ = 0; q_ < 4; q_++) { var th = q_ * Math.PI / 4; Ht += Li(W / 2 - Math.cos(th) * 16, D / 2 - Math.sin(th) * 16, W / 2 + Math.cos(th) * 16, D / 2 + Math.sin(th) * 16, '#8A97AA', 1.3); }
    Ht += Ci(W / 2, D / 2, 3, '#B7C2D1') + Ci(W / 2, D / 2, 17, 'none', { stroke: '#fff', strokeWidth: 0.7, opacity: 0.5 });
    p.plano('z', zi + Hh, Ht);
    p.tube('z', 14, 12, zi + Hh, 11, 3, '#4C8DF0');
    p.tube('x', 14, 12, zi + Hh + 11, 14, 3, '#4C8DF0');

    // ---- cubos y puerta (se dibujan al final para quedar al frente) ----
    // Primero el frente del deposito, luego lo de adentro
    p.plano('y', D, Bf);
    p.plano('y', D, Hf, '');
    if (abierta) {
      cubosHielo(p, vx0 + 3, D - 24, vz0 + 1, 7, 3, 9.2, 7, 3, cav);
      // puerta abatible abierta hacia afuera (tapa inclinada)
      var hz = vz0 - 4, P3 = p.P.bind(p);
      var dp = [P3(vx0, D, hz), P3(vx1, D, hz), P3(vx1, D + 46, hz - 8), P3(vx0, D + 46, hz - 8)];
      var gP = p.lg([[0, '#E4EAF1'], [1, '#B6C2D1']], 0, 0, 0, 1);
      var dg = [P3(vx0, D + 46, hz - 8), P3(vx1, D + 46, hz - 8), P3(vx1, D + 46, hz - 13), P3(vx0, D + 46, hz - 13)];
      var dr = [P3(vx1, D, hz), P3(vx1, D + 46, hz - 8), P3(vx1, D + 46, hz - 13), P3(vx1, D, hz - 5)];
      p.out.push(Po(dr, '#8794A9') + Po(dg, '#A5B1C2') + Po(dp, gP, { stroke: '#fff', strokeWidth: 0.8, strokeOpacity: 0.7, strokeLinejoin: 'round' }));
      var ip = [P3(vx0 + 4, D + 4, hz - 0.8), P3(vx1 - 4, D + 4, hz - 0.8), P3(vx1 - 4, D + 42, hz - 7.2), P3(vx0 + 4, D + 42, hz - 7.2)];
      p.out.push(Po(ip, '#F4F7FB', { stroke: '#B8C4D2', strokeWidth: 0.8 }));
      // unos cubos sobre la puerta
      cubosHielo(p, vx0 + 18, D + 14, hz - 5, 2, 2, 7, 21, 1, null);
    }
    return p.render();
  };

  /* cubos de hielo sueltos (icono): montoncito - cubosHielo2({x,y,escala,n}) */
  LIB3D.cubosHielo = function (o) {
    o = o || {};
    var p = new Pz(o);
    p.sombraCaja(0, 0, 40, 36, { pad: 4, blur: 3, op: 0.28 });
    cubosHielo(p, 0, 0, 0, 4, 3, 11, o.semilla || 5, 3, null);
    return p.render();
  };


  /* =====================================================================
     LOCAL / FACHADA - local_fachada({x,y,escala,puerta,toldo,ventana})
       puerta: 'cerrada' (def.) | 'abierta' | 'cortina' (cortina metalica)
     Origen = esquina trasera-izquierda del edificio a nivel de banqueta.
     La fachada (y = D) mira hacia abajo-izquierda; la banqueta queda delante.
     ===================================================================== */
  LIB3D.local_fachada = function (o) {
    o = o || {};
    var p = new Pz(o), teal = '#14B8A6', navy = '#1F3A5F';
    var W = 200, D = 72, H = 172, pu = o.puerta || 'cerrada';
    var DX0 = 104, DX1 = 152, DZ = 98;              // hueco de la puerta (u) y alto
    var P3 = p.P.bind(p);
    // ---- losa / banqueta ----
    p.sombraCaja(-16, -8, W + 32, D + 60, { pad: 6, blur: 8, op: 0.22, z: -9, dx: 10, dy: 5 });
    p.box(-16, -8, -9, W + 32, D + 60, 9, { c: '#C9D2DC', top: '#E1E7EE', left: '#BCC6D2', right: '#98A4B4' });
    var Lz = '';
    for (var i = 1; i < 6; i++) Lz += Li(-16 + i * 38.7, D, -16 + i * 38.7, D + 52, '#B5C0CD', 1.1, { opacity: 0.8 });
    Lz += Li(-16, D + 26, W + 16, D + 26, '#B5C0CD', 1.1, { opacity: 0.8 });
    Lz += R(-16, D + 46, W + 32, 6, '#B3BECC', { opacity: 0.9 });             // borde de la banqueta
    p.plano('z', 0, Lz);
    // ---- edificio ----
    p.box(0, 0, 0, W, D, H, { c: '#F4E8D3', top: '#FBF4E8', right: '#D8C8AB' });
    p.box(-3, -3, H, W + 6, D + 6, 9, { c: '#FFFFFF', top: '#F2F5F9', right: '#C7D0DC' });
    p.plano('z', H + 9, R(5, 5, W - 4, D - 4, p.lg([[0, '#CBD3DE'], [1, '#DDE3EB']], 0, 0, 1, 1), { rx: 2, stroke: '#B3BDCB', strokeWidth: 1 }));
    // ---- fachada principal (plano y = D) ----
    var F = '';
    F += R(0, 0, W, 12, '#38577F');
    F += R(0, 12, W, 2, '#fff', { opacity: 0.5 });
    // letrero en blanco
    F += R(16, H - 30, W - 32, 22, '#FFFFFF', { rx: 4, stroke: navy, strokeWidth: 1.6 });
    F += R(20, H - 26, W - 40, 3, teal, { rx: 1.5 }) + R(20, H - 17, W - 40, 3, teal, { rx: 1.5, opacity: 0.35 });
    // ventana
    if (o.ventana !== false) {
      var gV = p.lg([[0, '#CDEAF6'], [1, '#7DB6D8']], 0, 0, 0, 1);
      F += R(10, 32, 74, 66, '#FFFFFF', { rx: 3, stroke: '#D6CDBB', strokeWidth: 1 });
      F += R(14, 36, 66, 58, gV, { rx: 1.5 });
      // interior visible: estantes y objetos
      F += R(16, 38, 62, 20, '#1F3A5F', { opacity: 0.12 });
      F += R(18, 58, 58, 2.4, '#A9B7C8') + R(18, 74, 58, 2.4, '#A9B7C8');
      F += R(22, 60, 9, 12, '#14B8A6', { rx: 1.5 }) + R(34, 60, 7, 10, '#F2A950', { rx: 1.5 }) + R(44, 60, 10, 13, '#2F6FD1', { rx: 1.5 }) + R(58, 60, 8, 9, '#E86A5C', { rx: 1.5 });
      F += R(24, 76, 12, 11, '#2F6FD1', { rx: 1.5, opacity: 0.8 }) + R(40, 76, 14, 9, '#14B8A6', { rx: 1.5, opacity: 0.8 });
      F += R(46.5, 36, 3, 58, '#FFFFFF');
      F += Po([[14, 36], [34, 36], [14, 72]], '#fff', { opacity: 0.38 }) + Po([[40, 36], [50, 36], [14, 90], [14, 80]], '#fff', { opacity: 0.16 });
      F += R(8, 28, 78, 5, '#E9DFCA', { rx: 1.5 });
    }
    // puerta
    F += R(DX0 - 4, 12, DX1 - DX0 + 8, DZ - 8, navy, { rx: 2 });
    var vz0 = 12, vz1 = DZ;
    if (pu === 'abierta') {
      var gI = p.lg([[0, '#2A3C55'], [1, '#101A2A']], 0, 0, 0, 1);
      F += R(DX0, vz0, DX1 - DX0, vz1 - vz0, gI);
      F += R(DX0, vz0, DX1 - DX0, 6, '#F6D78B', { opacity: 0.35 });
      F += R(DX0 + 6, vz0 + 14, 10, 40, '#3C4F6B', { opacity: 0.8, rx: 1.5 }) + R(DX0 + 22, vz0 + 14, 12, 28, '#3C4F6B', { opacity: 0.8, rx: 1.5 });
      F += R(DX0 + 8, vz1 - 14, 32, 4, '#F6D78B', { opacity: 0.6, rx: 2 });
    } else if (pu === 'cortina') {
      var gC = p.lg([[0, '#EEF2F7'], [0.5, '#C4CED9'], [1, '#9AA8B9']], 0, 0, 0, 1);
      F += R(DX0, vz0, DX1 - DX0, vz1 - vz0, gC);
      for (var s = 0; s < 17; s++) F += R(DX0, vz0 + 5 + s * 4.6, DX1 - DX0, 1.2, '#7F8FA3', { opacity: 0.7 }) + R(DX0, vz0 + 6.2 + s * 4.6, DX1 - DX0, 0.7, '#fff', { opacity: 0.8 });
      F += R(DX0, vz0, DX1 - DX0, 5, '#6C7A8E', { rx: 1.2 }) + R(DX0 + 20, vz0 + 1.2, 8, 2.6, '#C9D1DB', { rx: 1.3 });
      F += R(DX0 - 3, vz0, 3, vz1 - vz0, '#58667A') + R(DX1, vz0, 3, vz1 - vz0, '#58667A');
      F += R(DX0 - 4, vz1, DX1 - DX0 + 8, 8, '#6C7A8E', { rx: 2 }) + R(DX0 - 4, vz1 + 5.5, DX1 - DX0 + 8, 1.5, '#fff', { opacity: 0.35 });
    } else if (pu === 'cerrada') {
      var gG = p.lg([[0, '#D8EEF7'], [1, '#88BEDD']], 0, 0, 0, 1);
      F += R(DX0, vz0, DX1 - DX0, vz1 - vz0, gG);
      F += R(DX0, vz0, DX1 - DX0, 16, navy, { opacity: 0.9 });
      F += R(DX0 + 21.5, vz0 + 16, 3, vz1 - vz0 - 16, navy);
      F += Po([[DX0 + 3, vz1 - 3], [DX0 + 18, vz1 - 3], [DX0 + 3, vz1 - 36]], '#fff', { opacity: 0.42 }) + Po([[DX0 + 27, vz1 - 3], [DX0 + 40, vz1 - 3], [DX0 + 27, vz1 - 26]], '#fff', { opacity: 0.3 });
      F += R(DX1 - 9, 46, 3.4, 24, '#C9D1DB', { rx: 1.7 }) + R(DX0 + 6, 46, 3.4, 24, '#C9D1DB', { rx: 1.7 });
      F += R(DX0 + 14, 62, 20, 12, '#fff', { rx: 2, stroke: teal, strokeWidth: 1.2 });   // cartelito en blanco
    }
    // cajon de la cortina o dintel
    F += R(DX0 - 6, vz1 - 0.5, DX1 - DX0 + 12, 4, '#2B4A72', { rx: 1 });
    p.plano('y', D, F);

    // ---- lateral derecho (plano x = W) ----
    var Sd = '';
    Sd += R(0, 0, D, 12, '#38577F');
    Sd += R(14, 44, 34, 50, '#FFFFFF', { rx: 3, stroke: '#CFC2A8', strokeWidth: 1 });
    Sd += R(17, 47, 28, 44, p.lg([[0, '#CDEAF6'], [1, '#7DB6D8']], 0, 0, 0, 1), { rx: 1.5 }) + R(30, 47, 2.4, 44, '#fff');
    Sd += Po([[17, 47], [30, 47], [17, 74]], '#fff', { opacity: 0.35 });
    Sd += R(D - 18, 14, 5, H - 24, '#B4A88F', { rx: 2.5 });       // bajante
    p.plano('x', W, Sd);

    // ---- toldo rayado teal/blanco ----
    if (o.toldo !== false) {
      var ax0 = 6, ax1 = W - 6, ns = 14, ws = (ax1 - ax0) / ns, zt = 136, zb = 122, dep = 18;
      var gTe = p.lg([[0, '#2EDAC6'], [1, '#0E9F90']], 0, 0, 0, 1), gBl = p.lg([[0, '#FFFFFF'], [1, '#DCE4EE']], 0, 0, 0, 1);
      var sup = '', val = '';
      for (var k = 0; k < ns; k++) {
        var xa = ax0 + k * ws, xb = xa + ws, col = k % 2 ? gBl : gTe;
        sup += Po([P3(xa, D, zt), P3(xb, D, zt), P3(xb, D + dep, zb), P3(xa, D + dep, zb)], col, { stroke: 'rgba(0,0,0,0.05)', strokeWidth: 0.4 });
        // faldon con borde ondulado (se dibuja en el plano y = D + dep)
        var pts = [[xa, zb], [xb, zb]], r_ = ws / 2, mid = xa + r_;
        for (var t = 0; t <= 8; t++) { var an = Math.PI * t / 8; pts.push([mid + r_ * Math.cos(an), zb - 7 - r_ * 0.7 * Math.sin(an)]); }
        val += Po(pts, k % 2 ? '#F4F7FB' : '#12AE9E', { stroke: 'rgba(0,0,0,0.08)', strokeWidth: 0.5 });
      }
      p.out.push(Po([P3(ax1, D, zt), P3(ax1, D + dep, zb), P3(ax1, D + dep, zb - 7), P3(ax1, D, zt - 8)], '#0C8A7D'));
      p.out.push(sup);
      p.plano('y', D + dep, val);
      p.out.push(Li(P3(ax0, D + dep, zb)[0], P3(ax0, D + dep, zb)[1], P3(ax1, D + dep, zb)[0], P3(ax1, D + dep, zb)[1], '#fff', 1, { opacity: 0.5 }));
    }

    // ---- accesorios en banqueta: maceta con planta ----
    var mx = 176, my = D + 14;
    p.sombraElipse(mx, my, 10, { op: 0.3 });
    p.tube('z', mx, my, 0, 15, 7.5, '#C8744A', { tapa: '#5B3A28', stops: [[0, '#E39A73'], [0.3, '#DD8A5F'], [0.6, '#C8744A'], [1, '#8E4A2B']] });
    var pl = p.P(mx, my, 15);
    var gL = p.lg([[0, '#4ADE80'], [1, '#12803D']], 0, 0, 1, 1);
    [[-9, -20, -28, 7, 12], [0, -26, 4, 8, 13], [9, -18, 30, 6, 11], [-3, -12, -60, 5, 9], [4, -12, 60, 5, 9]].forEach(function (L_) {
      p.out.push('<ellipse cx="' + f(pl[0] + L_[0]) + '" cy="' + f(pl[1] + L_[1]) + '" rx="' + L_[3] + '" ry="' + L_[4] + '" fill="' + gL + '" transform="rotate(' + L_[2] + ' ' + f(pl[0] + L_[0]) + ' ' + f(pl[1] + L_[1]) + ')"/>');
    });
    // ---- azotea: tinaco y equipo de aire ----
    var zr = H + 9.2;
    p.tube('z', 36, 34, zr, 22, 15, '#E9EEF4', { tapa: '#C3CEDB', stops: [[0, '#FFFFFF'], [0.3, '#F2F6FA'], [0.6, '#C9D3DF'], [1, '#8795A9']] });
    p.tube('z', 36, 34, zr + 22, 3, 6, '#2F6FD1');
    p.box(128, 20, zr, 36, 26, 22, { c: '#D9E1EB' });
    p.plano('z', zr + 22, Ci(146, 33, 9, '#2B3647') + Ci(146, 33, 2.4, '#8A97AA') + Li(137, 33, 155, 33, '#8A97AA', 1) + Li(146, 24, 146, 42, '#8A97AA', 1));
    return p.render();
  };

  /* =====================================================================
     CUARTO INTERIOR - cuarto_interior({x,y,escala,luz,contacto,llave,hueco})
     Esquina de cuarto: 2 paredes + piso. Origen = esquina interior en el piso.
       luz      true -> foco colgante encendido con cono de luz calida
       contacto true -> contacto electrico en la pared trasera derecha
       llave    true -> llave de agua con tubo en la pared trasera izquierda
       hueco    true (def.) -> marca punteada teal donde ira el equipo
                {x,y,w,d} para personalizarla (coordenadas del mundo, piso)
     El centro del hueco se obtiene con LIB3D.punto({x,y,escala}, HX, HY, 0)
     (por defecto HX=95, HY=92). Medidas del cuarto: W=190 (x), D=170 (y), H=140.
     ===================================================================== */
  LIB3D.cuarto_interior = function (o) {
    o = o || {};
    var p = new Pz(o), teal = '#14B8A6';
    var W = 190, D = 170, H = 140, T = 9;
    var P3 = p.P.bind(p);
    p.sombraCaja(0, 0, W, D, { pad: 6, blur: 9, op: 0.2, z: -10, dx: 12, dy: 8 });
    // piso con losetas
    p.box(0, 0, -10, W, D, 10, { c: '#B8C3D1', top: '#DCE3EC', left: '#B3BECC', right: '#8E9BAE' });
    var Lz = '';
    for (var i = 1; i < 6; i++) Lz += Li(i * W / 6, 0, i * W / 6, D, '#C4CDD9', 1, { opacity: 0.9 });
    for (var j = 1; j < 5; j++) Lz += Li(0, j * D / 5, W, j * D / 5, '#C4CDD9', 1, { opacity: 0.9 });
    p.plano('z', 0, Lz);
    // oclusion ambiental a lo largo de las paredes
    var gAo = p.lg([[0, '#0F2A47', 0.22], [1, '#0F2A47', 0]], 0, 0, 0, 1);
    p.plano('z', 0, R(0, 0, W, 20, gAo));
    p.plano('z', 0, R(0, 0, 20, D, p.lg([[0, '#0F2A47', 0.22], [1, '#0F2A47', 0]], 0, 0, 1, 0)));
    // hueco para el equipo
    var hz = o.hueco === false ? null : (o.hueco && o.hueco.w ? o.hueco : { x: 52, y: 52, w: 86, d: 80 });
    if (hz) {
      var Hh = R(hz.x, hz.y, hz.w, hz.d, teal, { opacity: 0.14, rx: 3 }) +
        R(hz.x, hz.y, hz.w, hz.d, 'none', { rx: 3, stroke: teal, strokeWidth: 2.4, strokeDasharray: '9 6', strokeLinecap: 'round' });
      [[hz.x, hz.y, 1, 1], [hz.x + hz.w, hz.y, -1, 1], [hz.x + hz.w, hz.y + hz.d, -1, -1], [hz.x, hz.y + hz.d, 1, -1]].forEach(function (c) {
        Hh += Pa('M' + c[0] + ' ' + (c[1] + c[3] * 14) + ' V' + c[1] + ' H' + (c[0] + c[2] * 14), 'none', { stroke: '#0E8F82', strokeWidth: 3.2, strokeLinecap: 'round', strokeLinejoin: 'round' });
      });
      p.plano('z', 0.2, Hh);
    }
    // pared trasera derecha (plano y = 0, se ve su cara interior)
    p.box(-T, -T, 0, W + T, T, H, { c: '#F6F1E7', top: '#FFFFFF', right: '#CFC6B4' });
    var Aw = '';
    var gW = p.lg([[0, '#FFFFFF', 0.0], [1, '#0F2A47', 0.1]], 0, 0, 1, 0);
    Aw += R(0, 0, W, H, gW);
    Aw += R(0, 0, W, 8, '#E9E1D2') + R(0, 8, W, 1.4, '#fff', { opacity: 0.9 });
    // contacto electrico
    if (o.contacto) {
      Aw += R(W - 52, 30, 17, 26, '#000', { rx: 3, opacity: 0.18, transform: 'translate(1.5 -1.5)' });
      Aw += R(W - 52, 30, 17, 26, p.lg([[0, '#FFFFFF'], [1, '#D8DEE7']], 0, 0, 1, 1), { rx: 3, stroke: '#B9C2CF', strokeWidth: 0.8 });
      Aw += R(W - 47.8, 43.5, 2.2, 6.4, '#2B3445', { rx: 1 }) + R(W - 41.8, 43.5, 2.2, 6.4, '#2B3445', { rx: 1 }) + Ci(W - 43.5, 36.5, 1.8, '#2B3445');
      Aw += Ci(W - 43.5, 54.2, 0, '#000');
    }
    p.plano('y', 0, Aw);
    // pared trasera izquierda (plano x = 0)
    p.box(-T, 0, 0, T, D, H, { c: '#F6F1E7', top: '#FFFFFF', left: '#E3DDCF', right: '#E4DCCB' });
    var Bw = '';
    Bw += R(0, 0, D, 8, '#D4C9B5') + R(0, 8, D, 1.4, '#fff', { opacity: 0.8 });
    Bw += R(0, 0, D, H, p.lg([[0, '#0F2A47', 0.1], [1, '#0F2A47', 0.03]], 0, 0, 1, 0));
    p.plano('x', 0, Bw);
    // llave de agua con tubo en la pared izquierda
    if (o.llave) {
      var ly = 50, lz = 58;
      p.tube('z', 3, ly, 0, lz - 3, 2.6, '#B77A4B');
      var q0 = p.P(3, ly, lz);
      p.out.push(Ci(q0[0], q0[1], 4.2, p.rg([[0, '#F0C59E'], [1, '#8A552F']], 0.35, 0.3, 0.7)));
      p.tube('x', 0, ly, lz, 16, 2.9, '#D5DCE5');
      p.tube('z', 14.5, ly, lz - 9, 9, 3, '#D5DCE5');
      p.tube('z', 7, ly, lz, 6, 1.5, '#C2CCD9');
      var hp = p.P(7, ly, lz + 6.5);
      p.out.push(El(hp[0], hp[1], 7, 2.8, '#E03E3E', { stroke: '#8E1F1F', strokeWidth: 0.6 }));
      var gp = p.P(14.5, ly, lz - 12);
      p.out.push(Pa('M' + f(gp[0]) + ' ' + f(gp[1] + 4) + ' C' + f(gp[0]) + ' ' + f(gp[1] + 4) + ' ' + f(gp[0] - 3.4) + ' ' + f(gp[1] + 9) + ' ' + f(gp[0] - 3.4) + ' ' + f(gp[1] + 12) + ' A3.4 3.4 0 0 0 ' + f(gp[0] + 3.4) + ' ' + f(gp[1] + 12) + ' Q' + f(gp[0] + 3.4) + ' ' + f(gp[1] + 9) + ' ' + f(gp[0]) + ' ' + f(gp[1] + 4) + ' Z', '#4C9AF0', { opacity: 0.95 }));
    }
    // foco colgante
    if (o.luz !== undefined) {
      var on = !!o.luz, bx = 96, by = 86, bz = 104;
      var bp = P3(bx, by, bz), fp = P3(bx, by, 0);
      if (on) {
        var gCone = p.lg([[0, '#FFE49A', 0.62], [1, '#FFE49A', 0.06]], 0, 0, 0, 1);
        var rr = 74;
        p.out.push(Po([[bp[0] - 6, bp[1]], [bp[0] + 6, bp[1]], [fp[0] + rr * RX, fp[1]], [fp[0] - rr * RX, fp[1]]], gCone));
        p.out.push(El(fp[0], fp[1], rr * RX, rr * RY, p.rg([[0, '#FFE49A', 0.62], [0.6, '#FFE49A', 0.3], [1, '#FFE49A', 0]], 0.5, 0.5, 0.5)));
      }
      var cz = p.lg([[0, '#2B3445', 0], [0.6, '#2B3445', 1], [1, '#2B3445', 1]], 0, 0, 0, 1);
      p.out.push(R(bp[0] - 0.9, bp[1] - 118, 1.8, 118, cz));
      p.tube('z', bx, by, bz + 2, 10, 3.8, '#3A4558', { tapa: '#566179' });
      var gB = on ? p.rg([[0, '#FFFFFF'], [0.35, '#FFF0B8'], [1, '#FFC94D']], 0.4, 0.35, 0.7) : p.rg([[0, '#F4F7FA'], [1, '#B6C0CC']], 0.4, 0.35, 0.7);
      if (on) p.out.push(Ci(bp[0], bp[1] - 2, 30, p.rg([[0, '#FFE49A', 0.75], [1, '#FFE49A', 0]], 0.5, 0.5, 0.5)));
      p.out.push(Ci(bp[0], bp[1] - 3, 9, gB, { stroke: on ? '#E8A93A' : '#9AA7B8', strokeWidth: 0.8 }));
    }
    return p.render();
  };


  /* =====================================================================
     ICONOS / BADGES  (todos aceptan {x, y, escala, espejo, rot})
     El origen (x, y) es el CENTRO del icono (salvo huellaPasos, trapo,
     cajasDesorden y piso, que usan el origen isometrico del piso).
     ===================================================================== */
  function sombraRedonda(p, r) {
    return Ci(1.5, r * 0.18 + 2, r * 1.0, '#0F2A47', { opacity: 0.28, filter: p.blur(r * 0.14 + 1) });
  }
  function envuelve(p, inner, o) {
    p.out.push((o && o.rot ? '<g transform="rotate(' + o.rot + ')">' : '<g>') + inner + '</g>');
    return p.render();
  }

  /* badge(n, {x,y,escala,r}) - circulo teal con numero blanco grande */
  LIB3D.badge = function (n, o) {
    o = o || {};
    var p = new Pz(o), r = o.r || 24, txt = String(n);
    var g = p.lg([[0, '#3DDCCB'], [1, '#0B8F82']], 0.2, 0, 0.8, 1);
    var s = sombraRedonda(p, r);
    s += Ci(0, 0, r, '#fff') + Ci(0, 0, r - 3, g);
    s += Pa('M' + (-r + 7) + ' -4 A' + (r - 7) + ' ' + (r - 7) + ' 0 0 1 ' + (r - 7) + ' -4 Q0 -14 ' + (-r + 7) + ' -4 Z', '#fff', { opacity: 0.22 });
    var fs = txt.length > 1 ? r * 1.05 : r * 1.4;
    s += el('text', { x: 0, y: f(fs * 0.36), textAnchor: 'middle', fill: '#fff', fontFamily: 'Segoe UI, Arial, Helvetica, sans-serif', fontSize: f(fs), fontWeight: 800 }, txt);
    return envuelve(p, s, o);
  };

  /* check - circulo verde con palomita */
  LIB3D.check = function (o) {
    o = o || {};
    var p = new Pz(o), r = 22;
    var g = p.lg([[0, '#4CD27A'], [1, '#13873A']], 0.2, 0, 0.8, 1);
    var s = sombraRedonda(p, r) + Ci(0, 0, r, '#fff') + Ci(0, 0, r - 3, g);
    s += Pa('M-9 1 L-2.5 8 L10 -7', 'none', { stroke: '#fff', strokeWidth: 6, strokeLinecap: 'round', strokeLinejoin: 'round' });
    s += Pa('M-14 -6 A17 17 0 0 1 14 -6 Q0 -12 -14 -6 Z', '#fff', { opacity: 0.2 });
    return envuelve(p, s, o);
  };

  /* cruz - circulo rojo con X */
  LIB3D.cruz = function (o) {
    o = o || {};
    var p = new Pz(o), r = 22;
    var g = p.lg([[0, '#F26B6B'], [1, '#B72424']], 0.2, 0, 0.8, 1);
    var s = sombraRedonda(p, r) + Ci(0, 0, r, '#fff') + Ci(0, 0, r - 3, g);
    s += Li(-8, -8, 8, 8, '#fff', 6) + Li(8, -8, -8, 8, '#fff', 6);
    s += Pa('M-14 -6 A17 17 0 0 1 14 -6 Q0 -12 -14 -6 Z', '#fff', { opacity: 0.2 });
    return envuelve(p, s, o);
  };

  /* sol - luz natural / buena iluminacion */
  LIB3D.sol = function (o) {
    o = o || {};
    var p = new Pz(o);
    var s = Ci(0, 0, 46, p.rg([[0, '#FFE08A', 0.55], [1, '#FFE08A', 0]], 0.5, 0.5, 0.5));
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6, r0 = 23, r1 = i % 2 ? 31 : 36;
      s += Li(Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(a) * r1, Math.sin(a) * r1, '#FFB41F', 4.6);
    }
    s += Ci(1.2, 2.5, 17.5, '#E58E0C', { opacity: 0.35 });
    s += Ci(0, 0, 17.5, p.rg([[0, '#FFF3B0'], [0.55, '#FFD43B'], [1, '#FFA91F']], 0.38, 0.32, 0.8));
    s += Ci(-6, -7, 5, '#fff', { opacity: 0.5 });
    return envuelve(p, s, o);
  };

  /* foco - idea / luz artificial / "enciende la luz" */
  LIB3D.foco = function (o) {
    o = o || {};
    var p = new Pz(o), on = o.encendido !== false;
    var s = '';
    if (on) {
      s += Ci(0, -6, 44, p.rg([[0, '#FFE08A', 0.6], [1, '#FFE08A', 0]], 0.5, 0.5, 0.5));
      [[-30, -32], [0, -42], [30, -32], [-38, -4], [38, -4]].forEach(function (q, i) {
        var m = Math.hypot(q[0], q[1] + 6), ux = q[0] / m, uy = (q[1] + 6) / m;
        s += Li(ux * 26, -6 + uy * 26, ux * 36, -6 + uy * 36, '#FFB41F', 4);
      });
    }
    var gv = on ? p.rg([[0, '#FFFFFF'], [0.35, '#FFF1B3'], [1, '#FFC94D']], 0.4, 0.32, 0.75) : p.rg([[0, '#F4F7FA'], [1, '#B6C0CC']], 0.4, 0.32, 0.75);
    s += Pa('M-9 12 C-9 6 -17 2 -17 -8 A17 17 0 0 1 17 -8 C17 2 9 6 9 12 Z', gv, { stroke: on ? '#E8A93A' : '#9AA7B8', strokeWidth: 1.2 });
    s += Pa('M-4 10 L-4 -3 L0 1 L4 -3 L4 10', 'none', { stroke: on ? '#E8A93A' : '#9AA7B8', strokeWidth: 1.4, strokeLinecap: 'round', strokeLinejoin: 'round' });
    s += R(-8, 12, 16, 4.5, '#8996A9', { rx: 1.5 }) + R(-7, 17, 14, 4.2, '#6B788C', { rx: 1.5 }) + R(-4, 21, 8, 3.6, '#4A5568', { rx: 1.8 });
    s += Pa('M-12 -14 A12 12 0 0 1 -3 -22', 'none', { stroke: '#fff', strokeWidth: 3, strokeLinecap: 'round', opacity: 0.8 });
    return envuelve(p, s, o);
  };

  /* flechaCurva - flecha que da la vuelta ("gira", "da un paso atras")
     {color, rot, espejo, largo} */
  LIB3D.flechaCurva = function (o) {
    o = o || {};
    var p = new Pz(o), c = o.color || '#14B8A6', L = o.largo || 52;
    var d = 'M' + (-L) + ' 18 Q0 ' + (-L * 1.15) + ' ' + L + ' 18';
    var s = Pa(d, 'none', { stroke: '#0F2A47', strokeWidth: 12, strokeLinecap: 'round', opacity: 0.16, transform: 'translate(2 5)', filter: p.blur(2) });
    s += Pa(d, 'none', { stroke: oscurece(c, 0.3), strokeWidth: 12.5, strokeLinecap: 'round' });
    s += Pa(d, 'none', { stroke: c, strokeWidth: 9, strokeLinecap: 'round' });
    s += Pa(d, 'none', { stroke: aclara(c, 0.5), strokeWidth: 2.4, strokeLinecap: 'round', opacity: 0.8, transform: 'translate(-1.5 -2)' });
    // punta de flecha segun la tangente final (L,18)-(0,-1.15L)
    var tx = L, ty = 18 + L * 1.15, m = Math.hypot(tx, ty); tx /= m; ty /= m;
    var nx = -ty, ny = tx, ex = L + tx * 6, ey = 18 + ty * 6;
    var head = [[ex + tx * 18, ey + ty * 18], [ex + nx * 14, ey + ny * 14], [ex - nx * 14, ey - ny * 14]];
    s += Po(head, oscurece(c, 0.3), { strokeLinejoin: 'round', stroke: oscurece(c, 0.3), strokeWidth: 3 }) + Po(head, c, { strokeLinejoin: 'round', stroke: c, strokeWidth: 1.5 });
    return envuelve(p, s, o);
  };

  /* huellaPasos({n, x, y, escala}) - huellas sobre el piso en isometrico, a lo largo del eje x.
     (x,y) = inicio de la primera huella en pantalla. */
  LIB3D.huellaPasos = function (o) {
    o = o || {};
    var p = new Pz(o), n = o.n || 10, paso = o.paso || 26, col = o.color || '#14B8A6';
    var s = '';
    for (var i = 0; i < n; i++) {
      var izq = i % 2 === 0, u = i * paso, v = izq ? -8 : 8, op = 1 - i * (0.55 / Math.max(1, n - 1));
      var g = '<g transform="translate(' + u + ' ' + v + ') rotate(' + (izq ? -6 : 6) + ')" opacity="' + f(op) + '">' +
        El(6, 0, 8.6, 6, col) + El(-9.5, 0, 5.2, 4.3, col) + R(-8, -2.1, 11, 4.2, col, { rx: 2 }) +
        Pa('M1 -4.6 Q6 -1 1 4.6 M7 -4.8 Q12 -1.4 7 4.8', 'none', { stroke: '#fff', strokeWidth: 1.1, opacity: 0.5, strokeLinecap: 'round' }) + '</g>';
      s += g;
    }
    // sombrita bajo las huellas para que "toquen" el piso
    p.out.push(p.planoS('z', 0, s));
    return p.render();
  };

  /* trapo({x,y,escala}) - pano de microfibra doblado con destellos de limpieza */
  LIB3D.trapo = function (o) {
    o = o || {};
    var p = new Pz(o), c = o.color || '#FFC94D';
    p.sombraCaja(0, 0, 44, 34, { pad: 3, blur: 3, op: 0.3 });
    p.box(0, 0, 0, 44, 34, 4.5, { c: c, top: aclara(c, 0.3), right: oscurece(c, 0.3) });
    p.cajaGirada(23, 17, 4.5, 36, 27, 4, 7, aclara(c, 0.05), { top: aclara(c, 0.38) });
    var tx = '';
    for (var i = 0; i < 6; i++) tx += Li(6 + i * 4.5, 5, 6 + i * 4.5, 29, '#fff', 0.8, { opacity: 0.35 });
    p.plano('z', 8.6, '<g transform="rotate(7 23 17)">' + tx + '</g>');
    p.plano('z', 8.7, Pa('M8 6 L38 6', 'none', { stroke: oscurece(c, 0.15), strokeWidth: 1, opacity: 0.35 }));
    // brillos
    var star = function (x, y, r, col, op) {
      return Pa('M' + x + ' ' + (y - r) + ' Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y + r) + ' Q' + x + ' ' + y + ' ' + (x - r) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y - r) + ' Z', col, { opacity: op });
    };
    var q = p.P(44, -6, 22);
    p.out.push(star(q[0], q[1], 13, '#fff', 1) + star(q[0] + 18, q[1] - 14, 8, '#FFF3B0', 1) + star(q[0] - 14, q[1] - 16, 6, '#fff', 0.9));
    return p.render();
  };

  /* mano - mano con el dedo indice tocando; "toque" dibuja ondas teal en la punta.
     (x,y) = PUNTA del dedo. {x,y,escala,rot,toque,piel} */
  LIB3D.mano = function (o) {
    o = o || {};
    var p = new Pz(o), piel = o.piel || '#E3AE84', osc = oscurece(piel, 0.14), s = '';
    if (o.toque !== false) {
      s += Ci(0, 0, 22, 'none', { stroke: '#14B8A6', strokeWidth: 2.4, opacity: 0.35 }) + Ci(0, 0, 14, 'none', { stroke: '#14B8A6', strokeWidth: 2.6, opacity: 0.6 }) + Ci(0, 0, 6, '#14B8A6', { opacity: 0.55 });
    }
    // manga
    s += '<g transform="rotate(-28 40 96)">' + R(14, 84, 48, 40, '#1F3A5F', { rx: 8 }) + R(14, 84, 48, 7, '#14B8A6', { rx: 3 }) + '</g>';
    // pulgar
    s += el('ellipse', { cx: 15, cy: 66, rx: 6.4, ry: 15, fill: osc, transform: 'rotate(38 15 66)' });
    // palma
    s += el('ellipse', { cx: 33, cy: 66, rx: 22, ry: 25, fill: piel, transform: 'rotate(-26 33 66)' });
    // dedos doblados
    [[42, 49], [49, 56], [54, 64]].forEach(function (c, i) {
      s += el('ellipse', { cx: c[0], cy: c[1], rx: 6.8, ry: 11.5 - i * 1.3, fill: i % 2 ? piel : aclara(piel, 0.04), stroke: osc, strokeWidth: 0.8, transform: 'rotate(-62 ' + c[0] + ' ' + c[1] + ')' });
    });
    // indice
    s += Pl([[0, 0], [16, 38]], osc, 12.6) + Pl([[0, 0], [16, 38]], piel, 11.6) + Pl([[-0.6, 1.2], [4, 11]], aclara(piel, 0.3), 3.6, { opacity: 0.7 });
    s += Pa('M-3 4 Q0 6 3 4', 'none', { stroke: osc, strokeWidth: 1, opacity: 0.6 });
    return envuelve(p, s, o);
  };

  /* cajasDesorden - cajas, caja de herramientas, mochila y cables tirados */
  LIB3D.cajasDesorden = function (o) {
    o = o || {};
    var p = new Pz(o);
    p.sombraCaja(-8, -6, 120, 86, { pad: 4, blur: 7, op: 0.28, dx: 6, dy: 3 });
    // carton grande
    var car = '#C99A62';
    p.box(0, 0, 0, 44, 36, 30, { c: car, top: '#E4BE85', right: '#9B7342' });
    p.plano('z', 30, R(17, 0, 10, 36, '#EFD9AE', { opacity: 0.95 }));
    p.plano('y', 36, R(17, 14, 10, 16, '#EFD9AE', { opacity: 0.9 }) + R(3, 4, 10, 6, '#9B7342', { opacity: 0.45, rx: 1 }));
    // carton girado encima
    p.cajaGirada(21, 17, 30, 32, 26, 22, 18, '#D4A870', { top: '#EBC994' });
    // carton chico caido a un lado
    p.cajaGirada(66, 16, 0, 26, 24, 20, -16, '#BE8E58', { top: '#DDB77E' });
    // caja de herramientas (roja)
    p.cajaGirada(64, 56, 0, 38, 20, 17, -6, '#E0453E', { top: '#F26B5E' });
    p.tube('x', 56, 55, 17, 16, 1.7, '#7D8798');
    p.tube('z', 56, 55, 16.5, 4, 1.7, '#7D8798');
    p.tube('z', 72, 55, 16.5, 4, 1.7, '#7D8798');
    // llave inglesa tirada
    var w = p.P(100, 52, 0.6);
    p.out.push('<g transform="translate(' + f(w[0]) + ' ' + f(w[1]) + ') rotate(18)">' + Li(-16, 0, 14, 0, '#B7C2D1', 5) + Li(-16, -0.8, 14, -0.8, '#fff', 1.2, { opacity: 0.6 }) + Ci(-18, 0, 6.2, 'none', { stroke: '#B7C2D1', strokeWidth: 4 }) + '</g>');
    // cables enredados
    var cb = p.P(8, 62, 1);
    p.out.push('<g transform="translate(' + f(cb[0]) + ' ' + f(cb[1]) + ')">' +
      Pa('M-26 4 C-14 -16 6 -8 10 4 C14 16 -8 18 -6 6 C-4 -6 20 -6 28 4', 'none', { stroke: '#2B3445', strokeWidth: 3.6, strokeLinecap: 'round' }) +
      Pa('M-26 4 C-14 -16 6 -8 10 4', 'none', { stroke: '#8795A9', strokeWidth: 0.9, strokeLinecap: 'round', opacity: 0.8 }) +
      Pa('M-22 10 C-12 20 0 20 6 12', 'none', { stroke: '#14B8A6', strokeWidth: 3, strokeLinecap: 'round' }) + '</g>');
    // mochila apoyada (vista de frente, ligeramente inclinada)
    var mb = p.P(78, 66, 0);
    var gM = p.lg([[0, '#3E5F8F'], [1, '#1B3354']], 0, 0, 1, 1);
    p.out.push('<g transform="translate(' + f(mb[0] + 2) + ' ' + f(mb[1] + 6) + ') rotate(-7)">' +
      El(0, 1, 26, 5, '#0F2A47', { opacity: 0.25, filter: p.blur(2.5) }) +
      Pa('M-20 0 L-22 -34 Q-22 -52 0 -52 Q22 -52 22 -34 L20 0 Q20 4 14 4 L-14 4 Q-20 4 -20 0 Z', gM, { stroke: '#142540', strokeWidth: 1 }) +
      R(-14, -24, 28, 22, '#25456F', { rx: 5, stroke: '#14B8A6', strokeWidth: 1 }) + Li(-14, -16, 14, -16, '#14B8A6', 1.6, { strokeDasharray: '3 2.4', opacity: 0.9 }) +
      Pa('M-9 -50 Q0 -62 9 -50', 'none', { stroke: '#142540', strokeWidth: 3.6, strokeLinecap: 'round' }) +
      R(-5, -20, 10, 4.5, '#C9D3E0', { rx: 2 }) +
      Pa('M-16 -44 Q-12 -30 -16 -14', 'none', { stroke: '#fff', strokeWidth: 2, opacity: 0.22, strokeLinecap: 'round' }) + '</g>');
    return p.render();
  };

  /* piso - losa isometrica para apoyar una pieza: piso({x,y,escala,w,d,color}) */
  LIB3D.piso = function (o) {
    o = o || {};
    var p = new Pz(o), w = o.w || 260, d = o.d || 220, c = o.color || '#DCE4EE';
    p.sombraCaja(0, 0, w, d, { pad: 6, blur: 10, op: 0.2, z: -8, dx: 8, dy: 6 });
    p.box(0, 0, -8, w, d, 8, { c: c, top: aclara(c, 0.5), right: oscurece(c, 0.2) });
    var g = '';
    for (var i = 1; i < 8; i++) g += Li(i * w / 8, 0, i * w / 8, d, '#C3CEDC', 0.8, { opacity: 0.7 });
    for (var j = 1; j < 7; j++) g += Li(0, j * d / 7, w, j * d / 7, '#C3CEDC', 0.8, { opacity: 0.7 });
    p.plano('z', 0, g);
    return p.render();
  };


})(typeof window !== 'undefined' ? window : this);

/* =====================================================================
   A GRANEL 24-7 - escenas de la guia de grabacion (v5)
   window.AG_ESCENAS = { s01 ... s25 } -> cada valor es un <svg viewBox="0 0 800 450">
   Construido con LIB3D (se carga antes). Clases y keyframes con prefijo ag-.
   Pieza propia: vm() = maquina vending con tapa al ras (sin "sombrero"),
   despacho con garrafon translucido que se llena (animado).
   ===================================================================== */
(function (global) {
  'use strict';
  var L = global.LIB3D, N = L._n;
  var R = N.R, Ci = N.Ci, El = N.El, Pa = N.Pa, Po = N.Po, Li = N.Li, Pl = N.Pl, Pz = N.Pz, mg = N.mg, el = N.el;
  var f = N.f;
  var TEAL = '#14B8A6', NAVY = '#1F3A5F', BG = '#EDF2F7';
  var _u = 0;
  function uid() { return 'agq' + (++_u); }

  /* ---------- animaciones (todas con prefijo ag-) ---------- */
  var CSS = '<style>' +
    '.ag-nivel{transform-box:fill-box;transform-origin:50% 100%;animation:ag-llena 4.4s ease-in-out infinite}' +
    '.ag-nivelI{transform-box:fill-box;transform-origin:50% 0%;animation:ag-llena 4.4s ease-in-out infinite}' +
    '@keyframes ag-llena{0%{transform:scaleY(.05);opacity:1}78%{transform:scaleY(1);opacity:1}92%{transform:scaleY(1);opacity:1}100%{transform:scaleY(1);opacity:0}}' +
    '.ag-chorro{stroke-dasharray:3.5 3.5;animation:ag-cae .45s linear infinite}' +
    '@keyframes ag-cae{to{stroke-dashoffset:-7}}' +
    '.ag-pulso{transform-box:fill-box;transform-origin:50% 50%;animation:ag-pulso 1.7s ease-in-out infinite}' +
    '@keyframes ag-pulso{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.05);opacity:.7}}' +
    '.ag-onda{transform-box:fill-box;transform-origin:50% 50%;animation:ag-onda 1.6s ease-out infinite}' +
    '@keyframes ag-onda{0%{transform:scale(.3);opacity:.9}100%{transform:scale(1.6);opacity:0}}' +
    '.ag-brilla{transform-box:fill-box;transform-origin:50% 50%;animation:ag-brilla 1.9s ease-in-out infinite}' +
    '@keyframes ag-brilla{0%,100%{transform:scale(.4);opacity:.15}50%{transform:scale(1);opacity:1}}' +
    '.ag-limpia{animation:ag-limpia 2.2s ease-in-out infinite}' +
    '@keyframes ag-limpia{0%,100%{transform:translate(-30px,12px)}25%{transform:translate(8px,-14px)}50%{transform:translate(30px,10px)}75%{transform:translate(-10px,-12px)}}' +
    '.ag-paso{opacity:.55;animation:ag-paso 3.4s ease-in-out infinite}' +
    '@keyframes ag-paso{0%,100%{opacity:.3}16%,52%{opacity:1}}' +
    '.ag-flujo{stroke-dasharray:2 15;animation:ag-flujo 1s linear infinite}' +
    '@keyframes ag-flujo{to{stroke-dashoffset:-17}}' +
    '.ag-marcha{stroke-dasharray:16 12;animation:ag-marcha 1.6s linear infinite}' +
    '@keyframes ag-marcha{to{stroke-dashoffset:-28}}' +
    '.ag-gota{animation:ag-gota 1.3s ease-in infinite}' +
    '@keyframes ag-gota{0%{transform:translateY(-8px);opacity:0}20%{opacity:1}100%{transform:translateY(34px);opacity:0}}' +
    '.ag-led{animation:ag-led 2.2s ease-in-out infinite}' +
    '@keyframes ag-led{0%,100%{opacity:.55}50%{opacity:1}}' +
    '.ag-flota{animation:ag-flota 3s ease-in-out infinite}' +
    '@keyframes ag-flota{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}' +
    '.ag-panH{animation:ag-panH 6s ease-in-out infinite}' +
    '@keyframes ag-panH{0%{transform:translateX(0);opacity:0}8%{transform:translateX(0);opacity:1}18%{transform:translateX(0)}78%{transform:translateX(-224px);opacity:1}90%,100%{transform:translateX(-224px);opacity:0}}' +
    '.ag-panV{animation:ag-panV 6s ease-in-out infinite}' +
    '@keyframes ag-panV{0%{transform:translateY(0);opacity:0}8%{transform:translateY(0);opacity:1}18%{transform:translateY(0)}78%{transform:translateY(316px);opacity:1}90%,100%{transform:translateY(316px);opacity:0}}' +
    '</style>';

  function marco(inner) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><rect width="800" height="450" fill="' + BG + '"/>' + CSS + inner + '</svg>';
  }
  function tr(x, y, inner, extra) { return '<g transform="translate(' + f(x) + ' ' + f(y) + ')' + (extra || '') + '">' + inner + '</g>'; }
  function cls(c, inner, st) { return '<g class="' + c + '"' + (st ? ' style="' + st + '"' : '') + '>' + inner + '</g>'; }
  function lgrad(stops, x1, y1, x2, y2) {
    var i = uid();
    return { id: 'url(#' + i + ')', def: '<linearGradient id="' + i + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '">' + stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] !== undefined ? ' stop-opacity="' + s[2] + '"' : '') + '/>'; }).join('') + '</linearGradient>' };
  }
  function rgrad(stops) {
    var i = uid();
    return { id: 'url(#' + i + ')', def: '<radialGradient id="' + i + '">' + stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] !== undefined ? ' stop-opacity="' + s[2] + '"' : '') + '/>'; }).join('') + '</radialGradient>' };
  }
  function suelo(cx, cy, rx, ry) { return El(cx, cy, rx, ry || 20, '#0F2A47', { opacity: 0.07 }); }
  function sombraRect(x, y, w, h, rx, op) { return R(x + 3, y + 8, w, h, '#0F2A47', { rx: rx, opacity: op || 0.13, filter: 'blur(7px)' }); }
  function tarjeta(x, y, w, h, borde, bw) {
    return sombraRect(x, y, w, h, 22) + R(x, y, w, h, '#fff', { rx: 22, stroke: borde || '#fff', strokeWidth: bw || 0 });
  }
  function estrella(x, y, r, col, cl, st) {
    var d = 'M' + x + ' ' + (y - r) + ' Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y + r) + ' Q' + x + ' ' + y + ' ' + (x - r) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y - r) + ' Z';
    return cls(cl || 'ag-brilla', Pa(d, col || '#fff'), st);
  }

  /* ---------- personas / iconos (atajos) ---------- */
  function tec(x, y, s, pose, esp) { return L.tecnico({ x: x, y: y, escala: s, pose: pose, espejo: !!esp }); }
  function cli(x, y, s, pose, esp) { return L.cliente({ x: x, y: y, escala: s, pose: pose, espejo: !!esp }); }
  function bd(n, x, y, s) { return L.badge(n, { x: x, y: y, escala: s || 1 }); }
  function ok(x, y, s) { return L.check({ x: x, y: y, escala: s || 1 }); }
  function no(x, y, s) { return L.cruz({ x: x, y: y, escala: s || 1 }); }
  function cel(x, y, alto, cont, o) { return L.celular(mg({ x: x, y: y, alto: alto, contenido: cont, ui: false }, o || {})); }

  /* ---------- huellas ---------- */
  function pie() {
    return El(6, 0, 8.6, 6, TEAL) + El(-9.5, 0, 5.2, 4.3, TEAL) + R(-8, -2.1, 11, 4.2, TEAL, { rx: 2 }) +
      Pa('M1 -4.6 Q6 -1 1 4.6 M7 -4.8 Q12 -1.4 7 4.8', 'none', { stroke: '#fff', strokeWidth: 1.1, opacity: 0.5, strokeLinecap: 'round' });
  }
  /* huellas horizontales sobre el piso (vista lateral) */
  function huellasH(x, y, n, paso, sc) {
    var s = '';
    for (var i = 0; i < n; i++) {
      s += '<g class="ag-paso" style="animation-delay:' + (i * 0.26).toFixed(2) + 's" transform="translate(' + f(x + i * paso) + ' ' + f(y + (i % 2 ? 5 : -5)) + ') scale(' + sc + ' ' + f(sc * 0.55) + ')">' + pie() + '</g>';
    }
    return s;
  }
  /* huellas isometricas sobre el piso (a lo largo del eje x del mundo) */
  function huellasIso(x, y, esc, n, paso) {
    var p = new Pz({ x: x, y: y, escala: esc }), s = '';
    for (var i = 0; i < n; i++) {
      var izq = i % 2 === 0;
      s += '<g class="ag-paso" style="animation-delay:' + (i * 0.26).toFixed(2) + 's" transform="translate(' + (i * paso) + ' ' + (izq ? -8 : 8) + ') rotate(' + (izq ? -6 : 6) + ')">' + pie() + '</g>';
    }
    p.out.push(p.planoS('z', 0, s));
    return p.render();
  }

  /* =====================================================================
     vm() - maquina vending A Granel, tapa al ras (sin "sombrero")
       {x,y,escala,encendido,llena,garrafon,agua}
       llena:true -> garrafon translucido que se llena + chorro animado
     ===================================================================== */
  function vm(o) {
    o = o || {};
    var p = new Pz(o), on = !!o.encendido, W = 64, D = 56, H = 184, teal = TEAL, navy = NAVY;
    p.sombraCaja(0, 0, W, D, { pad: 9, blur: 7, op: 0.3, dx: 8, dy: 4 });
    if (on) {
      var gg = p.rg([[0, teal, 0.34], [1, teal, 0]], 0.5, 0.5, 0.5), c0 = p.P(W / 2 - 4, D + 26, 0);
      p.out.push(El(c0[0], c0[1], 82, 36, gg));
    }
    p.box(2, 2, 0, W - 4, D - 4, 12, { c: '#2A3A52' });
    p.box(0, 0, 12, W, D, H - 12 - 30, { c: '#E8EEF6' });
    p.box(0, 0, H - 30, W, D, 30, { c: '#2A4C80', top: '#6384B4' });

    /* ---- cara izquierda (frente): plano y = D ---- */
    var A = '';
    A += R(0, H - 30, W, 30, p.lg([[0, '#3A64A0'], [1, navy]], 0, 0, 0, 1));
    A += R(0, H - 33, W, 3, teal);
    A += R(6, H - 21, W - 12, 4.5, on ? '#B5FFF4' : '#40597B', { rx: 2.2 });
    if (on) A += R(6, H - 21, W - 12, 4.5, teal, { rx: 2.2, filter: p.blur(2.6), opacity: 0.95 });
    if (on) A += R(3.5, 97, 37, 49, teal, { rx: 5, filter: p.blur(4), opacity: 0.45 });
    A += R(5, 99, 34, 45, '#0E1624', { rx: 3.5, stroke: '#7E8DA6', strokeWidth: 0.9 });
    var gS = on ? p.lg([[0, '#1B4F9C'], [1, '#18C2B0']], 0, 0, 1, 1) : p.lg([[0, '#1B2638'], [1, '#0A101B']], 0, 0, 1, 1);
    A += R(7, 101, 30, 41, gS, { rx: 2.2 });
    if (on) {
      A += Pa('M22 136 C22 136 13.5 126 13.5 121.5 A8.5 8.5 0 0 0 30.5 121.5 C30.5 126 22 136 22 136 Z', '#fff', { opacity: 0.95 });
      A += Pa('M18.5 121 Q19 124.5 22 125.2', 'none', { stroke: '#7FD4FF', strokeWidth: 1.2, strokeLinecap: 'round' });
      A += R(10, 111, 24, 5.5, '#fff', { rx: 2.7, opacity: 0.85 }) + R(10, 104, 11, 5.2, '#fff', { rx: 2.4, opacity: 0.55 }) + R(23, 104, 11, 5.2, '#FFC94D', { rx: 2.4, opacity: 0.95 });
    } else {
      A += Po([[7, 101], [24, 101], [7, 124]], '#fff', { opacity: 0.08 });
    }
    // botonera
    A += R(43, 99, 15, 45, '#C3CEDC', { rx: 3, stroke: '#9FACBE', strokeWidth: 0.7 });
    A += R(45, 135, 11, 6, '#0E1624', { rx: 1.5 });
    if (on) A += R(46.5, 137.2, 8, 1.8, teal, { rx: 0.9 });
    for (var r_ = 0; r_ < 4; r_++) for (var c_ = 0; c_ < 3; c_++) {
      var bx = 45 + c_ * 3.9, by = 102 + r_ * 8;
      A += R(bx, by, 3.3, 6.2, '#8794A8', { rx: 1 }) + R(bx, by + 0.9, 3.3, 5.3, '#F7F9FC', { rx: 1 });
    }
    // lector de tarjeta + monedero
    A += R(43, 74, 15, 21, '#2A3A52', { rx: 3 });
    A += R(45, 87, 11, 3, '#05080D', { rx: 1.5 }) + R(45, 87, 11, 3, 'none', { rx: 1.5, stroke: '#7E8DA6', strokeWidth: 0.5 });
    A += R(49, 77, 3, 6.5, '#05080D', { rx: 1.5 });
    A += Ci(46.5, 91.8, 1.1, on ? '#1FA34C' : '#2F4A38') + Ci(50.5, 91.8, 1.1, on ? '#FFC94D' : '#4A4430');
    // ventanilla de despacho
    A += R(5, 16, 54, 54, '#C0CBDA', { rx: 5 });
    A += R(7, 18, 50, 50, p.lg([[0, '#2C3E57'], [1, '#0A111C']], 0, 0, 0, 1), { rx: 4 });
    A += R(8, 19, 48, 6, '#7A889D', { rx: 1.8 });
    for (var s_ = 0; s_ < 11; s_++) A += R(10 + s_ * 4.2, 20.2, 2.4, 3.4, '#1B2434', { rx: 0.6 });
    if (o.garrafon !== false) {
      if (o.llena) {
        var forma = R(18, 25.5, 28, 22, '#000', { rx: 7 }) + R(26, 45, 12, 7, '#000', { rx: 2 });
        var cl = p.clip(forma);
        var gA = p.lg([[0, '#6FB4FF'], [0.5, '#2F7BE6'], [1, '#1B4CA6']], 0, 0, 1, 0);
        A += R(18, 25.5, 28, 22, '#CFE4FF', { rx: 7, opacity: 0.32 }) + R(26, 45, 12, 7, '#CFE4FF', { rx: 2, opacity: 0.32 });
        A += '<g clip-path="' + cl + '"><g class="ag-nivelI">' + R(17, 25.5, 30, 24.5, gA) + '</g></g>';
        A += R(18, 25.5, 28, 22, 'none', { rx: 7, stroke: '#A9CFFB', strokeWidth: 0.9 }) + R(26, 45, 12, 7, 'none', { rx: 2, stroke: '#A9CFFB', strokeWidth: 0.9 });
        A += R(21, 37, 4.2, 8, '#fff', { opacity: 0.5, rx: 2 });
        A += '<line class="ag-chorro" x1="32" y1="56" x2="32" y2="36" stroke="#9BE0FF" stroke-width="2.6" stroke-linecap="round"/>';
      } else {
        var gJ = p.lg([[0, '#9CC6FA'], [0.45, '#3E86E8'], [1, '#1E4FA8']], 0, 0, 1, 0);
        A += R(18, 25.5, 28, 22, gJ, { rx: 7, opacity: 0.96 }) + R(26, 45, 12, 6, gJ, { rx: 2 }) + R(27.5, 50, 9, 3.2, '#1B3F8A', { rx: 1.2 });
        A += R(21, 38, 5, 8, '#fff', { opacity: 0.35, rx: 2.5 });
        if (o.agua) A += R(31.2, 30, 1.6, 22, '#8BD8FF', { opacity: 0.9 });
      }
    }
    A += R(22, 56, 20, 9, '#8DA0BA', { rx: 2.5 }) + R(22, 61.5, 20, 3.5, '#5D7089', { rx: 1.5 }) + R(29.5, 51.5, 5, 6, '#CCD6E3', { rx: 1.5 });
    A += R(23, 63.4, 18, 1, '#fff', { opacity: 0.35 });
    p.plano('y', D, A);

    /* ---- cara derecha (costado): plano x = W ---- */
    var B = '';
    B += R(0, H - 30, D, 30, p.lg([[0, navy], [1, '#162C49']], 0, 0, 0, 1));
    B += R(0, H - 33, D, 3, teal, { opacity: 0.85 });
    B += R(7, 26, D - 14, 110, '#CFD8E4', { rx: 4, stroke: '#A6B2C3', strokeWidth: 0.8 });
    for (var v_ = 0; v_ < 12; v_++) B += R(12, 32 + v_ * 8.6, D - 24, 3, '#8B99AD', { rx: 1.5 }) + R(12, 35.2 + v_ * 8.6, D - 24, 0.9, '#fff', { opacity: 0.7 });
    B += R(D - 14, 146, 8, 14, '#9EABBE', { rx: 2 }) + R(D - 12.2, 146, 4.4, 3, '#4A5870', { rx: 1.2 });
    p.plano('x', W, B);
    return p.render();
  }

  /* losa isometrica bajo una maquina con origen (mx,my) a escala s, margen a */
  function losaVM(mx, my, s, a) { return L.piso({ x: mx, y: my - a * s, escala: s, w: 64 + 2 * a, d: 56 + 2 * a }); }
  /* maquina sobre su losa */
  function equipo(mx, my, s, a, o) { return losaVM(mx, my, s, a) + vm(mg({ x: mx, y: my, escala: s, encendido: true }, o || {})); }

  /* =====================================================================
     contenidos de pantalla de celular (coordenadas 0..100 x 0..200)
     ===================================================================== */
  function fondoPant() {
    var g = lgrad([[0, '#E6EEF6'], [1, '#CFDCEA']], 0, 0, 0, 1);
    return '<defs>' + g.def + '</defs>' + R(0, 0, 100, 200, g.id) + R(0, 118, 100, 82, '#BCCADA') + R(0, 118, 100, 5, '#fff', { opacity: 0.35 });
  }
  function pantMaquina(sc, oy, extra) {
    return fondoPant() + vm(mg({ x: 50 - 3.5 * sc, y: oy, escala: sc, encendido: true }, extra || {}));
  }
  /* contenido para celular girado 90 grados: coordenadas centradas u en [-100,100], v en [-50,50] */
  function pantHorizontal(contenido) { return '<g transform="translate(50 100) rotate(-90)">' + contenido + '</g>'; }

  function panelPantalla() {
    var g = lgrad([[0, '#1B4F9C'], [1, '#18C2B0']], 0, 0, 1, 1), bg = lgrad([[0, '#E9EFF7'], [1, '#CBD6E4']], 0, 0, 0, 1);
    var s = '<defs>' + g.def + bg.def + '</defs>' + R(0, 0, 100, 200, bg.id);
    s += R(8, 22, 84, 156, '#E8EEF6', { rx: 9, stroke: '#B7C4D6', strokeWidth: 1.4 });
    s += R(12, 30, 76, 126, TEAL, { rx: 8, opacity: 0.35, filter: 'blur(6px)' });
    s += R(12, 30, 76, 126, '#0E1624', { rx: 8, stroke: '#7E8DA6', strokeWidth: 1.6 });
    s += R(16, 34, 68, 118, g.id, { rx: 5.5 });
    s += R(24, 42, 28, 9, '#fff', { rx: 4.5, opacity: 0.55 }) + R(56, 42, 20, 9, '#FFC94D', { rx: 4.5 });
    s += '<g transform="translate(50 88) scale(3.1 -3.1) translate(-22 -124.5)">' +
      Pa('M22 136 C22 136 13.5 126 13.5 121.5 A8.5 8.5 0 0 0 30.5 121.5 C30.5 126 22 136 22 136 Z', '#fff', { opacity: 0.97 }) +
      Pa('M18.5 121 Q19 124.5 22 125.2', 'none', { stroke: '#7FD4FF', strokeWidth: 1.3, strokeLinecap: 'round' }) + '</g>';
    s += R(24, 120, 52, 11, '#fff', { rx: 5.5, opacity: 0.9 }) + R(24, 136, 24, 11, '#fff', { rx: 5.5, opacity: 0.55 }) + R(52, 136, 24, 11, '#fff', { rx: 5.5, opacity: 0.55 });
    s += Pa('M16 34 L56 34 L16 82 Z', '#fff', { opacity: 0.09 });
    s += R(8, 184, 84, 8, '#2A4C80', { rx: 4 }) + R(14, 186.5, 72, 3, '#B5FFF4', { rx: 1.5, class: 'ag-led' });
    return s;
  }
  function panelBotonera() {
    var bg = lgrad([[0, '#E9EFF7'], [1, '#CBD6E4']], 0, 0, 0, 1);
    var s = '<defs>' + bg.def + '</defs>' + R(0, 0, 100, 200, bg.id);
    s += R(12, 22, 76, 160, '#C3CEDC', { rx: 10, stroke: '#9FACBE', strokeWidth: 1.2 });
    s += R(20, 31, 60, 26, '#0E1624', { rx: 5, stroke: '#7E8DA6', strokeWidth: 1 }) + R(26, 41, 48, 6, TEAL, { rx: 3 }) + R(26, 41, 48, 6, TEAL, { rx: 3, filter: 'blur(3px)', opacity: 0.8 });
    for (var r = 0; r < 4; r++) for (var c = 0; c < 3; c++) {
      var bx = 19 + c * 21.4, by = 66 + r * 27;
      var col = (r === 3 && c === 0) ? '#F26B5E' : (r === 3 && c === 2) ? '#35C76B' : (r === 3 && c === 1) ? '#FFD15C' : '#F7F9FC';
      s += R(bx, by + 2, 18, 22, '#7C8AA0', { rx: 5 }) + R(bx, by, 18, 21, col, { rx: 5 }) + R(bx + 2.5, by + 2, 13, 4, '#fff', { rx: 2, opacity: 0.55 });
      if (r === 1 && c === 1) s += Ci(bx + 9, by + 13, 1.6, '#7C8AA0');
    }
    return s;
  }
  function panelPago() {
    var bg = lgrad([[0, '#E9EFF7'], [1, '#CBD6E4']], 0, 0, 0, 1), gt = lgrad([[0, '#4F8DF0'], [1, '#1F4FA8']], 0, 0, 1, 1);
    var s = '<defs>' + bg.def + gt.def + '</defs>' + R(0, 0, 100, 200, bg.id);
    s += R(10, 22, 80, 160, '#C3CEDC', { rx: 10, stroke: '#9FACBE', strokeWidth: 1.2 });
    // lector de tarjeta
    s += R(18, 30, 64, 72, '#2A3A52', { rx: 8 }) + R(18, 30, 64, 72, 'none', { rx: 8, stroke: '#566581', strokeWidth: 1 });
    s += Ci(30, 43, 3, '#1FA34C') + Ci(40, 43, 3, '#FFC94D', { class: 'ag-led' });
    s += Pa('M58 38 q6 5 0 10 M63 35 q9 8 0 16 M68 32 q12 11 0 22', 'none', { stroke: TEAL, strokeWidth: 2.2, strokeLinecap: 'round' });
    s += R(26, 74, 48, 9, '#05080D', { rx: 4.5 }) + R(26, 74, 48, 9, 'none', { rx: 4.5, stroke: '#7E8DA6', strokeWidth: 0.9 });
    s += '<g transform="rotate(-8 50 62)">' + R(32, 50, 36, 30, gt.id, { rx: 4 }) + R(32, 56, 36, 5, '#0F2A47', { opacity: 0.55 }) + R(36, 65, 10, 8, '#FFC94D', { rx: 2 }) + '</g>';
    // monedero
    s += R(18, 112, 64, 62, '#B2BFD0', { rx: 8, stroke: '#9FACBE', strokeWidth: 1 });
    s += R(44, 120, 12, 26, '#05080D', { rx: 6 }) + R(44, 120, 12, 26, 'none', { rx: 6, stroke: '#7E8DA6', strokeWidth: 1 });
    s += Ci(50, 138, 10, '#FFC94D', { stroke: '#E0A526', strokeWidth: 2 }) + Ci(50, 138, 5.5, 'none', { stroke: '#E0A526', strokeWidth: 1.4 });
    s += R(28, 154, 44, 12, '#6F7D96', { rx: 5 }) + R(31, 157, 38, 6, '#2A3A52', { rx: 3 });
    return s;
  }
  /* acercamiento del despacho: garrafon llenandose (animado) */
  function panelDespacho() {
    var bg = lgrad([[0, '#E9EFF7'], [1, '#CBD6E4']], 0, 0, 0, 1);
    var gV = lgrad([[0, '#2C3E57'], [1, '#0A111C']], 0, 0, 0, 1), gA = lgrad([[0, '#6FB4FF'], [0.5, '#2F7BE6'], [1, '#1B4CA6']], 0, 0, 1, 0);
    var cid = uid();
    var forma = R(19, 112, 62, 64, '#000', { rx: 20 }) + R(40, 92, 20, 28, '#000', { rx: 5 });
    var s = '<defs>' + bg.def + gV.def + gA.def + '<clipPath id="' + cid + '">' + forma + '</clipPath></defs>' + R(0, 0, 100, 200, bg.id);
    s += R(3, 14, 94, 176, '#C0CBDA', { rx: 11 }) + R(7, 18, 86, 168, gV.id, { rx: 8 });
    s += R(9, 20, 82, 12, '#7A889D', { rx: 3 });
    for (var i = 0; i < 10; i++) s += R(12 + i * 8, 22.5, 5, 7, '#1B2434', { rx: 1.2 });
    s += R(9, 172, 82, 12, '#7A889D', { rx: 3 });
    for (var j = 0; j < 10; j++) s += R(12 + j * 8, 174.5, 5, 7, '#1B2434', { rx: 1.2 });
    // boquilla
    s += R(26, 38, 48, 20, '#8DA0BA', { rx: 5 }) + R(26, 51, 48, 8, '#5D7089', { rx: 3 }) + R(44, 58, 12, 12, '#CCD6E3', { rx: 3 });
    s += R(28, 53, 44, 2, '#fff', { opacity: 0.3 });
    // garrafon
    s += R(19, 112, 62, 64, '#CFE4FF', { rx: 20, opacity: 0.3 }) + R(40, 92, 20, 28, '#CFE4FF', { rx: 5, opacity: 0.3 });
    s += '<g clip-path="url(#' + cid + ')"><g class="ag-nivel">' + R(18, 90, 64, 88, gA.id) + R(18, 90, 64, 6, '#BFE3FF', { opacity: 0.7 }) + '</g></g>';
    s += R(19, 112, 62, 64, 'none', { rx: 20, stroke: '#A9CFFB', strokeWidth: 1.6 }) + R(40, 92, 20, 28, 'none', { rx: 5, stroke: '#A9CFFB', strokeWidth: 1.6 });
    s += R(26, 122, 7, 34, '#fff', { rx: 3.5, opacity: 0.5 });
    // chorro
    s += '<line class="ag-chorro" x1="50" y1="70" x2="50" y2="114" stroke="#9BE0FF" stroke-width="5" stroke-linecap="round"/>';
    return s;
  }
  function panelLlave() {
    var bg = lgrad([[0, '#F6F1E7'], [1, '#E6DDCB']], 0, 0, 0, 1), cobre = lgrad([[0, '#E3A877'], [0.5, '#B77A4B'], [1, '#8A552F']], 0, 0, 1, 0);
    var luz = rgrad([[0, '#FFE49A', 0.75], [1, '#FFE49A', 0]]);
    var s = '<defs>' + bg.def + cobre.def + luz.def + '</defs>' + R(0, 0, 100, 200, bg.id) + Ci(50, -6, 90, luz.id, { opacity: 0.8 });
    s += R(0, 178, 100, 22, '#D4C9B5') + R(0, 177, 100, 2, '#fff', { opacity: 0.8 });
    s += R(44, 100, 12, 80, cobre.id) + R(45, 100, 3, 78, '#fff', { opacity: 0.35 });
    s += R(36, 84, 28, 24, '#D5DCE5', { rx: 7, stroke: '#9AA7B8', strokeWidth: 1.2 }) + R(38, 86, 7, 18, '#fff', { rx: 3, opacity: 0.55 });
    s += R(48, 62, 4, 22, '#8795A9') + El(50, 60, 17, 6.5, '#E03E3E', { stroke: '#8E1F1F', strokeWidth: 1.2 }) + El(50, 58.5, 11, 3, '#F26B5E');
    s += R(60, 91, 30, 10, '#D5DCE5', { rx: 4, stroke: '#9AA7B8', strokeWidth: 1 }) + R(80, 98, 10, 18, '#D5DCE5', { rx: 4, stroke: '#9AA7B8', strokeWidth: 1 });
    s += R(81.5, 100, 3, 14, '#fff', { opacity: 0.55, rx: 1.5 });
    s += cls('ag-gota', Pa('M85 120 C85 120 79.5 127 79.5 131 A5.5 5.5 0 0 0 90.5 131 C90.5 127 85 120 85 120 Z', '#4C9AF0'));
    return s;
  }
  function panelContacto() {
    var bg = lgrad([[0, '#F6F1E7'], [1, '#E6DDCB']], 0, 0, 0, 1), luz = rgrad([[0, '#FFE49A', 0.75], [1, '#FFE49A', 0]]);
    var pl = lgrad([[0, '#FFFFFF'], [1, '#D8DEE7']], 0, 0, 1, 1);
    var s = '<defs>' + bg.def + luz.def + pl.def + '</defs>' + R(0, 0, 100, 200, bg.id) + Ci(50, -6, 90, luz.id, { opacity: 0.8 });
    s += R(0, 178, 100, 22, '#D4C9B5') + R(0, 177, 100, 2, '#fff', { opacity: 0.8 });
    s += R(18, 47, 64, 100, '#0F2A47', { rx: 9, opacity: 0.18, transform: 'translate(3 4)' }) + R(18, 47, 64, 100, pl.id, { rx: 9, stroke: '#B9C2CF', strokeWidth: 1.4 });
    [60, 104].forEach(function (y) {
      s += R(32, y, 36, 33, '#E3E9F1', { rx: 7, stroke: '#C2CBD8', strokeWidth: 1 });
      s += R(40, y + 7, 4.5, 11, '#2B3445', { rx: 2 }) + R(55.5, y + 7, 4.5, 11, '#2B3445', { rx: 2 }) + Ci(50, y + 24, 3, '#2B3445');
    });
    s += Ci(50, 53, 2.6, '#B3BDCB') + Ci(50, 141, 2.6, '#B3BDCB');
    return s;
  }

  /* cuarto con hueco o con el equipo instalado */
  var HUECO = { x: 28, y: 94, w: 58, d: 52 };
  var EQ_RM = 0.7;
  function cuarto(base, conEquipo, extra) {
    var o = mg({ x: base.x, y: base.y, escala: base.escala, luz: true, contacto: true, llave: true, hueco: conEquipo ? false : HUECO }, extra || {});
    var s = L.cuarto_interior(o);
    if (conEquipo) {
      var q = L.punto(base, 34, 100, 0);
      s += vm({ x: q[0], y: q[1], escala: base.escala * EQ_RM, encendido: true });
    }
    return s;
  }
  function pantCuarto(sc, ox, oy, conEquipo) {
    return R(0, 0, 100, 200, '#DDE5EE') + cuarto({ x: ox, y: oy, escala: sc }, conEquipo);
  }
  /* ---------- v6 · tomas de DESPUES: insignia y equipo sobre la banqueta ---------- */
  function insignia(x, y, k) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')">' +
      '<rect x="3" y="6" width="178" height="48" rx="24" fill="#0F2A47" opacity=".22"/>' +
      '<rect width="178" height="48" rx="24" fill="#0B8F82" stroke="#fff" stroke-width="4"/>' +
      '<text x="89" y="34" text-anchor="middle" fill="#fff" font-family="Segoe UI, Arial, sans-serif" font-size="27" font-weight="800">DESPU&#201;S</text></g>';
  }
  /* punto del piso de local_fachada (respeta el espejo) */
  function enFachada(base, wx, wy) {
    var q = L.punto(base, wx, wy, 0);
    if (base.espejo) q[0] = 2 * base.x - q[0];
    return q;
  }
  /* maquina ya instalada afuera, junto a la entrada */
  function vmFachada(base, wx, wy, k) {
    var q = enFachada(base, wx, wy);
    return vm({ x: q[0], y: q[1], escala: base.escala * k, encendido: true, espejo: !!base.espejo });
  }
  function pantFachada(sc, ox, oy, esp, conEquipo) {
    var g = lgrad([[0, '#CFE3F5'], [1, '#EAF2F9']], 0, 0, 0, 1);
    return '<defs>' + g.def + '</defs>' + R(0, 0, 100, 200, g.id) + L.local_fachada({ x: ox, y: oy, escala: sc, puerta: 'cerrada', espejo: !!esp }) +
      (conEquipo ? vmFachada({ x: ox, y: oy, escala: sc, espejo: !!esp }, 36, 82, 0.6) : '');
  }

  /* marcas de visor/enfoque */
  function visor(x0, y0, x1, y1, q, w, col) {
    var d = 'M' + x0 + ' ' + (y0 + q) + ' V' + y0 + ' H' + (x0 + q) + ' M' + (x1 - q) + ' ' + y0 + ' H' + x1 + ' V' + (y0 + q) +
      ' M' + x1 + ' ' + (y1 - q) + ' V' + y1 + ' H' + (x1 - q) + ' M' + (x0 + q) + ' ' + y1 + ' H' + x0 + ' V' + (y1 - q);
    return cls('ag-pulso', Pa(d, 'none', { stroke: col || TEAL, strokeWidth: w || 5, strokeLinecap: 'round', strokeLinejoin: 'round' }));
  }

  /* =====================================================================
     ESCENAS
     ===================================================================== */
  var S = {};

  /* s01 Portada */
  S.s01 = function () {
    var mx = 560, my = 296, s = 1.46;
    return marco(
      suelo(400, 430, 360, 16) +
      equipo(mx, my, s, 30) +
      visor(470, 14, 660, 392, 34, 6) +
      tec(235, 426, 1.62, 'grabando') +
      L.celular({ x: 378, y: 118, alto: 132, rec: true, ui: false, contenido: pantMaquina(0.5, 112, {}), inclinacion: -6 }) +
      estrella(690, 70, 18, '#FFC94D', 'ag-brilla') + estrella(742, 128, 10, '#fff', 'ag-brilla', 'animation-delay:.6s'));
  };

  /* s02 Reglas de oro */
  S.s02 = function () {
    var s = tec(190, 434, 2.02, 'grabando'), i;
    var iconos = [
      L.trapo({ x: -20, y: -6, escala: 0.85 }),
      cel(0, 0, 66, pantMaquina(0.5, 112), { sombra: false }),
      L.foco({ x: -26, y: 0, escala: 0.95 }) + visor(2, -24, 50, 24, 10, 4),
      huellasH(-30, 2, 4, 20, 0.95),
      visor(-34, -28, 34, 28, 11, 4) + vm({ x: -4, y: 4, escala: 0.17, encendido: true })
    ];
    var y0 = 24, h = 72, gap = 12;
    for (i = 0; i < 5; i++) {
      var y = y0 + i * (h + gap);
      s += sombraRect(402, y, 372, h, 18, 0.1) + R(402, y, 372, h, '#fff', { rx: 18 });
      s += bd(i + 1, 440, y + h / 2, 1.0) + tr(630, y + h / 2, iconos[i], ' scale(1.35)');
    }
    return marco(suelo(190, 436, 150, 12) + s);
  };

  /* s03 Regla 1: limpia el lente */
  S.s03 = function () {
    var k = 380 / 214, cx = 290, cy = 228;
    var g = lgrad([[0, '#566280'], [0.3, '#1F2A3F'], [1, '#0A0F1A']], 0, 0, 1, 1);
    var gb = lgrad([[0, '#9AA8C0'], [0.5, '#3B4660'], [1, '#6F7D96']], 0, 0, 1, 1);
    function lente(x, y) {
      return Ci(x, y, 13.5, '#0B111C', { stroke: '#97A8C8', strokeWidth: 1.6 }) + Ci(x, y, 9, '#16213A', { stroke: '#2C3C60', strokeWidth: 1.2 }) + Ci(x, y, 4.6, '#2F58C8') + Ci(x - 1.6, y - 1.8, 1.7, '#fff', { opacity: 0.85 });
    }
    var cuerpo = '<defs>' + g.def + gb.def + '</defs>' + R(-57, -107, 114, 214, gb.id, { rx: 19 }) + R(-55.4, -105.4, 110.8, 210.8, g.id, { rx: 17.6 }) +
      R(-48, -98, 54, 58, '#0E1522', { rx: 15, stroke: '#566280', strokeWidth: 1.4 }) + lente(-31, -80) + lente(-31, -57) + Ci(-8, -80, 4, '#FFE9A8') + Ci(-8, -62, 2, '#1C2C4F') +
      Pa('M-55 -105 L8 -105 L-55 -20 Z', '#fff', { opacity: 0.07 });
    var phone = R(-57, -99, 114, 214, '#0F2A47', { rx: 20, opacity: 0.22, filter: 'blur(9px)' }) + cuerpo;
    var trapo = '<g class="ag-limpia">' + V6.pano(f(cx - 31 * k), f(cy - 68 * k), 1.45, -12) + '</g>';
      R(-46, -34, 92, 68, '#FFC94D', { rx: 14, stroke: '#E0A526', strokeWidth: 2.5 }) + R(-46, -34, 92, 68, '#fff', { rx: 14, opacity: 0.12 }) +
      [-30, -15, 0, 15, 30].map(function (x) { return Li(x, -26, x, 26, '#fff', 2, { opacity: 0.45 }); }).join('') + Pa('M-40 -22 Q0 -34 40 -22', 'none', { stroke: '#fff', strokeWidth: 3, opacity: 0.5, strokeLinecap: 'round' }) + '</g></g>';
    var mx = 620, my = 226;
    var lupa = Ci(mx + 4, my + 8, 132, '#0F2A47', { opacity: 0.12, filter: 'blur(8px)' }) + Ci(mx, my, 130, '#fff', { stroke: TEAL, strokeWidth: 7 }) +
      Ci(mx, my, 84, '#0B111C', { stroke: '#97A8C8', strokeWidth: 8 }) + Ci(mx, my, 56, '#16213A', { stroke: '#2C3C60', strokeWidth: 6 }) + Ci(mx, my, 29, '#2F58C8') +
      Ci(mx - 10, my - 12, 10, '#fff', { opacity: 0.9 }) + Ci(mx + 14, my + 16, 4, '#fff', { opacity: 0.55 });
    return marco(
      suelo(400, 428, 340, 14) +
      tr(cx, cy, phone, ' scale(' + f(k) + ')') + trapo +
      estrella(cx + 10, cy - 128, 20, '#fff', 'ag-brilla') + estrella(cx - 80, cy - 118, 13, '#FFF3B0', 'ag-brilla', 'animation-delay:.5s') + estrella(cx + 70, cy - 70, 11, '#fff', 'ag-brilla', 'animation-delay:1s') +
      lupa + estrella(mx + 62, my - 74, 24, '#fff', 'ag-brilla', 'animation-delay:.3s') + estrella(mx - 70, my + 82, 14, '#FFF3B0', 'ag-brilla', 'animation-delay:.9s') +
      ok(mx + 98, my + 104, 1.5));
  };

  /* s04 Regla 2: vertical si, horizontal no */
  S.s04 = function () {
    var h = '<rect x="-100" y="-50" width="200" height="100" fill="#D3DFEB"/><rect x="-100" y="10" width="200" height="40" fill="#BCCADA"/>' + vm({ x: -2, y: 19, escala: 0.3, encendido: true });
    return marco(
      tarjeta(30, 28, 340, 394, '#1FA34C', 5) + tarjeta(430, 28, 340, 394, '#E03E3E', 5) +
      cel(200, 228, 350, pantMaquina(0.62, 128), {}) + ok(318, 62, 1.5) +
      cel(600, 228, 350, pantHorizontal(h), { inclinacion: 90 }) + no(718, 62, 1.5));
  };

  /* s05 Regla 3: enfoca y cuida la luz */
  S.s05 = function () {
    var cx = 222, cy = 226, alto = 396, k = alto / 214;
    var fx = 50, fy = 80;
    var px = cx + (fx - 50) * k, py = cy + (fy - 100) * k;
    var gl = lgrad([[0, '#FFE49A', 0.8], [1, '#FFE49A', 0.05]], 0, 0, 1, 0);
    var ca = tarjeta(440, 28, 330, 190, '#1FA34C', 4) + '<defs>' + gl.def + '</defs>' +
      Po([[540, 160], [540, 130], [640, 70], [650, 200]], gl.id, { opacity: 0.9 }) +
      vm({ x: 680, y: 150, escala: 0.62, encendido: true }) + L.foco({ x: 520, y: 150, escala: 1.4 }) + ok(742, 64, 0.95);
    var sg = rgrad([[0, '#FFF3B0', 0.95], [0.5, '#FFD43B', 0.45], [1, '#FFD43B', 0]]);
    var cb = tarjeta(440, 232, 330, 190, '#E03E3E', 4) + '<defs>' + sg.def + '</defs>' +
      Ci(700, 300, 130, sg.id) + L.sol({ x: 740, y: 290, escala: 1.3 }) +
      vm({ x: 680, y: 355, escala: 0.62, encendido: false }) + no(742, 268, 0.95);
    var ond = '<g class="ag-onda"><circle cx="' + f(px) + '" cy="' + f(py) + '" r="26" fill="none" stroke="' + TEAL + '" stroke-width="5"/></g>';
    return marco(
      tarjeta(40, 20, 364, 410, '#E6EEF7', 0) +
      cel(cx, cy, alto, pantMaquina(0.64, 130), { enfoque: { x: fx, y: fy, t: 72 } }) +
      ond + L.mano({ x: px, y: py, escala: 1.5, toque: false }) + ca + cb);
  };

  /* s06 Regla 4: codos pegados, camina lento */
  S.s06 = function () {
    var x = 400, y = 428, s = 2.0;
    var ex = x + 4 * s, ey = y - 115 * s;
    function guia(cxe, cye) {
      return Pa('M' + (cxe - 30) + ' ' + (cye - 26) + ' A40 40 0 0 0 ' + (cxe - 30) + ' ' + (cye + 26), 'none', { stroke: TEAL, strokeWidth: 7, strokeLinecap: 'round' }) +
        Pa('M' + (cxe + 30) + ' ' + (cye - 26) + ' A40 40 0 0 1 ' + (cxe + 30) + ' ' + (cye + 26), 'none', { stroke: TEAL, strokeWidth: 7, strokeLinecap: 'round' }) +
        Po([[cxe - 46, cye - 8], [cxe - 30, cye], [cxe - 46, cye + 8]], TEAL) + Po([[cxe + 46, cye - 8], [cxe + 30, cye], [cxe + 46, cye + 8]], TEAL);
    }
    return marco(
      suelo(400, 428, 380, 16) + huellasH(20, 412, 7, 50, 2.0) +
      tec(x, y, s, 'caminando') + guia(ex - 6, ey + 2) +
      bd(4, 92, 80, 1.3));
  };

  /* s07 Regla 5: ordena el cuadro */
  S.s07 = function () {
    var limpio = pantMaquina(0.62, 128);
    var sucio = pantMaquina(0.5, 120, {}) + L.cajasDesorden({ x: 6, y: 146, escala: 0.38 });
    return marco(
      tarjeta(30, 28, 340, 394, '#1FA34C', 5) + tarjeta(430, 28, 340, 394, '#E03E3E', 5) +
      cel(200, 228, 350, limpio, {}) + ok(330, 62, 1.5) +
      cel(600, 228, 350, sucio, {}) + no(730, 62, 1.5));
  };

  /* s08 FASE 1 ANTES */
  S.s08 = function () {
    var base = { x: 500, y: 218, escala: 1.26 };
    return marco(
      suelo(400, 434, 360, 14) + cuarto(base, false) + tec(150, 428, 1.62, 'grabando'));
  };

  /* s09..s14 = tomas de ANTES; d09..d14 = las mismas composiciones con la maquina instalada */
  function marcoD(inner, despues, x, y, k) { return marco(inner + (despues ? insignia(x, y, k) : '')); }

  /* Afuera - 2 fotos abiertas */
  function toma09(d) {
    return marcoD(
      suelo(400, 432, 360, 14) + tec(105, 430, 1.5, 'grabando') +
      cel(350, 238, 360, pantFachada(0.3, 40, 104, false, d), {}) + bd(1, 350, 36, 1.2) +
      cel(620, 238, 360, pantFachada(0.3, 62, 104, true, d), {}) + bd(2, 620, 36, 1.2), d, 16, 20);
  }

  /* Afuera - 2 fotos cerradas */
  function toma10(d) {
    var g = lgrad([[0, '#CFE3F5'], [1, '#EAF2F9']], 0, 0, 0, 1);
    function cerca(dx) {
      var base = { x: dx, y: 94, escala: 0.82 };
      return '<defs>' + g.def + '</defs>' + R(0, 0, 100, 200, g.id) + L.local_fachada({ x: dx, y: 94, escala: 0.82, puerta: 'cerrada' }) +
        (d ? vmFachada(base, 104, 84, 0.62) : '');
    }
    return marcoD(
      suelo(400, 432, 360, 14) + tec(100, 430, 1.5, 'grabando') +
      cel(350, 238, 360, cerca(14), {}) + bd(1, 350, 36, 1.2) +
      cel(620, 238, 360, cerca(8), {}) + bd(2, 620, 36, 1.2), d, 16, 20);
  }

  /* Afuera - 2 videos caminando (10 pasos) */
  function toma11(d) {
    var base = { x: 500, y: 200, escala: 1.25 };
    return marcoD(
      suelo(400, 432, 380, 14) +
      L.local_fachada({ x: 500, y: 200, escala: 1.25, puerta: 'abierta' }) +
      (d ? vmFachada(base, 84, 82, 0.6) : '') +
      huellasH(40, 420, 10, 29, 1.15) +
      tec(340, 430, 1.6, 'caminando') +
      bd(10, 90, 330, 1.7), d, 16, 20);
  }

  /* Adentro - 2 fotos abiertas */
  function toma12(d) {
    return marcoD(
      suelo(400, 432, 360, 14) + tec(105, 430, 1.5, 'grabando') +
      cel(350, 238, 360, pantCuarto(0.34, 50, 78, d), {}) + bd(1, 350, 36, 1.2) +
      cel(620, 238, 360, pantCuarto(0.34, 50, 78, d), {}) + bd(2, 620, 36, 1.2) +
      L.foco({ x: 485, y: 38, escala: 0.9 }), d, 16, 20);
  }

  /* s13 Adentro - 2 fotos cerradas: llave y contacto (A Granel no usa este paso) */
  S.s13 = function () {
    return marco(
      suelo(400, 432, 360, 14) + tec(105, 430, 1.5, 'grabando') +
      cel(350, 238, 360, panelLlave(), {}) + bd(1, 350, 36, 1.2) +
      cel(620, 238, 360, panelContacto(), {}) + bd(2, 620, 36, 1.2) +
      L.foco({ x: 485, y: 38, escala: 0.9 }));
  };

  /* Adentro - 2 videos caminando */
  function toma14(d) {
    var base = { x: 400, y: 150, escala: 1.28 };
    var ini = L.punto(base, 10, 104, 0), fin = L.punto(base, 176, 104, 0), q = L.punto(base, 30, 10, 0);
    return marcoD(
      cuarto(base, false, { hueco: false }) +
      (d ? vm({ x: q[0], y: q[1], escala: base.escala * 0.68, encendido: true }) : '') +
      huellasIso(ini[0], ini[1], 0.78, 10, 26) +
      tec(fin[0] + 8, fin[1] + 12, 0.96, 'caminando') +
      bd(10, 90, 380, 1.7), d, 16, 20);
  }

  [['09', toma09], ['10', toma10], ['11', toma11], ['12', toma12], ['14', toma14]].forEach(function (t) {
    S['s' + t[0]] = function () { return t[1](false); };
    S['d' + t[0]] = function () { return t[1](true); };
  });

  /* s15 FASE 2 DESPUES */
  S.s15 = function () {
    var base = { x: 410, y: 208, escala: 1.3 };
    return marco(
      suelo(400, 436, 330, 12) + cuarto(base, true) + ok(690, 90, 2.0) +
      estrella(630, 160, 16, '#FFC94D', 'ag-brilla') + estrella(180, 230, 12, '#fff', 'ag-brilla', 'animation-delay:.7s'));
  };

  /* s16 Antes / Despues */
  S.s16 = function () {
    var s = 0.88, cxA = 195, cxB = 605, cy = 232;
    function en(cx, conEq) { return cuarto({ x: cx - 9 * s, y: cy - 20 * s - 2, escala: s }, conEq); }
    var fl = lgrad([[0, '#14B8A6'], [1, '#0B8F82']], 0, 0, 1, 0);
    var flecha = '<defs>' + fl.def + '</defs>' + R(363, 213, 44, 36, fl.id, { rx: 4 }) + Po([[400, 188], [440, 231], [400, 274]], fl.id, { strokeLinejoin: 'round', stroke: '#0B8F82', strokeWidth: 3 });
    return marco(
      tarjeta(30, 28, 330, 394, '#B3BFD0', 4) + tarjeta(440, 28, 330, 394, TEAL, 5) +
      en(cxA, false) + en(cxB, true) +
      cls('ag-flota', flecha) + ok(722, 70, 1.3));
  };

  /* s18 Funcionando: plano medio a 2 m */
  S.s18 = function () {
    var mx = 575, my = 286, s = 1.45;
    return marco(
      suelo(400, 436, 380, 12) +
      equipo(mx, my, s, 34, { llena: true }) +
      tec(120, 430, 1.4, 'grabando') +
      cli(448, 392, 1.4, 'senalando'));
  };

  /* s19 Funcionando: plano cerrado 40-50 cm */
  S.s19 = function () {
    var vmx = 625, vmy = 300, vs = 1.2;
    var q = L.punto({ x: vmx, y: vmy, escala: vs }, 32, 56, 42);
    return marco(
      suelo(400, 436, 360, 10) +
      cel(230, 226, 410, panelDespacho(), { rec: true, enfoque: { x: 50, y: 118, t: 86 } }) +
      equipo(vmx, vmy, vs, 22, { llena: true }) +
      cls('ag-pulso', Ci(q[0], q[1], 40, 'none', { stroke: TEAL, strokeWidth: 5, strokeDasharray: '10 8' })) +
      Pl([[q[0] - 48, q[1] - 6], [420, 226]], TEAL, 5, { class: 'ag-flujo' }));
  };

  /* s20 Video 360 */
  S.s20 = function () {
    var cx = 395, cy = 292, rx = 300, ry = 118;
    var gr = rgrad([[0, '#FFFFFF', 0.9], [1, '#D3E0EE', 0.9]]);
    var pill = R(30, 28, 168, 74, '#fff', { rx: 37, stroke: TEAL, strokeWidth: 5 }) + el('text', { x: 114, y: 80, textAnchor: 'middle', fill: NAVY, fontFamily: 'Segoe UI, Arial, sans-serif', fontSize: 46, fontWeight: 800 }, '360&#176;');
    var arco = '<ellipse class="ag-marcha" cx="' + cx + '" cy="' + cy + '" rx="' + (rx - 40) + '" ry="' + (ry - 16) + '" fill="none" stroke="' + TEAL + '" stroke-width="9" stroke-linecap="round"/>';
    var punta = Po([[cx + 262, cy - 4], [cx + 232, cy - 26], [cx + 232, cy + 20]], TEAL, { strokeLinejoin: 'round', stroke: TEAL, strokeWidth: 4 });
    return marco(
      '<defs>' + gr.def + '</defs>' +
      El(cx, cy + 6, rx + 6, ry + 6, '#0F2A47', { opacity: 0.1, filter: 'blur(8px)' }) +
      El(cx, cy, rx, ry, gr.id, { stroke: '#C3CEDC', strokeWidth: 2 }) +
      vm({ x: 612, y: 214, escala: 0.86, encendido: true }) +
      arco + punta +
      tec(cx - 6, cy + 18, 1.2, 'grabando') + pill);
  };

  /* s21 FASE 3 Entrevista */
  S.s21 = function () {
    return marco(
      suelo(400, 436, 380, 12) +
      equipo(655, 310, 1.1, 22, {}) +
      huellasH(250, 424, 3, 50, 1.35) +
      tec(150, 428, 1.62, 'grabando') +
      cli(530, 428, 1.62, 'hablando', true));
  };

  function chip(x, y, w, n) {
    return sombraRect(x, y, w, 62, 20, 0.12) + R(x, y, w, 62, '#fff', { rx: 20 }) + bd(n, x + 36, y + 31, 0.95) +
      R(x + 74, y + 19, w - 110, 9, '#C9D4E3', { rx: 4.5 }) + R(x + 74, y + 36, (w - 110) * 0.62, 9, '#DDE5EF', { rx: 4.5 });
  }
  /* s22 Preguntas 1-3 */
  S.s22 = function () {
    return marco(
      suelo(400, 436, 380, 12) + tec(130, 436, 1.85, 'grabando') + cli(670, 436, 1.85, 'hablando', true) +
      chip(268, 70, 264, 1) + chip(268, 152, 264, 2) + chip(268, 234, 264, 3));
  };
  /* s23 Preguntas 4-5 (espejo) */
  S.s23 = function () {
    return marco(
      suelo(400, 436, 380, 12) + cli(130, 436, 1.85, 'hablando', false) + tec(670, 436, 1.85, 'grabando', true) +
      chip(268, 110, 264, 4) + chip(268, 200, 264, 5));
  };

  /* s24 Checklist */
  S.s24 = function () {
    var g = lgrad([[0, '#3A4F72'], [1, '#1B2B46']], 0, 0, 1, 1);
    var hoja = '<defs>' + g.def + '</defs>' + R(-122, -168, 244, 336, '#0F2A47', { rx: 18, opacity: 0.2, filter: 'blur(10px)', transform: 'translate(6 10)' }) +
      R(-122, -168, 244, 336, g.id, { rx: 18 }) + R(-106, -142, 212, 298, '#fff', { rx: 9 }) +
      R(-40, -184, 80, 36, '#9FB0C8', { rx: 10 }) + R(-28, -176, 56, 20, '#586A86', { rx: 7 });
    for (var i = 0; i < 6; i++) {
      var y = -120 + i * 46;
      hoja += Ci(-72, y + 8, 14, '#1FA34C') + Pa('M-80 ' + (y + 8) + ' L-74 ' + (y + 15) + ' L-62 ' + (y + 1), 'none', { stroke: '#fff', strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round' }) +
        R(-48, y + 1, 130, 9, '#C9D4E3', { rx: 4.5 }) + R(-48, y + 17, 84, 7, '#E2E9F2', { rx: 3.5 });
    }
    return marco(
      suelo(400, 436, 330, 12) +
      '<g transform="translate(250 220) rotate(-4)">' + hoja + '</g>' +
      equipo(560, 292, 1.22, 28, {}) +
      ok(660, 96, 1.5));
  };

  /* s25 Entrega */
  S.s25 = function () {
    var tile = function (x, y, w, h, c1, c2, kind) {
      var g = lgrad([[0, c1], [1, c2]], 0, 0, 1, 1);
      var s = '<defs>' + g.def + '</defs>' + R(x, y, w, h, g.id, { rx: 4 });
      if (kind === 'm') s += vm({ x: x + w / 2 - 1.5, y: y + h - 5, escala: 0.135, encendido: true });
      if (kind === 'f') s += R(x + 6, y + h * 0.35, w - 12, h * 0.55, '#fff', { rx: 2, opacity: 0.85 }) + R(x + w * 0.55, y + h * 0.5, 7, h * 0.4, '#1F3A5F', { rx: 1.5 });
      if (kind === 'r') s += Po([[x + 4, y + h - 3], [x + w - 4, y + h - 3], [x + w - 4, y + h * 0.4]], '#fff', { opacity: 0.5 }) + Ci(x + w * 0.3, y + h * 0.3, 4, '#FFE49A');
      return s;
    };
    var play = function (x, y) { return Ci(x, y, 7, '#0F2A47', { opacity: 0.55 }) + Po([[x - 2.5, y - 4], [x - 2.5, y + 4], [x + 4, y]], '#fff'); };
    var cont = R(0, 0, 100, 200, '#F2F6FB') + R(0, 0, 100, 18, '#fff');
    var ks = [['m', '#BFD6EE', '#8FB2DA'], ['f', '#CFE3F5', '#9CC1E3'], ['r', '#E6DDCB', '#CBBF9F'], ['m', '#C8E7E3', '#8CCFC7'], ['f', '#CFE3F5', '#A5C6E6'], ['m', '#BFD6EE', '#8FB2DA'], ['r', '#E6DDCB', '#CBBF9F'], ['m', '#C8E7E3', '#8CCFC7']];
    for (var i = 0; i < 8; i++) {
      var c = i % 2, r = Math.floor(i / 2), x = 6 + c * 45, y = 28 + r * 41;
      cont += tile(x, y, 43, 37, ks[i][1], ks[i][2], ks[i][0]);
      if (i === 1 || i === 4 || i === 7) cont += play(x + 21.5, y + 18.5);
    }
    var nube = lgrad([[0, '#8FC1FF'], [1, '#3C82E4']], 0, 0, 0, 1);
    var cloud = '<defs>' + nube.def + '</defs>' + Ci(-52, 16, 36, nube.id) + Ci(-8, -14, 56, nube.id) + Ci(46, 4, 42, nube.id) + R(-86, 10, 170, 44, nube.id, { rx: 22 }) +
      Pa('M-70 6 Q-50 -30 -10 -40', 'none', { stroke: '#fff', strokeWidth: 8, opacity: 0.35, strokeLinecap: 'round' });
    return marco(
      suelo(400, 436, 360, 12) +
      cel(190, 228, 410, cont, {}) +
      '<line class="ag-flujo" x1="316" y1="226" x2="454" y2="226" stroke="' + TEAL + '" stroke-width="9" stroke-linecap="round"/>' +
      Po([[470, 226], [444, 204], [444, 248]], TEAL, { strokeLinejoin: 'round', stroke: TEAL, strokeWidth: 4 }) +
      tr(615, 210, '<g class="ag-flota">' + cloud + '</g>', ' scale(1.3)') + ok(690, 310, 1.8));
  };

  var CFG_V6 = { pfx: 'ag', eq: function (dx) { return vm({ x: 66 + dx, y: 134, escala: 0.62, encendido: true }); }, wrap: marco };
  /* =====================================================================
     v6 - TOMAS t1..t5 (testimonio): celular de frente grande con la clienta
     a 3/4 (busto) y el equipo de la marca detras; burbuja + badge a un lado.
     Pano de tela (s03) tambien se define aqui.
     ===================================================================== */
  var V6 = (function (L, cfg) {
    var N = L._n, R = N.R, Ci = N.Ci, El = N.El, Pa = N.Pa, Po = N.Po, Li = N.Li, Pl = N.Pl, f = N.f;
    var P = cfg.pfx, _k = 0;
    function id() { return P + '-v6-' + (++_k); }
    var css = '<style>' +
      '@keyframes ' + P + '-bub{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}' +
      '@keyframes ' + P + '-bar{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}' +
      '@keyframes ' + P + '-pop{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}' +
      '.' + P + '-bub{animation:' + P + '-bub 3s ease-in-out infinite}' +
      '.' + P + '-bar{transform-box:fill-box;transform-origin:50% 50%;animation:' + P + '-bar 1s ease-in-out infinite}' +
      '.' + P + '-pop{transform-box:fill-box;transform-origin:50% 50%;animation:' + P + '-pop 2s ease-in-out infinite}' +
      '</style>';

    /* pano de tela con pliegues (centrado en 0,0; ~100 x 76) */
    function pano(x, y, s, rot) {
      var g = id(), g2 = id();
      var d = 'M-48 -28 C-30 -38 -12 -22 6 -30 C24 -38 40 -30 50 -24 C44 -8 54 8 46 26 C28 34 14 22 -4 32 C-22 40 -38 30 -50 24 C-44 8 -54 -10 -48 -28 Z';
      var t = '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A6E8E0"/><stop offset=".55" stop-color="#6FCFC4"/><stop offset="1" stop-color="#3FAEA2"/></linearGradient>' +
        '<linearGradient id="' + g2 + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0B6F66" stop-opacity="0"/><stop offset="1" stop-color="#0B6F66" stop-opacity=".35"/></linearGradient></defs>';
      t += Pa(d, '#0F2A47', { opacity: 0.18, transform: 'translate(4 7)' });
      t += Pa(d, 'url(#' + g + ')', { stroke: '#2E9488', strokeWidth: 1.6, strokeLinejoin: 'round' });
      // pliegues: bandas oscuras suaves y brillos
      t += Pa('M-30 -30 C-22 -8 -26 12 -14 31 L2 30 C-8 10 -4 -10 -8 -28 Z', 'url(#' + g2 + ')');
      t += Pa('M18 -31 C26 -12 22 6 34 27 L46 24 C38 4 42 -12 36 -28 Z', 'url(#' + g2 + ')');
      t += Pa('M-44 -12 C-26 -6 -8 -16 10 -8 C26 0 40 -6 50 -2', 'none', { stroke: '#2E9488', strokeWidth: 1.6, opacity: 0.55, strokeLinecap: 'round' });
      t += Pa('M-46 8 C-28 14 -10 6 8 14 C24 20 38 14 48 18', 'none', { stroke: '#fff', strokeWidth: 2, opacity: 0.4, strokeLinecap: 'round' });
      t += Pa('M-38 -22 C-24 -28 -10 -16 4 -23', 'none', { stroke: '#fff', strokeWidth: 2.4, opacity: 0.55, strokeLinecap: 'round' });
      // dobladillo cosido
      t += Pa('M-41 -21 C-26 -30 -10 -15 6 -23 C22 -31 36 -24 44 -19 C39 -6 47 7 40 21 C26 27 14 16 -4 25 C-20 32 -33 24 -43 19 C-38 6 -46 -8 -41 -21 Z', 'none', { stroke: '#fff', strokeWidth: 1.2, strokeDasharray: '4 4', opacity: 0.6 });
      return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + (rot || 0) + ') scale(' + (s || 1) + ')">' + t + '</g>';
    }

    /* contenido de la pantalla del celular (coord. 0..100 x 0..200) */
    function pantalla(flip, pose, dx) {
      var g = id();
      var inner = '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9F0F7"/><stop offset="1" stop-color="#CBD8E6"/></linearGradient></defs>' +
        R(0, 0, 100, 200, 'url(#' + g + ')') + R(0, 128, 100, 72, '#B9C8D9') + R(0, 126, 100, 3, '#fff', { opacity: 0.45 }) +
        cfg.eq(dx || 0) +
        L.cliente({ x: 30 + (dx || 0) * 0.4, y: 264, escala: 1.04, pose: pose });
      return flip ? '<g transform="translate(100 0) scale(-1 1)">' + inner + '</g>' : inner;
    }

    /* iconos de la burbuja (centrados en 0,0, ~80 px) */
    var ICON = {
      1: function () { return Pa('M0 -36 C-23 -36 -35 -19 -35 -3 C-35 21 0 54 0 54 C0 54 35 21 35 -3 C35 -19 23 -36 0 -36 Z', '#14B8A6', { stroke: '#0B8F82', strokeWidth: 2 }) + Ci(0, -4, 12, '#fff'); },
      2: function () { return Pa('M0 32 C-48 -4 -32 -42 -11 -36 C-4 -34 0 -27 0 -27 C0 -27 4 -34 11 -36 C32 -42 48 -4 0 32 Z', '#EF6C6C', { stroke: '#C94B4B', strokeWidth: 2 }) + Pa('M-22 -24 C-30 -20 -32 -10 -28 -4', 'none', { stroke: '#fff', strokeWidth: 3.5, opacity: 0.6, strokeLinecap: 'round' }); },
      3: function () { return R(-46, -24, 56, 42, '#1F3A5F', { rx: 5 }) + Pa('M14 -14 L34 -14 L48 2 L48 18 L14 18 Z', '#2F6FD1') + R(21, -8, 14, 10, '#CFE4FF', { rx: 2 }) + Ci(-26, 22, 9, '#0F2A47') + Ci(-26, 22, 3.5, '#fff') + Ci(32, 22, 9, '#0F2A47') + Ci(32, 22, 3.5, '#fff') + Li(-40, -10, -4, -10, '#14B8A6', 4); },
      4: function () {
        function st(cx, cy, r) { var s = ''; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; s += (i ? 'L' : 'M') + f(cx + rr * Math.cos(a)) + ' ' + f(cy + rr * Math.sin(a)) + ' '; } return Pa(s + 'Z', '#FFC94D', { stroke: '#E0A526', strokeWidth: 2, strokeLinejoin: 'round' }); }
        return st(-40, 6, 20) + st(0, -8, 28) + st(40, 6, 20);
      },
      5: function () { return R(-40, -8, 18, 44, '#1F3A5F', { rx: 4 }) + Pa('M-14 34 L-14 -4 L2 -34 C12 -38 22 -30 18 -16 L14 -6 L38 -6 C48 -6 50 6 43 12 C48 17 46 26 39 28 C41 35 35 40 28 40 L-14 40 Z', '#F0C4A0', { stroke: '#D9A27C', strokeWidth: 2, strokeLinejoin: 'round' }); }
    };

    function burbuja(n, A) {
      // A = true: celular a la izquierda, burbuja a la derecha
      var x0 = 392, x1 = 756, y0 = 196, y1 = 376, s = '';
      var d = A ? 1 : -1;
      function X(x) { return A ? x : 800 - x; }
      var bx = A ? x0 : 800 - x1;
      var tail = A ? [[x0 + 1, 262], [x0 - 44, 300], [x0 + 1, 318]] : [[800 - x0 - 1, 262], [800 - x0 + 44, 300], [800 - x0 - 1, 318]];
      var edge = A ? x0 : 800 - x0;
      s += R(bx + 4, y0 + 10, x1 - x0, y1 - y0, '#0F2A47', { rx: 34, opacity: 0.13 });
      s += R(bx, y0, x1 - x0, y1 - y0, '#fff', { rx: 34, stroke: '#C9D4E3', strokeWidth: 3 });
      s += Po(tail, '#fff', { stroke: '#C9D4E3', strokeWidth: 3, strokeLinejoin: 'round' });
      s += R(edge - 4, 266, 8, 48, '#fff');
      // icono + renglones
      var ic = bx + 78;
      s += Ci(ic, 286, 54, '#E8F7F5', { stroke: '#BFE8E3', strokeWidth: 3 });
      s += '<g transform="translate(' + ic + ' 286)">' + ICON[n]() + '</g>';
      var rx0 = bx + 152;
      s += R(rx0, 246, 170, 18, '#C9D4E3', { rx: 9 }) + R(rx0, 278, 140, 18, '#DDE5EF', { rx: 9 }) + R(rx0, 310, 100, 18, '#E8EEF5', { rx: 9 });
      return '<g class="' + P + '-bub">' + s + '</g>';
    }
    function barras(x, y) {
      var s = '';
      [22, 40, 58, 36, 50].forEach(function (h, i) {
        s += '<g class="' + P + '-bar" style="animation-delay:' + (i * 0.17) + 's">' + R(x + i * 18, y - h / 2, 11, h, '#14B8A6', { rx: 5.5 }) + '</g>';
      });
      return s;
    }

    var POSE = ['hablando', 'senalando', 'hablando', 'senalando', 'hablando'];
    var DX = [0, 2, -2, 3, 0];
    function toma(n) {
      var A = (n % 2) === 1, i = n - 1;
      var px = A ? 238 : 562;
      var ph = L.celular({ x: px, y: 226, alto: 416, rec: true, ui: false, contenido: pantalla(!A, POSE[i], DX[i]) });
      var bx = A ? 470 : 330, by = 104;
      var bd = '<g class="' + P + '-pop">' + L.badge(n, { x: bx, y: by, r: 24, escala: 2.35 }) + '</g>';
      var bar = barras(A ? 556 : 168, by);
      var piso = '<ellipse cx="' + px + '" cy="440" rx="150" ry="10" fill="#0F2A47" opacity=".1"/>';
      return cfg.wrap(css + piso + ph + bd + bar + burbuja(n, A));
    }
    var out = {};
    [1, 2, 3, 4, 5].forEach(function (n) { out['t' + n] = toma(n); });
    out.pano = pano;
    return out;
  })(L, CFG_V6);

  /* s17 Tomas cercanas de la instalacion - 2 videos en panoramica */
  S.s17 = function () {
    var s = 1.1, oy = 300, y0 = 232, c1 = 206, c2 = 594, i;
    function maq(cx) { return equipo(cx - 3.4, oy, s, 22, {}); }
    function tok() { return cel(0, 0, 68, pantMaquina(0.34, 108, {}), { rec: true }); }
    function punteada(x1, y1, x2, y2) { return '<line class="ag-flujo" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + TEAL + '" stroke-width="8" stroke-linecap="round"/>'; }
    var out = tarjeta(24, 22, 364, 406, '#fff', 0) + tarjeta(412, 22, 364, 406, '#fff', 0);
    out += maq(c1) + maq(c2) + visor(c1 - 78, 82, c1 + 78, 384, 26, 5, '#9FB0C8') + visor(c2 - 78, 82, c2 + 78, 384, 26, 5, '#9FB0C8');
    // 1: derecha a izquierda
    out += punteada(350, y0, 282, y0) + punteada(134, y0, 84, y0) +
      Li(272, y0, 142, y0, '#fff', 17, { opacity: 0.9 }) + Li(272, y0, 140, y0, TEAL, 9) +
      Ci(364, y0, 9, '#fff', { stroke: TEAL, strokeWidth: 5 }) + Po([[44, y0], [80, y0 - 21], [80, y0 + 21]], TEAL, { stroke: TEAL, strokeWidth: 6, strokeLinejoin: 'round' }) +
      '<g class="ag-panH"><g transform="translate(322 ' + y0 + ')">' + tok() + '</g></g>' + bd(1, 70, 62, 1.3);
    // 2: arriba a abajo
    out += punteada(c2, 54, c2, 86) + punteada(c2, 380, c2, 398) +
      Li(c2, 96, c2, 372, '#fff', 17, { opacity: 0.9 }) + Li(c2, 94, c2, 374, TEAL, 9) +
      Ci(c2, 40, 9, '#fff', { stroke: TEAL, strokeWidth: 5 }) + Po([[c2, 426], [c2 - 20, 398], [c2 + 20, 398]], TEAL, { stroke: TEAL, strokeWidth: 6, strokeLinejoin: 'round' }) +
      '<g class="ag-panV"><g transform="translate(' + c2 + ' 66)">' + tok() + '</g></g>' + bd(2, 458, 62, 1.3);
    return marco(out);
  };

  /* t1..t5 testimonio y panos (v6) */
  ['t1', 't2', 't3', 't4', 't5'].forEach(function (k) { S[k] = function () { return V6[k]; }; });

  var out = {};
  Object.keys(S).forEach(function (k) { out[k] = S[k](); });
  global.AG_ESCENAS = out;
})(window);

/* Escenas Water Target (v5) - construidas con LIB3D (isometrico 30 grados).
   Prefijo wt-. Claves s01-s17 y s20-s25 (Water Target no tiene s18/s19).
   Requiere LIB3D cargado ANTES de este archivo. */
window.WT_ESCENAS = (function () {
  'use strict';
  var L = window.LIB3D, N = L._n;
  var R = N.R, Ci = N.Ci, El = N.El, Pa = N.Pa, Po = N.Po, Li = N.Li, Pl = N.Pl, f = N.f;
  var TEAL = '#14B8A6', MAR = '#1F3A5F', BG = '#EDF2F7';
  var uid = 0;
  function nid() { return 'wt-i' + (++uid); }

  var CSS =
    '@keyframes wt-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}' +
    '@keyframes wt-pulse{0%,100%{opacity:1}50%{opacity:.35}}' +
    '@keyframes wt-pop{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}' +
    '@keyframes wt-dash{to{stroke-dashoffset:-64}}' +
    '@keyframes wt-wipe{0%,100%{transform:translate(-26px,3px) rotate(-4deg)}50%{transform:translate(26px,-3px) rotate(4deg)}}' +
    '@keyframes wt-clean{0%,12%{opacity:.9}55%,100%{opacity:0}}' +
    '@keyframes wt-fall{0%{transform:translateY(0);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translateY(46px);opacity:0}}' +
    '@keyframes wt-tap{0%,100%{transform:translate(0,0)}50%{transform:translate(-5px,-6px)}}' +
    '@keyframes wt-needle{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}' +
    '@keyframes wt-fly{0%{transform:translateX(0);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translateX(170px);opacity:0}}' +
    '@keyframes wt-twk{0%,100%{opacity:.2;transform:scale(.6)}50%{opacity:1;transform:scale(1)}}' +
    '.wt-bob{animation:wt-bob 1.1s ease-in-out infinite}' +
    '.wt-pulse{animation:wt-pulse 1.5s ease-in-out infinite}' +
    '.wt-pop{animation:wt-pop 1.8s ease-in-out infinite;transform-box:fill-box;transform-origin:center}' +
    '.wt-dash{stroke-dasharray:18 14;animation:wt-dash 1.6s linear infinite}' +
    '.wt-wipe{animation:wt-wipe 1.9s ease-in-out infinite}' +
    '.wt-clean{animation:wt-clean 3.8s ease-in-out infinite}' +
    '.wt-fall{animation:wt-fall 1.5s ease-in infinite}' +
    '.wt-tap{animation:wt-tap 1.5s ease-in-out infinite}' +
    '.wt-needle{animation:wt-needle 2.2s ease-in-out infinite}' +
    '.wt-fly{animation:wt-fly 2.4s ease-in-out infinite}' +
    '.wt-twk{animation:wt-twk 1.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}';

  function svg(inner) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><style>' + CSS + '</style><rect width="800" height="450" fill="' + BG + '"/>' + inner + '</svg>';
  }
  function an(cls, inner, style) { return '<g class="' + cls + '"' + (style ? ' style="' + style + '"' : '') + '>' + inner + '</g>'; }
  function gT(x, y, inner, s, rot) { return '<g transform="translate(' + f(x) + ' ' + f(y) + ')' + (s ? ' scale(' + s + ')' : '') + (rot ? ' rotate(' + rot + ')' : '') + '">' + inner + '</g>'; }

  /* ---------- colocacion por centro de caja ---------- */
  function sis(cx, cy, s, on) {
    return L.sistemaPurificacion({ x: cx - 123 * s, y: cy - 23 * s, escala: s, encendido: on !== false });
  }
  function fach(cx, cy, s, o) {
    o = o || {};
    var r = { x: cx + (o.espejo ? 36 : -36) * s, y: cy + 2 * s, escala: s };
    for (var k in o) r[k] = o[k];
    return L.local_fachada(r);
  }
  function roomBase(cx, cy, s, esp) { return { x: cx + (esp ? 8 : -8) * s, y: cy - 20 * s, escala: s }; }
  var HUECO = { x: 8, y: 10, w: 182, d: 38 };
  function cuarto(cx, cy, s, o) {
    o = o || {};
    var r = roomBase(cx, cy, s, o.espejo);
    for (var k in o) r[k] = o[k];
    if (r.hueco === undefined) r.hueco = HUECO;
    return L.cuarto_interior(r);
  }
  /* equipo pequeno dentro del cuarto, sobre la franja del hueco */
  function equipoEnCuarto(cx, cy, s, esp) {
    var b = roomBase(cx, cy, s, esp);
    var q = L.punto(b, 12, 16, 0);
    return L.sistemaPurificacion({ x: q[0], y: q[1], escala: s * 0.5, encendido: true, espejo: !!esp });
  }
  function suelo(cx, cy, rx, ry) {
    return El(cx, cy, rx, ry, '#DCE4EE', { opacity: 0.85 }) + El(cx, cy, rx * 0.8, ry * 0.8, '#E6ECF4', { opacity: 0.9 });
  }

  /* ---------- tarjetas / celular ---------- */
  function card(x, y, w, h, inner, bg, borde) {
    var c = nid();
    return R(x + 3, y + 9, w, h, '#0F2A47', { rx: 22, opacity: 0.1 }) + R(x + 1, y + 4, w, h, '#0F2A47', { rx: 22, opacity: 0.1 }) +
      R(x, y, w, h, bg || '#fff', { rx: 22, stroke: borde || '#D5DEEA', strokeWidth: borde ? 5 : 1.5 }) +
      '<clipPath id="' + c + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="22"/></clipPath>' +
      '<g clip-path="url(#' + c + ')">' + inner + '</g>';
  }
  function pant(c0, c1, inner) {
    var g = nid();
    return '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c0 + '"/><stop offset="1" stop-color="' + c1 + '"/></linearGradient></defs>' +
      R(0, 0, 100, 200, 'url(#' + g + ')') + inner;
  }
  function pantSala(inner) {
    return pant('#F1F5FA', '#D2DCE9', R(0, 124, 100, 80, '#DCE4EE') + R(0, 122, 100, 3, '#fff', { opacity: 0.7 }) + inner);
  }
  function phone(cx, cy, alto, o) { o = o || {}; o.x = cx; o.y = cy; o.alto = alto; return L.celular(o); }
  function sp(cx, cy, alto, sx, sy) { var k = alto / 214; return [cx + (sx - 50) * k, cy + (sy - 100) * k]; }
  function badge(n, x, y, r) { return L.badge(n, { x: x, y: y, r: r || 26, escala: 1 }); }
  function chk(x, y, s) { return L.check({ x: x, y: y, escala: s || 1.1 }); }
  function crz(x, y, s) { return L.cruz({ x: x, y: y, escala: s || 1.1 }); }
  function tec(x, y, s, o) { o = o || {}; o.x = x; o.y = y; o.escala = s; return L.tecnico(o); }
  function pasos(x, y, s, n, paso) { return L.huellaPasos({ x: x, y: y, escala: s, n: n, paso: paso || 26 }); }
  function star(x, y, r, col, op) {
    return Pa('M' + x + ' ' + (y - r) + ' Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y + r) + ' Q' + x + ' ' + y + ' ' + (x - r) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y - r) + ' Z', col, { opacity: op === undefined ? 1 : op });
  }
  function flecha(x1, y1, x2, y2, col, w, cls) {
    var a = Math.atan2(y2 - y1, x2 - x1), hl = w * 2.4, hw = w * 1.7;
    var bx = x2 - Math.cos(a) * hl, by = y2 - Math.sin(a) * hl;
    var h = Po([[x2, y2], [bx - Math.sin(a) * hw, by + Math.cos(a) * hw], [bx + Math.sin(a) * hw, by - Math.cos(a) * hw]], col, { strokeLinejoin: 'round', stroke: col, strokeWidth: 3 });
    return Li(x1, y1, bx + Math.cos(a) * 2, by + Math.sin(a) * 2, col, w, cls ? { class: cls } : {}) + h;
  }

  /* ---------- manometro grande ---------- */
  function arco(cx, cy, r, a0, a1) {
    var p0 = a0 * Math.PI / 180, p1 = a1 * Math.PI / 180;
    return 'M' + f(cx + r * Math.cos(p0)) + ' ' + f(cy + r * Math.sin(p0)) + ' A' + r + ' ' + r + ' 0 ' + ((a1 - a0) > 180 ? 1 : 0) + ' 1 ' + f(cx + r * Math.cos(p1)) + ' ' + f(cy + r * Math.sin(p1));
  }
  function gauge(cx, cy, r, val) {
    var g = nid(), s = '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7F9FB"/><stop offset=".5" stop-color="#AEB8C5"/><stop offset="1" stop-color="#657184"/></linearGradient></defs>';
    s += Ci(cx + 1.5, cy + 3, r + 1, '#0F2A47', { opacity: 0.22 });
    s += Ci(cx, cy, r, 'url(#' + g + ')') + Ci(cx, cy, r * 0.8, '#FBFCFE');
    var w = r * 0.15, rr = r * 0.6;
    s += Pa(arco(cx, cy, rr, 135, 270), 'none', { stroke: '#1FA34C', strokeWidth: w });
    s += Pa(arco(cx, cy, rr, 270, 345), 'none', { stroke: '#FFC94D', strokeWidth: w });
    s += Pa(arco(cx, cy, rr, 345, 405), 'none', { stroke: '#E03E3E', strokeWidth: w });
    for (var i = 0; i <= 10; i++) {
      var a = (135 + 270 * i / 10) * Math.PI / 180;
      s += Li(cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7, cx + Math.cos(a) * r * 0.77, cy + Math.sin(a) * r * 0.77, '#4A5568', 1);
    }
    var ang = 135 + 270 * val;
    s += '<g transform="translate(' + f(cx) + ' ' + f(cy) + ') rotate(' + f(ang) + ')"><g class="wt-needle">' + Li(0, 0, rr + 1, 0, '#D12F2F', Math.max(1.6, r * 0.09)) + '</g></g>';
    s += Ci(cx, cy, r * 0.12, '#2D3748') + Ci(cx - r * 0.3, cy - r * 0.45, r * 0.5, '#fff', { opacity: 0.12 });
    return s;
  }

  /* =====================================================================
     DETALLES GRANDES para los acercamientos (coordenadas de pantalla 0..100 x 0..200)
     ===================================================================== */
  function detTanque() {
    var g1 = nid(), g2 = nid(), g3 = nid();
    var s = '<defs>' +
      '<linearGradient id="' + g1 + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8EBAF5"/><stop offset=".18" stop-color="#A9CCFA"/><stop offset=".42" stop-color="#3F7FDC"/><stop offset=".75" stop-color="#2459B8"/><stop offset="1" stop-color="#14397E"/></linearGradient>' +
      '<linearGradient id="' + g2 + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F4F7FB"/><stop offset=".4" stop-color="#C2CCD9"/><stop offset="1" stop-color="#7A889C"/></linearGradient>' +
      '<linearGradient id="' + g3 + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEF3F9"/><stop offset="1" stop-color="#CFDAE8"/></linearGradient></defs>';
    s += R(0, 0, 100, 200, 'url(#' + g3 + ')');
    s += R(-30, 62, 38, 150, 'url(#' + g1 + ')', { opacity: 0.8 }) + El(-11, 62, 19, 6, '#5E96EA', { opacity: 0.8 });
    s += R(-4, 30, 70, 9, 'url(#' + g2 + ')', { rx: 4 }) + R(54, 30, 9, 54, 'url(#' + g2 + ')', { rx: 4 });
    s += R(14, 76, 76, 150, 'url(#' + g1 + ')');
    s += El(52, 76, 38, 11, '#5E96EA') + El(52, 76, 38, 11, 'none', { stroke: '#A9CCFA', strokeWidth: 1.4 });
    s += Pa('M14 124 A38 11 0 0 0 90 124 L90 138 A38 11 0 0 1 14 138 Z', TEAL) + Pa('M14 124 A38 11 0 0 0 90 124', 'none', { stroke: '#7BE6D9', strokeWidth: 1.6 });
    s += Pa('M14 96 A38 11 0 0 0 90 96', 'none', { stroke: '#0F2E6B', strokeWidth: 3, opacity: 0.45 }) + Pa('M14 188 A38 11 0 0 0 90 188', 'none', { stroke: '#0F2E6B', strokeWidth: 3, opacity: 0.45 });
    s += R(30, 54, 44, 22, '#6E8FBF', { rx: 4 }) + R(36, 46, 32, 10, '#B7C2D1', { rx: 3 }) + R(40, 36, 24, 12, '#E4EAF2', { rx: 3 });
    s += R(44, 20, 16, 20, 'url(#' + g2 + ')', { rx: 3 });
    s += R(26, 62, 8, 20, '#AAB6C6', { rx: 3 }) + El(20, 60, 12, 5, '#E03E3E', { stroke: '#8E1F1F', strokeWidth: 1 }) + R(19, 61, 2.4, 14, '#8795A9');
    s += R(70, 60, 14, 7, '#AAB6C6', { rx: 3 }) + El(88, 56, 11, 4.4, TEAL, { stroke: '#0B7F73', strokeWidth: 1 });
    return s;
  }
  function detOsmosis() {
    var g = nid(), gm = nid(), gb = nid();
    var s = '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEF3F9"/><stop offset="1" stop-color="#CFDAE8"/></linearGradient>' +
      '<linearGradient id="' + gm + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".25" stop-color="#F4F8FC"/><stop offset=".6" stop-color="#D7E0EB"/><stop offset="1" stop-color="#8F9DB2"/></linearGradient>' +
      '<linearGradient id="' + gb + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FA2F0"/><stop offset="1" stop-color="#1E4FA8"/></linearGradient></defs>';
    s += R(0, 0, 100, 200, 'url(#' + g + ')');
    s += R(4, 148, 92, 7, '#556379', { rx: 2 }) + R(8, 44, 5, 108, '#2F4A72') + R(87, 44, 5, 108, '#2F4A72');
    [66, 96, 126].forEach(function (y) {
      s += R(14, y, 72, 24, 'url(#' + gm + ')', { rx: 5 });
      s += R(7, y - 1.5, 13, 27, 'url(#' + gb + ')', { rx: 5 }) + R(80, y - 1.5, 13, 27, 'url(#' + gb + ')', { rx: 5 });
      s += R(40, y, 20, 24, TEAL) + R(40, y, 20, 5, '#7BE6D9', { opacity: 0.6 });
      s += R(27, y, 3, 24, '#3C4B63') + R(70, y, 3, 24, '#3C4B63');
    });
    s += R(93, 76, 6, 74, '#4C8DF0', { rx: 3 }) + R(0, 56, 14, 6, TEAL, { rx: 3 }) + R(0, 56, 6, 96, TEAL, { rx: 3 });
    s += R(86, 76, 12, 6, '#4C8DF0', { rx: 3 }) + R(6, 148, 92, 6, '#4C8DF0', { rx: 3 });
    s += R(27, 40, 6, 28, '#9AA8BA', { rx: 2 }) + R(67, 40, 6, 28, '#9AA8BA', { rx: 2 });
    s += gauge(30, 28, 19, 0.46) + gauge(70, 28, 19, 0.62);
    return s;
  }
  function detTablero() {
    var g = nid(), gp = nid(), gs = nid();
    var s = '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E2E8F0"/><stop offset="1" stop-color="#A9B6C8"/></linearGradient>' +
      '<linearGradient id="' + gs + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1B5FAF"/><stop offset="1" stop-color="#18C2B0"/></linearGradient>' +
      '<linearGradient id="' + gp + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEF3F9"/><stop offset="1" stop-color="#CFDAE8"/></linearGradient></defs>';
    s += R(0, 0, 100, 200, 'url(#' + gp + ')');
    s += R(16, 12, 68, 190, 'url(#' + g + ')', { rx: 6, stroke: '#8795A9', strokeWidth: 1.4 });
    s += R(22, 18, 56, 4, '#fff', { opacity: 0.6, rx: 2 });
    s += R(24, 28, 52, 46, '#0E1624', { rx: 4, stroke: '#7E8DA6', strokeWidth: 1.2 }) + R(27, 31, 46, 40, 'url(#' + gs + ')', { rx: 3 });
    s += Pl([[31, 62], [40, 50], [48, 56], [58, 41], [68, 46]], '#fff', 2.6, {}) + R(30, 34, 22, 4.5, '#fff', { opacity: 0.6, rx: 2 });
    s += Ci(34, 90, 6.5, '#1FA34C') + an('wt-pulse', Ci(34, 90, 10, '#1FA34C', { opacity: 0.4 })) + Ci(50, 90, 6.5, '#FFC94D', { opacity: 0.6 }) + Ci(66, 90, 6.5, '#7A2A2A');
    s += Ci(34, 124, 11, '#2A3A52', { stroke: '#9AA8BA', strokeWidth: 2 }) + Pl([[34, 124], [39, 131]], '#fff', 2.4);
    s += R(52, 114, 14, 14, '#E03E3E', { rx: 3 }) + R(70, 114, 14, 14, '#1FA34C', { rx: 3 }) + R(52, 114, 14, 4, '#fff', { opacity: 0.3, rx: 2 });
    s += R(24, 150, 52, 5, '#8795A9', { rx: 2.5 }) + R(24, 162, 36, 5, '#B3BECC', { rx: 2.5 }) + R(24, 174, 44, 5, '#B3BECC', { rx: 2.5 });
    return s;
  }

  /* ---------- acercamientos de pared (s13) ---------- */
  function pared(x, y, w, h) {
    return R(x, y, w, h, '#F3EEE3') + R(x, y + h - 64, w, 64, '#D9CFBC') + R(x, y + h - 66, w, 3, '#fff', { opacity: 0.8 });
  }
  function detLlave(x, y) {
    var gc = nid(), gs = nid();
    var s = '<defs><linearGradient id="' + gc + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F0C59E"/><stop offset=".35" stop-color="#D4935F"/><stop offset="1" stop-color="#8A552F"/></linearGradient>' +
      '<linearGradient id="' + gs + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#F4F7FB"/><stop offset=".4" stop-color="#C2CCD9"/><stop offset="1" stop-color="#7A889C"/></linearGradient></defs>';
    s += '<g transform="translate(' + x + ' ' + y + ')">';
    s += R(112, 108, 52, 250, '#0F2A47', { opacity: 0.12, rx: 22, transform: 'translate(12 8)' });
    s += R(112, 108, 52, 250, 'url(#' + gc + ')', { rx: 22 });
    s += R(112, 94, 190, 52, 'url(#' + gc + ')', { rx: 24 });
    s += R(250, 94, 52, 100, 'url(#' + gc + ')', { rx: 22 });
    s += R(244, 186, 64, 22, 'url(#' + gs + ')', { rx: 8 });
    s += R(118, 106, 10, 240, '#fff', { opacity: 0.35, rx: 5 }) + R(124, 100, 170, 8, '#fff', { opacity: 0.3, rx: 4 });
    s += R(104, 300, 68, 14, '#7A889C', { rx: 5 }) + R(104, 168, 68, 14, '#7A889C', { rx: 5 });
    s += R(100, 220, 76, 56, 'url(#' + gs + ')', { rx: 10, stroke: '#7A889C', strokeWidth: 2 });
    s += R(132, 192, 12, 30, '#AAB6C6') + El(138, 190, 40, 13, '#E03E3E', { stroke: '#8E1F1F', strokeWidth: 2 }) + El(130, 186, 22, 5, '#fff', { opacity: 0.35 });
    s += an('wt-fall', Pa('M276 218 C276 218 262 240 262 252 A14 14 0 0 0 290 252 C290 240 276 218 276 218 Z', '#4C9AF0') + Pa('M270 248 q0 6 5 8', 'none', { stroke: '#fff', strokeWidth: 2.4, strokeLinecap: 'round', opacity: 0.7 }));
    s += '</g>';
    return s;
  }
  function detContacto(x, y) {
    var g = nid();
    var s = '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#D3DAE5"/></linearGradient></defs>';
    s += '<g transform="translate(' + x + ' ' + y + ')">';
    s += R(70, 60, 180, 236, '#0F2A47', { rx: 26, opacity: 0.16, transform: 'translate(8 8)' });
    s += R(70, 60, 180, 236, 'url(#' + g + ')', { rx: 26, stroke: '#B9C2CF', strokeWidth: 3 });
    s += R(82, 72, 156, 212, 'none', { rx: 18, stroke: '#fff', strokeWidth: 3, opacity: 0.9 });
    s += Ci(160, 88, 7, '#9AA8BA') + Li(156, 88, 164, 88, '#5B6A80', 2.4) + Ci(160, 268, 7, '#9AA8BA') + Li(156, 268, 164, 268, '#5B6A80', 2.4);
    s += R(122, 124, 14, 44, '#2B3445', { rx: 6 }) + R(184, 124, 14, 44, '#2B3445', { rx: 6 }) + R(124, 126, 4, 36, '#5B6A80', { rx: 2, opacity: 0.6 }) + R(186, 126, 4, 36, '#5B6A80', { rx: 2, opacity: 0.6 });
    s += Ci(160, 212, 12, '#2B3445') + Ci(160, 212, 6, '#0F1522');
    s += '</g>';
    return s;
  }

  /* ---------- lente de celular (s03) ---------- */
  function lente(cx, cy, r) {
    var g = nid(), gv = nid();
    var s = '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E4EAF2"/><stop offset=".5" stop-color="#7C8BA3"/><stop offset="1" stop-color="#3B4660"/></linearGradient>' +
      '<radialGradient id="' + gv + '" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#3A5A9C"/><stop offset=".45" stop-color="#101A33"/><stop offset="1" stop-color="#04070C"/></radialGradient></defs>';
    s += Ci(cx + r * 0.08, cy + r * 0.14, r + 2, '#000', { opacity: 0.35 });
    s += Ci(cx, cy, r, 'url(#' + g + ')') + Ci(cx, cy, r * 0.82, '#0A0F1A') + Ci(cx, cy, r * 0.74, 'url(#' + gv + ')');
    s += Ci(cx, cy, r * 0.5, 'none', { stroke: '#5E8CFF', strokeWidth: r * 0.05, opacity: 0.55 }) + Ci(cx, cy, r * 0.28, '#0B1122', { stroke: '#2E4A8A', strokeWidth: r * 0.04 });
    s += Ci(cx - r * 0.28, cy - r * 0.32, r * 0.16, '#fff', { opacity: 0.8 }) + Ci(cx + r * 0.22, cy + r * 0.3, r * 0.07, '#9ED0FF', { opacity: 0.8 });
    return s;
  }
  function manchas(cx, cy, r) {
    return El(cx - r * 0.2, cy - r * 0.15, r * 0.5, r * 0.28, '#fff', { opacity: 0.55, transform: 'rotate(-25 ' + f(cx) + ' ' + f(cy) + ')' }) +
      El(cx + r * 0.25, cy + r * 0.25, r * 0.4, r * 0.22, '#E9DDC8', { opacity: 0.6, transform: 'rotate(20 ' + f(cx) + ' ' + f(cy) + ')' }) +
      Ci(cx + r * 0.1, cy - r * 0.45, r * 0.12, '#fff', { opacity: 0.6 }) + Ci(cx - r * 0.4, cy + r * 0.3, r * 0.09, '#fff', { opacity: 0.55 });
  }

  var st = {};
  var CFG_V6 = { pfx: 'wt', eq: function (dx) { return sis(72 + dx, 104, 0.42, true); }, wrap: svg };
  /* =====================================================================
     v6 - TOMAS t1..t5 (testimonio): celular de frente grande con la clienta
     a 3/4 (busto) y el equipo de la marca detras; burbuja + badge a un lado.
     Pano de tela (s03) tambien se define aqui.
     ===================================================================== */
  var V6 = (function (L, cfg) {
    var N = L._n, R = N.R, Ci = N.Ci, El = N.El, Pa = N.Pa, Po = N.Po, Li = N.Li, Pl = N.Pl, f = N.f;
    var P = cfg.pfx, _k = 0;
    function id() { return P + '-v6-' + (++_k); }
    var css = '<style>' +
      '@keyframes ' + P + '-bub{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}' +
      '@keyframes ' + P + '-bar{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}' +
      '@keyframes ' + P + '-pop{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}' +
      '.' + P + '-bub{animation:' + P + '-bub 3s ease-in-out infinite}' +
      '.' + P + '-bar{transform-box:fill-box;transform-origin:50% 50%;animation:' + P + '-bar 1s ease-in-out infinite}' +
      '.' + P + '-pop{transform-box:fill-box;transform-origin:50% 50%;animation:' + P + '-pop 2s ease-in-out infinite}' +
      '</style>';

    /* pano de tela con pliegues (centrado en 0,0; ~100 x 76) */
    function pano(x, y, s, rot) {
      var g = id(), g2 = id();
      var d = 'M-48 -28 C-30 -38 -12 -22 6 -30 C24 -38 40 -30 50 -24 C44 -8 54 8 46 26 C28 34 14 22 -4 32 C-22 40 -38 30 -50 24 C-44 8 -54 -10 -48 -28 Z';
      var t = '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A6E8E0"/><stop offset=".55" stop-color="#6FCFC4"/><stop offset="1" stop-color="#3FAEA2"/></linearGradient>' +
        '<linearGradient id="' + g2 + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0B6F66" stop-opacity="0"/><stop offset="1" stop-color="#0B6F66" stop-opacity=".35"/></linearGradient></defs>';
      t += Pa(d, '#0F2A47', { opacity: 0.18, transform: 'translate(4 7)' });
      t += Pa(d, 'url(#' + g + ')', { stroke: '#2E9488', strokeWidth: 1.6, strokeLinejoin: 'round' });
      // pliegues: bandas oscuras suaves y brillos
      t += Pa('M-30 -30 C-22 -8 -26 12 -14 31 L2 30 C-8 10 -4 -10 -8 -28 Z', 'url(#' + g2 + ')');
      t += Pa('M18 -31 C26 -12 22 6 34 27 L46 24 C38 4 42 -12 36 -28 Z', 'url(#' + g2 + ')');
      t += Pa('M-44 -12 C-26 -6 -8 -16 10 -8 C26 0 40 -6 50 -2', 'none', { stroke: '#2E9488', strokeWidth: 1.6, opacity: 0.55, strokeLinecap: 'round' });
      t += Pa('M-46 8 C-28 14 -10 6 8 14 C24 20 38 14 48 18', 'none', { stroke: '#fff', strokeWidth: 2, opacity: 0.4, strokeLinecap: 'round' });
      t += Pa('M-38 -22 C-24 -28 -10 -16 4 -23', 'none', { stroke: '#fff', strokeWidth: 2.4, opacity: 0.55, strokeLinecap: 'round' });
      // dobladillo cosido
      t += Pa('M-41 -21 C-26 -30 -10 -15 6 -23 C22 -31 36 -24 44 -19 C39 -6 47 7 40 21 C26 27 14 16 -4 25 C-20 32 -33 24 -43 19 C-38 6 -46 -8 -41 -21 Z', 'none', { stroke: '#fff', strokeWidth: 1.2, strokeDasharray: '4 4', opacity: 0.6 });
      return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + (rot || 0) + ') scale(' + (s || 1) + ')">' + t + '</g>';
    }

    /* contenido de la pantalla del celular (coord. 0..100 x 0..200) */
    function pantalla(flip, pose, dx) {
      var g = id();
      var inner = '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9F0F7"/><stop offset="1" stop-color="#CBD8E6"/></linearGradient></defs>' +
        R(0, 0, 100, 200, 'url(#' + g + ')') + R(0, 128, 100, 72, '#B9C8D9') + R(0, 126, 100, 3, '#fff', { opacity: 0.45 }) +
        cfg.eq(dx || 0) +
        L.cliente({ x: 30 + (dx || 0) * 0.4, y: 264, escala: 1.04, pose: pose });
      return flip ? '<g transform="translate(100 0) scale(-1 1)">' + inner + '</g>' : inner;
    }

    /* iconos de la burbuja (centrados en 0,0, ~80 px) */
    var ICON = {
      1: function () { return Pa('M0 -36 C-23 -36 -35 -19 -35 -3 C-35 21 0 54 0 54 C0 54 35 21 35 -3 C35 -19 23 -36 0 -36 Z', '#14B8A6', { stroke: '#0B8F82', strokeWidth: 2 }) + Ci(0, -4, 12, '#fff'); },
      2: function () { return Pa('M0 32 C-48 -4 -32 -42 -11 -36 C-4 -34 0 -27 0 -27 C0 -27 4 -34 11 -36 C32 -42 48 -4 0 32 Z', '#EF6C6C', { stroke: '#C94B4B', strokeWidth: 2 }) + Pa('M-22 -24 C-30 -20 -32 -10 -28 -4', 'none', { stroke: '#fff', strokeWidth: 3.5, opacity: 0.6, strokeLinecap: 'round' }); },
      3: function () { return R(-46, -24, 56, 42, '#1F3A5F', { rx: 5 }) + Pa('M14 -14 L34 -14 L48 2 L48 18 L14 18 Z', '#2F6FD1') + R(21, -8, 14, 10, '#CFE4FF', { rx: 2 }) + Ci(-26, 22, 9, '#0F2A47') + Ci(-26, 22, 3.5, '#fff') + Ci(32, 22, 9, '#0F2A47') + Ci(32, 22, 3.5, '#fff') + Li(-40, -10, -4, -10, '#14B8A6', 4); },
      4: function () {
        function st(cx, cy, r) { var s = ''; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; s += (i ? 'L' : 'M') + f(cx + rr * Math.cos(a)) + ' ' + f(cy + rr * Math.sin(a)) + ' '; } return Pa(s + 'Z', '#FFC94D', { stroke: '#E0A526', strokeWidth: 2, strokeLinejoin: 'round' }); }
        return st(-40, 6, 20) + st(0, -8, 28) + st(40, 6, 20);
      },
      5: function () { return R(-40, -8, 18, 44, '#1F3A5F', { rx: 4 }) + Pa('M-14 34 L-14 -4 L2 -34 C12 -38 22 -30 18 -16 L14 -6 L38 -6 C48 -6 50 6 43 12 C48 17 46 26 39 28 C41 35 35 40 28 40 L-14 40 Z', '#F0C4A0', { stroke: '#D9A27C', strokeWidth: 2, strokeLinejoin: 'round' }); }
    };

    function burbuja(n, A) {
      // A = true: celular a la izquierda, burbuja a la derecha
      var x0 = 392, x1 = 756, y0 = 196, y1 = 376, s = '';
      var d = A ? 1 : -1;
      function X(x) { return A ? x : 800 - x; }
      var bx = A ? x0 : 800 - x1;
      var tail = A ? [[x0 + 1, 262], [x0 - 44, 300], [x0 + 1, 318]] : [[800 - x0 - 1, 262], [800 - x0 + 44, 300], [800 - x0 - 1, 318]];
      var edge = A ? x0 : 800 - x0;
      s += R(bx + 4, y0 + 10, x1 - x0, y1 - y0, '#0F2A47', { rx: 34, opacity: 0.13 });
      s += R(bx, y0, x1 - x0, y1 - y0, '#fff', { rx: 34, stroke: '#C9D4E3', strokeWidth: 3 });
      s += Po(tail, '#fff', { stroke: '#C9D4E3', strokeWidth: 3, strokeLinejoin: 'round' });
      s += R(edge - 4, 266, 8, 48, '#fff');
      // icono + renglones
      var ic = bx + 78;
      s += Ci(ic, 286, 54, '#E8F7F5', { stroke: '#BFE8E3', strokeWidth: 3 });
      s += '<g transform="translate(' + ic + ' 286)">' + ICON[n]() + '</g>';
      var rx0 = bx + 152;
      s += R(rx0, 246, 170, 18, '#C9D4E3', { rx: 9 }) + R(rx0, 278, 140, 18, '#DDE5EF', { rx: 9 }) + R(rx0, 310, 100, 18, '#E8EEF5', { rx: 9 });
      return '<g class="' + P + '-bub">' + s + '</g>';
    }
    function barras(x, y) {
      var s = '';
      [22, 40, 58, 36, 50].forEach(function (h, i) {
        s += '<g class="' + P + '-bar" style="animation-delay:' + (i * 0.17) + 's">' + R(x + i * 18, y - h / 2, 11, h, '#14B8A6', { rx: 5.5 }) + '</g>';
      });
      return s;
    }

    var POSE = ['hablando', 'senalando', 'hablando', 'senalando', 'hablando'];
    var DX = [0, 2, -2, 3, 0];
    function toma(n) {
      var A = (n % 2) === 1, i = n - 1;
      var px = A ? 238 : 562;
      var ph = L.celular({ x: px, y: 226, alto: 416, rec: true, ui: false, contenido: pantalla(!A, POSE[i], DX[i]) });
      var bx = A ? 470 : 330, by = 104;
      var bd = '<g class="' + P + '-pop">' + L.badge(n, { x: bx, y: by, r: 24, escala: 2.35 }) + '</g>';
      var bar = barras(A ? 556 : 168, by);
      var piso = '<ellipse cx="' + px + '" cy="440" rx="150" ry="10" fill="#0F2A47" opacity=".1"/>';
      return cfg.wrap(css + piso + ph + bd + bar + burbuja(n, A));
    }
    var out = {};
    [1, 2, 3, 4, 5].forEach(function (n) { out['t' + n] = toma(n); });
    out.pano = pano;
    return out;
  })(L, CFG_V6);


  /* ---------------------------- s01 Portada ---------------------------- */
  st.s01 = svg(
    suelo(400, 390, 370, 62) +
    sis(525, 222, 1.36, true) +
    an('wt-bob', tec(150, 430, 1.4, { pose: 'grabando' })) +
    star(700, 60, 16, '#fff', 0.9) + star(738, 100, 9, '#FFF3B0', 0.9)
  );

  /* ---------------------------- s02 Reglas de oro ---------------------------- */
  var s02 = El(330, 250, 210, 200, '#fff', { opacity: 0.6 }) + El(330, 436, 150, 16, '#0F2A47', { opacity: 0.14 }) +
    an('wt-bob', tec(300, 432, 1.82, { pose: 'grabando' }));
  [[566, 66], [676, 146], [712, 248], [676, 344], [590, 408]].forEach(function (b, i) { s02 += an('wt-pop', badge(i + 1, b[0], b[1], 34), 'animation-delay:' + (i * 0.25) + 's'); });
  st.s02 = svg(s02);

  /* ---------------------------- s03 Limpia el lente ---------------------------- */
  (function () {
    var gb = nid(), cx = 250, cy = 232;
    var s = '<defs><linearGradient id="' + gb + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4A5670"/><stop offset=".3" stop-color="#1C2536"/><stop offset="1" stop-color="#0A0F1A"/></linearGradient></defs>';
    var ph = '';
    ph += R(-110, -190, 220, 380, '#0F2A47', { rx: 36, opacity: 0.2, transform: 'translate(8 14)' });
    ph += R(-110, -190, 220, 380, '#9AA8C0', { rx: 36 }) + R(-106, -186, 212, 372, 'url(#' + gb + ')', { rx: 33 });
    ph += R(-94, -172, 108, 108, '#0B1020', { rx: 24, stroke: '#4A5878', strokeWidth: 2 });
    ph += lente(-60, -138, 24) + lente(-60, -88, 24) + lente(-16, -112, 17) + Ci(-24, -82, 6, '#FFE9A8') + Ci(-12, -98, 3, '#FFF');
    ph += Ci(0, 40, 22, 'none', { stroke: '#2E3A56', strokeWidth: 3, opacity: 0.7 }) + Ci(0, 40, 10, '#2E3A56', { opacity: 0.6 });
    ph += Po([[-106, -186], [-20, -186], [-106, 70]], '#fff', { opacity: 0.07 });
    s += gT(cx, cy, ph, 1.1, -7);
    var lx = 590, ly = 225, lr = 150, c = nid();
    s += Ci(lx + 4, ly + 10, lr + 6, '#0F2A47', { opacity: 0.16 });
    s += Ci(lx, ly, lr, '#C9D4E3') + Ci(lx, ly, lr - 8, '#EAF0F8');
    s += '<clipPath id="' + c + '"><circle cx="' + lx + '" cy="' + ly + '" r="' + (lr - 8) + '"/></clipPath><g clip-path="url(#' + c + ')">';
    s += R(lx - lr, ly - lr, lr * 2, lr * 2, '#101A30');
    s += lente(lx, ly, 112);
    s += an('wt-clean', manchas(lx, ly, 112));
    s += an('wt-wipe', V6.pano(lx, ly, 2.3, -6));
    s += '</g>';
    s += Pl([[cx + 4, cy - 150], [lx - lr + 28, ly - 100]], TEAL, 3, { strokeDasharray: '2 9', opacity: 0.9 }) + Pl([[cx + 4, cy - 106], [lx - lr + 8, ly + 70]], TEAL, 3, { strokeDasharray: '2 9', opacity: 0.9 });
    s += an('wt-twk', star(lx + 120, ly - 118, 22, '#fff'), '') + an('wt-twk', star(lx - 100, ly + 104, 14, '#FFF3B0'), 'animation-delay:.5s');
    st.s03 = svg(s);
  })();

  /* ---------------------------- s04 Graba en vertical ---------------------------- */
  (function () {
    var s = '';
    s += phone(215, 222, 390, { contenido: pantSala(sis(50, 96, 0.26, true)), rec: true });
    s += chk(334, 70, 1.5);
    var eqH = '<g transform="translate(50 100) rotate(-90) translate(-100 -50)">' +
      R(0, 0, 200, 100, '#E6ECF4') + R(0, 66, 200, 34, '#DCE4EE') + sis(100, 54, 0.3, true) + '</g>';
    s += phone(585, 240, 395, { contenido: eqH, inclinacion: 90, ui: false });
    s += crz(752, 130, 1.5);
    st.s04 = svg(s);
  })();

  /* ---------------------------- s05 Enfoca y cuida la luz ---------------------------- */
  (function () {
    var s = '', alto = 400, px = 215, py = 225;
    s += phone(px, py, alto, { contenido: pantSala(sis(50, 96, 0.27, true)), enfoque: { x: 50, y: 92, t: 38 } });
    var tp = sp(px, py, alto, 50, 92);
    s += an('wt-tap', L.mano({ x: tp[0], y: tp[1], escala: 1.15, toque: true }));
    s += card(470, 18, 300, 200, R(470, 150, 300, 70, '#DCE4EE') + sis(655, 106, 0.4, true) + L.foco({ x: 535, y: 140, escala: 1.7, encendido: true }), '#F1F5FA');
    s += chk(742, 36, 1.0);
    s += card(470, 232, 300, 200, R(470, 364, 300, 70, '#DCE4EE') + L.sol({ x: 690, y: 290, escala: 1.7 }) + sis(620, 340, 0.4, true), '#F1F5FA');
    s += crz(742, 250, 1.0);
    st.s05 = svg(s);
  })();

  /* ---------------------------- s06 Codos pegados, camina lento ---------------------------- */
  (function () {
    var tx = 450, ty = 392, k = 1.75;
    var s = suelo(430, 410, 400, 46);
    s += an('wt-pulse', pasos(tx - 250, ty - 120, 1.35, 10, 21));
    s += an('wt-bob', tec(tx, ty, k, { pose: 'caminando' }));
    var e1 = [tx + 4 * k, ty - 113 * k], e2 = [tx + 21 * k, ty - 116 * k];
    s += an('wt-pulse', Ci(e1[0], e1[1], 24, 'none', { stroke: TEAL, strokeWidth: 5, strokeDasharray: '10 8' }));
    s += flecha(e1[0] - 100, e1[1] + 36, e1[0] - 30, e1[1] + 12, TEAL, 8);
    s += flecha(e2[0] + 96, e2[1] + 36, e2[0] + 34, e2[1] + 14, TEAL, 8);
    s += badge(4, 130, 70, 36);
    st.s06 = svg(s);
  })();

  /* ---------------------------- s07 Ordena el cuadro ---------------------------- */
  (function () {
    var s = '', alto = 390;
    s += phone(215, 222, alto, { contenido: pantSala(sis(50, 104, 0.26, true)), rec: true });
    s += chk(332, 62, 1.5);
    var cj = L.cajasDesorden({ x: 30, y: 128, escala: 0.44 });
    s += phone(585, 222, alto, { contenido: pantSala(sis(54, 76, 0.23, true) + cj), rec: true });
    s += crz(702, 62, 1.5);
    st.s07 = svg(s);
  })();

  /* ---------------------------- s08 FASE 1 ANTES ---------------------------- */
  st.s08 = svg(
    cuarto(490, 226, 1.28, { luz: true }) +
    an('wt-bob', tec(140, 430, 1.5, { pose: 'grabando' }))
  );

  /* ---------- v6 · tomas de DESPUES: insignia y equipo sobre la banqueta ---------- */
  function insignia(x, y, k) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')">' +
      '<rect x="3" y="6" width="178" height="48" rx="24" fill="#0F2A47" opacity=".22"/>' +
      '<rect width="178" height="48" rx="24" fill="#0B8F82" stroke="#fff" stroke-width="4"/>' +
      '<text x="89" y="34" text-anchor="middle" fill="#fff" font-family="Segoe UI, Arial, sans-serif" font-size="27" font-weight="800">DESPU&#201;S</text></g>';
  }
  /* punto del piso de local_fachada (respeta el espejo) */
  function enFachada(base, wx, wy) {
    var q = L.punto(base, wx, wy, 0);
    if (base.espejo) q[0] = 2 * base.x - q[0];
    return q;
  }
  /* sistema ya instalado, junto a la entrada */
  function sisFachada(base, wx, wy, k) {
    var q = enFachada(base, wx, wy);
    return L.sistemaPurificacion({ x: q[0], y: q[1], escala: base.escala * k, encendido: true, espejo: !!base.espejo });
  }
  function sisEn(x, y, s) { return L.sistemaPurificacion({ x: x, y: y, escala: s, encendido: true }); }
  /* manguera (agua) o cable (luz) que llega al equipo */
  function linea(d, col, w) {
    return Pa(d, 'none', { stroke: '#0F2A47', strokeWidth: w + 4, strokeLinecap: 'round', opacity: 0.35 }) + Pa(d, 'none', { stroke: col, strokeWidth: w, strokeLinecap: 'round' });
  }

  /* s09..s14 = tomas de ANTES; d09..d14 = las mismas composiciones con el sistema instalado */
  function svgD(inner, despues, x, y, k) { return svg(inner + (despues ? insignia(x, y, k) : '')); }

  /* ---------------------------- Afuera - 2 fotos abiertas ---------------------------- */
  function toma09(d) {
    var s = '', a = 420;
    var cal = function (esp) {
      var x = 50 + (esp ? 36 : -36) * 0.34, base = { x: x, y: 103 + 2 * 0.34, escala: 0.34, espejo: esp };
      return pant('#E8F0F8', '#CFDAE8', R(0, 140, 100, 60, '#C9D2DC') + fach(50, 103, 0.34, { espejo: esp }) + (d ? sisFachada(base, 30, 92, 0.46) : ''));
    };
    s += phone(230, 232, a, { contenido: cal(false), rec: true });
    s += phone(570, 232, a, { contenido: cal(true), rec: true });
    s += badge(1, 230, 30, 28) + badge(2, 570, 30, 28);
    return svgD(s, d, 340, 386, 0.67);
  }

  /* ---------------------------- Afuera - 2 fotos cerradas ---------------------------- */
  function toma10(d) {
    var s = '', a = 420, k = 0.64;
    var cer = function (esp) {
      var ox = 50 - (esp ? -48.5 : 48.5) * k, oy = 104 - 50 * k;
      return pant('#E8F0F8', '#CFDAE8', R(0, 150, 100, 50, '#C9D2DC') + L.local_fachada({ x: ox, y: oy, escala: k, espejo: esp }) +
        (d ? sisFachada({ x: ox, y: oy, escala: k, espejo: esp }, 88, 92, 0.34) : ''));
    };
    s += phone(230, 232, a, { contenido: cer(false), rec: true, enfoque: { x: 50, y: 98, t: 40 } });
    s += phone(570, 232, a, { contenido: cer(true), rec: true, enfoque: { x: 50, y: 98, t: 40 } });
    s += badge(1, 230, 30, 28) + badge(2, 570, 30, 28);
    return svgD(s, d, 340, 386, 0.67);
  }

  /* ---------------------------- Afuera - 2 videos caminando ---------------------------- */
  function toma11(d) {
    var base = { x: 590 - 36 * 1.02, y: 210 + 2 * 1.02, escala: 1.02 };
    return svgD(
      suelo(420, 400, 390, 46) +
      fach(590, 210, 1.02, {}) +
      (d ? sisFachada(base, 40, 94, 0.44) : '') +
      an('wt-pulse', pasos(250, 330, 1.0, 10, 17)) +
      an('wt-bob', tec(190, 318, 1.45, { pose: 'caminando' })) +
      badge(10, 98, 70, 38), d, 600, 20);
  }

  /* ---------------------------- Adentro - 2 fotos abiertas ---------------------------- */
  function toma12(d) {
    var s = '', o = d ? { luz: true, hueco: false } : { luz: true };
    var oe = d ? { luz: true, hueco: false, espejo: true } : { luz: true, espejo: true };
    s += card(26, 22, 358, 406, cuarto(205, 230, 1.14, o) + (d ? equipoEnCuarto(205, 230, 1.14, false) : ''), '#F6F9FC');
    s += card(416, 22, 358, 406, cuarto(595, 230, 1.14, oe) + (d ? equipoEnCuarto(595, 230, 1.14, true) : ''), '#F6F9FC');
    s += badge(1, 70, 66, 30) + badge(2, 460, 66, 30);
    return svgD(s, d, 311, 394, 1.0);
  }

  /* ---------------------------- Adentro - 2 fotos cerradas ---------------------------- */
  function toma13(d) {
    var s = '';
    var luz = function (x) { return L.foco({ x: x, y: 70, escala: 1.5, encendido: true }); };
    var agua = d ? linea('M152 286 C112 300 96 310 92 344', '#2F6FD1', 14) + sisEn(62, 340, 0.44) : '';
    var corr = d ? R(590, 164, 36, 40, '#2B3445', { rx: 9 }) + linea('M608 198 C608 250 520 250 505 342', '#2B3445', 10) + sisEn(474, 340, 0.44) : '';
    s += card(26, 22, 358, 406, pared(26, 22, 358, 406) + detLlave(52, 38) + luz(332) + agua, '#F3EEE3');
    s += card(416, 22, 358, 406, pared(416, 22, 358, 406) + detContacto(448, 52) + luz(722) + corr, '#F3EEE3');
    s += badge(1, 70, 66, 30) + badge(2, 460, 66, 30);
    return svgD(s, d, 311, 394, 1.0);
  }

  /* ---------------------------- Adentro - 2 videos caminando ---------------------------- */
  function toma14(d) {
    var s = '', k = 1.28, cx = 410, cy = 222;
    var b = roomBase(cx, cy, k, false);
    s += cuarto(cx, cy, k, d ? { luz: true, hueco: false } : { luz: true });
    if (d) s += equipoEnCuarto(cx, cy, k, false);
    var a = L.punto(b, 40, 118, 0), t = L.punto(b, 14, 118, 0);
    s += an('wt-pulse', L.huellaPasos({ x: a[0], y: a[1], escala: k, n: 10, paso: 16 }));
    s += an('wt-bob', tec(t[0], t[1], 1.0, { pose: 'caminando' }));
    s += badge(10, 100, 70, 38);
    return svgD(s, d, 606, 20, 1.0);
  }

  [['09', toma09], ['10', toma10], ['11', toma11], ['12', toma12], ['13', toma13], ['14', toma14]].forEach(function (t) {
    st['s' + t[0]] = t[1](false);
    st['d' + t[0]] = t[1](true);
  });

  /* ---------------------------- s15 FASE 2 DESPUES ---------------------------- */
  st.s15 = svg(
    suelo(400, 380, 370, 64) +
    sis(385, 212, 1.4, true) +
    an('wt-pop', chk(690, 76, 2.1)) +
    an('wt-twk', star(150, 66, 18, '#fff')) +
    an('wt-twk', star(190, 110, 10, '#FFF3B0'), 'animation-delay:.6s') +
    an('wt-twk', star(640, 400, 16, '#fff'), 'animation-delay:.3s')
  );

  /* ---------------------------- s16 Antes / Despues ---------------------------- */
  (function () {
    var s = '', k = 0.98;
    s += card(24, 36, 340, 378, cuarto(194, 232, k, { luz: true }), '#F6F9FC', '#B8C4D4');
    s += card(436, 36, 340, 378, cuarto(606, 232, k, { luz: true, hueco: false }) + equipoEnCuarto(606, 232, k, false), '#F6F9FC', TEAL);
    s += chk(738, 64, 1.2);
    s += flecha(378, 225, 424, 225, TEAL, 11);
    st.s16 = svg(s);
  })();

  /* ---------------------------- s17 Tomas de cerca (3 fotos) ---------------------------- */
  (function () {
    var s = '', a = 395, xs = [140, 400, 660];
    var det = [detTanque(), detOsmosis(), detTablero()];
    for (var i = 0; i < 3; i++) {
      s += phone(xs[i], 238, a, { contenido: det[i], rec: false });
      s += badge(i + 1, xs[i], 30, 28);
    }
    st.s17 = svg(s);
  })();

  /* ---------------------------- s20 Video 360 ---------------------------- */
  (function () {
    var cx = 440, cy = 268, rx = 320, ry = 150, s = '';
    s += El(cx, cy, rx + 24, ry + 18, '#fff', { opacity: 0.7 }) + El(cx, cy, rx - 20, ry - 12, '#E3EAF3');
    s += El(cx, cy, rx, ry, 'none', { stroke: TEAL, strokeWidth: 9, class: 'wt-dash' });
    [-40, 140].forEach(function (d) {
      var t = d * Math.PI / 180, px = cx + rx * Math.cos(t), py = cy + ry * Math.sin(t);
      var tx = -rx * Math.sin(t), ty = ry * Math.cos(t), m = Math.hypot(tx, ty); tx /= m; ty /= m;
      var nx = -ty, ny = tx;
      s += Po([[px + tx * 26, py + ty * 26], [px + nx * 19, py + ny * 19], [px - nx * 19, py - ny * 19]], TEAL, { stroke: '#0E8F82', strokeWidth: 2.5, strokeLinejoin: 'round' });
    });
    s += sis(150, 236, 0.76, true);
    s += an('wt-bob', tec(cx + 10, cy + 100, 1.1, { pose: 'grabando' }));
    s += R(570, 20, 190, 70, '#fff', { rx: 35, stroke: TEAL, strokeWidth: 5 }) +
      N.el('text', { x: 665, y: 70, textAnchor: 'middle', fill: MAR, fontFamily: 'Segoe UI, Arial, sans-serif', fontSize: 50, fontWeight: 800 }, '360°');
    st.s20 = svg(s);
  })();

  /* ---------------------------- s21 FASE 3 Entrevista ---------------------------- */
  st.s21 = svg(
    suelo(400, 408, 380, 44) +
    sis(635, 205, 0.86, true) +
    an('wt-pulse', pasos(290, 430, 1.0, 3, 34)) +
    an('wt-bob', tec(200, 428, 1.5, { pose: 'grabando' })) +
    L.cliente({ x: 470, y: 430, escala: 1.5, pose: 'hablando', espejo: true })
  );

  /* ---------------------------- s22 / s23 Preguntas ---------------------------- */
  st.s22 = svg(
    suelo(400, 408, 380, 44) +
    L.cliente({ x: 250, y: 430, escala: 1.5, pose: 'hablando', burbuja: true }) +
    an('wt-bob', tec(560, 430, 1.5, { pose: 'grabando', espejo: true })) +
    badge(1, 300, 52, 32) + badge(2, 400, 52, 32) + badge(3, 500, 52, 32)
  );
  st.s23 = svg(
    suelo(400, 408, 380, 44) +
    sis(400, 168, 0.5, true) +
    an('wt-bob', tec(230, 430, 1.5, { pose: 'grabando' })) +
    L.cliente({ x: 580, y: 430, escala: 1.5, pose: 'hablando', burbuja: true, espejo: true }) +
    badge(4, 350, 52, 32) + badge(5, 450, 52, 32)
  );

  /* ---------------------------- s24 Checklist ---------------------------- */
  (function () {
    var s = '';
    var p = new N.Pz({ x: 290, y: 70, escala: 1.55 });
    p.sombraCaja(0, 0, 150, 200, { pad: 6, blur: 8, op: 0.28, dx: 8, dy: 6 });
    p.box(0, 0, 0, 150, 200, 6, { c: '#B07A4A', top: '#C58E5C', right: '#7E5330' });
    p.box(8, 12, 6, 134, 182, 1.8, { c: '#FFFFFF', top: '#FFFFFF', right: '#CBD5E1' });
    var rows = '';
    for (var i = 0; i < 6; i++) {
      var y = 30 + i * 27;
      rows += R(12, y - 8, 15, 15, '#fff', { rx: 3, stroke: '#14B8A6', strokeWidth: 2 });
      rows += Pa('M14.5 ' + (y - 0.5) + ' L18.5 ' + (y + 4) + ' L25.5 ' + (y - 6.5), 'none', { stroke: '#1FA34C', strokeWidth: 3.4, strokeLinecap: 'round', strokeLinejoin: 'round' });
      rows += R(36, y - 3, 74 + (i % 3) * 8, 6, '#CBD5E1', { rx: 3 });
    }
    p.plano('z', 7.9, rows);
    p.box(44, -5, 6, 62, 16, 12, { c: '#9AA7B8', top: '#D5DCE6' });
    p.box(66, -6, 18, 18, 10, 5, { c: '#6B788C' });
    s += p.render();
    s += sis(625, 258, 0.78, true);
    s += chk(700, 88, 1.5);
    st.s24 = svg(s);
  })();

  /* ---------------------------- s25 Entrega ---------------------------- */
  (function () {
    var s = '', alto = 400, px = 190, py = 224;
    var tile = function (x, y, c0, c1, video) {
      var g = nid();
      var t = '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c0 + '"/><stop offset="1" stop-color="' + c1 + '"/></linearGradient></defs>';
      t += R(x, y, 40, 40, 'url(#' + g + ')', { rx: 5 });
      if (video) t += Ci(x + 20, y + 20, 11, '#000', { opacity: 0.45 }) + Po([[x + 17, y + 14], [x + 17, y + 26], [x + 27, y + 20]], '#fff');
      else t += Pa('M' + x + ' ' + (y + 40) + ' L' + (x + 12) + ' ' + (y + 22) + ' L' + (x + 22) + ' ' + (y + 33) + ' L' + (x + 29) + ' ' + (y + 26) + ' L' + (x + 40) + ' ' + (y + 40) + ' Z', '#fff', { opacity: 0.55 }) + Ci(x + 29, y + 11, 4.5, '#FFF3B0');
      return t;
    };
    var gal = R(0, 0, 100, 200, '#F4F7FB') + R(0, 0, 100, 22, MAR) + Ci(12, 11, 3, '#fff') + Ci(22, 11, 3, '#fff', { opacity: 0.6 });
    var cols = [['#4C8DF0', '#1E4FA8'], ['#2EDAC6', '#0E8F82'], ['#7FB1F5', '#2F6FD1'], ['#14B8A6', '#1F3A5F'], ['#9CC5F8', '#4C8DF0'], ['#2F6FD1', '#14397E']];
    for (var i = 0; i < 6; i++) gal += tile(7 + (i % 2) * 47, 30 + Math.floor(i / 2) * 42, cols[i][0], cols[i][1], i === 1 || i === 4);
    gal += tile(7, 156, '#5E96EA', '#1E4FA8', false) + tile(54, 156, '#2EDAC6', '#14397E', true);
    s += phone(px, py, alto, { contenido: gal, ui: false });
    s += flecha(330, 226, 470, 226, TEAL, 11, 'wt-dash');
    [0, 0.8, 1.6].forEach(function (d) {
      s += an('wt-fly', R(318, 206, 34, 34, '#4C8DF0', { rx: 6, stroke: '#fff', strokeWidth: 2.5 }), 'animation-delay:' + d + 's');
    });
    var nube = function (cl, g, dy) {
      dy = dy || 0;
      return Ci(-62, 14 + dy, 50 + g, cl) + Ci(2, -22 + dy, 70 + g, cl) + Ci(70, 12 + dy, 46 + g, cl) + R(-112 - g, 12 + dy - g, 228 + 2 * g, 52 + 2 * g, cl, { rx: 26 + g });
    };
    s += gT(628, 196, nube('#0F2A47', 0, 10).replace(/<(circle|rect)/g, '<$1 opacity="0.13"') + nube(TEAL, 6) + nube('#FFFFFF', 0), 1.1);
    s += chk(628, 214, 1.8);
    st.s25 = svg(s);
  })();

  ['t1', 't2', 't3', 't4', 't5'].forEach(function (k) { st[k] = V6[k]; });
  return st;
})();

/* Escenas Ice Supply (v5) - construidas con LIB3D (debe cargarse ANTES de este archivo).
   Prefijo de clases/keyframes: ic-   Equipo de la marca: LIB3D.fabricadoraHielo + LIB3D.cubosHielo */
window.ICE_ESCENAS = (function () {
  'use strict';
  var L = window.LIB3D;
  var BG = '#EDF2F7', TEAL = '#14B8A6', NAVY = '#1F3A5F';

  var CSS =
    '@keyframes ic-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}' +
    '@keyframes ic-caida{0%{transform:translateY(-34px);opacity:0}15%{opacity:1}75%{opacity:1}100%{transform:translateY(62px);opacity:0}}' +
    '@keyframes ic-trapo{0%,100%{transform:translate(-34px,10px)}50%{transform:translate(34px,-10px)}}' +
    '@keyframes ic-brillo{0%,100%{opacity:.15;transform:scale(.6)}50%{opacity:1;transform:scale(1.1)}}' +
    '@keyframes ic-toque{0%,100%{transform:translate(0,0)}50%{transform:translate(-4px,-6px)}}' +
    '@keyframes ic-giro{to{stroke-dashoffset:-56}}' +
    '@keyframes ic-sube{0%,100%{transform:translateX(0)}50%{transform:translateX(14px)}}' +
    '.ic-bob{animation:ic-bob .9s ease-in-out infinite}' +
    '.ic-f1,.ic-f2,.ic-f3,.ic-f4{animation:ic-caida 2.4s linear infinite}' +
    '.ic-f2{animation-delay:-.6s}.ic-f3{animation-delay:-1.2s}.ic-f4{animation-delay:-1.8s}' +
    '.ic-trapo{animation:ic-trapo 2.2s ease-in-out infinite}' +
    '.ic-brillo{animation:ic-brillo 1.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}' +
    '.ic-b2{animation-delay:-.5s}.ic-b3{animation-delay:-1s}' +
    '.ic-toque{animation:ic-toque 1.5s ease-in-out infinite}' +
    '.ic-giro{stroke-dasharray:14 14;animation:ic-giro 1.4s linear infinite}' +
    '.ic-sube{animation:ic-sube 1.8s ease-in-out infinite}';

  function svg(inner) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><style>' + CSS + '</style>' +
      '<rect width="800" height="450" fill="' + BG + '"/>' + inner + '</svg>';
  }
  function sombra(x, y, rx, ry, op) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="#0F2A47" opacity="' + (op || 0.1) + '"/>'; }
  function losa(ox, oy, s, off, w, d) {
    var q = L.punto({ x: ox, y: oy, escala: s }, off[0], off[1], 0);
    return L.piso({ x: q[0], y: q[1], escala: s, w: w, d: d });
  }
  function equipo(x, y, s, extra) {
    var o = { x: x, y: y, escala: s, encendido: true }; for (var k in extra) o[k] = extra[k];
    return L.fabricadoraHielo(o);
  }
  function tarjeta(x, y, w, h, fill, r) {
    return '<rect x="' + (x + 3) + '" y="' + (y + 8) + '" width="' + w + '" height="' + h + '" rx="' + (r || 22) + '" fill="#0F2A47" opacity=".14"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r || 22) + '" fill="' + (fill || '#fff') + '"/>';
  }
  function star(x, y, r, col, cls) {
    return '<path class="' + (cls || '') + '" d="M' + x + ' ' + (y - r) + ' Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y + r) + ' Q' + x + ' ' + y + ' ' + (x - r) + ' ' + y + ' Q' + x + ' ' + y + ' ' + x + ' ' + (y - r) + ' Z" fill="' + col + '"/>';
  }
  function flecha(x1, y, x2, col, h) {
    h = h || 16; var dir = x2 > x1 ? 1 : -1, hd = h * 1.5;
    return '<polygon points="' + x1 + ',' + (y - h / 2) + ' ' + (x2 - dir * hd) + ',' + (y - h / 2) + ' ' + (x2 - dir * hd) + ',' + (y - h) + ' ' + x2 + ',' + y + ' ' + (x2 - dir * hd) + ',' + (y + h) + ' ' + (x2 - dir * hd) + ',' + (y + h / 2) + ' ' + x1 + ',' + (y + h / 2) + '" fill="' + col + '" stroke="' + col + '" stroke-width="3" stroke-linejoin="round"/>';
  }
  function cubo(x, y, s, op) {
    var c = 0.866 * s, h = 0.5 * s;
    return '<g transform="translate(' + x + ' ' + y + ')"' + (op ? ' opacity="' + op + '"' : '') + '>' +
      '<polygon points="0,' + (-s) + ' ' + c + ',' + (-h) + ' 0,0 ' + (-c) + ',' + (-h) + '" fill="#F4FCFF" stroke="#fff" stroke-width="1"/>' +
      '<polygon points="' + (-c) + ',' + (-h) + ' 0,0 0,' + s + ' ' + (-c) + ',' + h + '" fill="#BFE3F3" stroke="#fff" stroke-width=".8" stroke-opacity=".6"/>' +
      '<polygon points="0,0 ' + c + ',' + (-h) + ' ' + c + ',' + h + ' 0,' + s + '" fill="#8CC6E0" stroke="#fff" stroke-width=".8" stroke-opacity=".5"/>' +
      '</g>';
  }

  /* contenido de pantalla de celular (coord. 0..100 x 0..200) */
  function fondoPant() {
    return '<rect width="100" height="200" fill="#D6E2EE"/><rect y="118" width="100" height="82" fill="#BCCADA"/>' +
      '<polygon points="0,132 100,108 100,200 0,200" fill="#C7D5E3" opacity=".7"/>';
  }
  function equipoPant(s, bottom, extra) {
    return fondoPant() + equipo(50 - 3.5 * s, bottom - 70 * s, s, extra || {});
  }
  function zoomPant(s, wx, wy, wz, px, py, extra) {
    var ox = px - (wx - wy) * 0.866 * s, oy = py - ((wx + wy) * 0.5 - wz) * s;
    return '<rect width="100" height="200" fill="#C9D8E7"/>' + equipo(ox, oy, s, extra || {});
  }

  function tec(x, y, s, pose, esp) { return L.tecnico({ x: x, y: y, escala: s, pose: pose || 'grabando', espejo: !!esp }); }
  function cli(x, y, s, pose, esp, bub) { return L.cliente({ x: x, y: y, escala: s, pose: pose || 'hablando', espejo: !!esp, burbuja: !!bub }); }
  function bad(n, x, y, s) { return L.badge(n, { x: x, y: y, escala: s || 1.5 }); }
  function destellos(x, y, k) {
    k = k || 1;
    return star(x, y, 16 * k, '#fff', 'ic-brillo') + star(x + 26 * k, y - 20 * k, 10 * k, '#FFE9A0', 'ic-brillo ic-b2') + star(x - 22 * k, y - 24 * k, 8 * k, '#fff', 'ic-brillo ic-b3');
  }
  function cuarto(ox, oy, s, o) {
    var base = { x: ox, y: oy, escala: s };
    var cfg = { x: ox, y: oy, escala: s, luz: true, contacto: true, llave: true, hueco: true };
    for (var k in o) cfg[k] = o[k];
    return { base: base, svg: L.cuarto_interior(cfg) };
  }
  function equipoEnCuarto(base, extra) {
    var r = 0.9, q = L.punto(base, 95 - 37 * r, 92 - 33 * r, 0);
    if (base.espejo) q[0] = 2 * base.x - q[0];
    return equipo(q[0], q[1], base.escala * r, extra || {});
  }
  function huellas(x, y, s, n, paso) { return L.huellaPasos({ x: x, y: y, escala: s, n: n || 10, paso: paso || 24 }); }

  var E = {};
  var CFG_V6 = { pfx: 'ic', eq: function (dx) { return equipo(66 + dx, 132, 0.76); }, wrap: svg };
  /* =====================================================================
     v6 - TOMAS t1..t5 (testimonio): celular de frente grande con la clienta
     a 3/4 (busto) y el equipo de la marca detras; burbuja + badge a un lado.
     Pano de tela (s03) tambien se define aqui.
     ===================================================================== */
  var V6 = (function (L, cfg) {
    var N = L._n, R = N.R, Ci = N.Ci, El = N.El, Pa = N.Pa, Po = N.Po, Li = N.Li, Pl = N.Pl, f = N.f;
    var P = cfg.pfx, _k = 0;
    function id() { return P + '-v6-' + (++_k); }
    var css = '<style>' +
      '@keyframes ' + P + '-bub{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}' +
      '@keyframes ' + P + '-bar{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}' +
      '@keyframes ' + P + '-pop{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}' +
      '.' + P + '-bub{animation:' + P + '-bub 3s ease-in-out infinite}' +
      '.' + P + '-bar{transform-box:fill-box;transform-origin:50% 50%;animation:' + P + '-bar 1s ease-in-out infinite}' +
      '.' + P + '-pop{transform-box:fill-box;transform-origin:50% 50%;animation:' + P + '-pop 2s ease-in-out infinite}' +
      '</style>';

    /* pano de tela con pliegues (centrado en 0,0; ~100 x 76) */
    function pano(x, y, s, rot) {
      var g = id(), g2 = id();
      var d = 'M-48 -28 C-30 -38 -12 -22 6 -30 C24 -38 40 -30 50 -24 C44 -8 54 8 46 26 C28 34 14 22 -4 32 C-22 40 -38 30 -50 24 C-44 8 -54 -10 -48 -28 Z';
      var t = '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A6E8E0"/><stop offset=".55" stop-color="#6FCFC4"/><stop offset="1" stop-color="#3FAEA2"/></linearGradient>' +
        '<linearGradient id="' + g2 + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0B6F66" stop-opacity="0"/><stop offset="1" stop-color="#0B6F66" stop-opacity=".35"/></linearGradient></defs>';
      t += Pa(d, '#0F2A47', { opacity: 0.18, transform: 'translate(4 7)' });
      t += Pa(d, 'url(#' + g + ')', { stroke: '#2E9488', strokeWidth: 1.6, strokeLinejoin: 'round' });
      // pliegues: bandas oscuras suaves y brillos
      t += Pa('M-30 -30 C-22 -8 -26 12 -14 31 L2 30 C-8 10 -4 -10 -8 -28 Z', 'url(#' + g2 + ')');
      t += Pa('M18 -31 C26 -12 22 6 34 27 L46 24 C38 4 42 -12 36 -28 Z', 'url(#' + g2 + ')');
      t += Pa('M-44 -12 C-26 -6 -8 -16 10 -8 C26 0 40 -6 50 -2', 'none', { stroke: '#2E9488', strokeWidth: 1.6, opacity: 0.55, strokeLinecap: 'round' });
      t += Pa('M-46 8 C-28 14 -10 6 8 14 C24 20 38 14 48 18', 'none', { stroke: '#fff', strokeWidth: 2, opacity: 0.4, strokeLinecap: 'round' });
      t += Pa('M-38 -22 C-24 -28 -10 -16 4 -23', 'none', { stroke: '#fff', strokeWidth: 2.4, opacity: 0.55, strokeLinecap: 'round' });
      // dobladillo cosido
      t += Pa('M-41 -21 C-26 -30 -10 -15 6 -23 C22 -31 36 -24 44 -19 C39 -6 47 7 40 21 C26 27 14 16 -4 25 C-20 32 -33 24 -43 19 C-38 6 -46 -8 -41 -21 Z', 'none', { stroke: '#fff', strokeWidth: 1.2, strokeDasharray: '4 4', opacity: 0.6 });
      return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + (rot || 0) + ') scale(' + (s || 1) + ')">' + t + '</g>';
    }

    /* contenido de la pantalla del celular (coord. 0..100 x 0..200) */
    function pantalla(flip, pose, dx) {
      var g = id();
      var inner = '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9F0F7"/><stop offset="1" stop-color="#CBD8E6"/></linearGradient></defs>' +
        R(0, 0, 100, 200, 'url(#' + g + ')') + R(0, 128, 100, 72, '#B9C8D9') + R(0, 126, 100, 3, '#fff', { opacity: 0.45 }) +
        cfg.eq(dx || 0) +
        L.cliente({ x: 30 + (dx || 0) * 0.4, y: 264, escala: 1.04, pose: pose });
      return flip ? '<g transform="translate(100 0) scale(-1 1)">' + inner + '</g>' : inner;
    }

    /* iconos de la burbuja (centrados en 0,0, ~80 px) */
    var ICON = {
      1: function () { return Pa('M0 -36 C-23 -36 -35 -19 -35 -3 C-35 21 0 54 0 54 C0 54 35 21 35 -3 C35 -19 23 -36 0 -36 Z', '#14B8A6', { stroke: '#0B8F82', strokeWidth: 2 }) + Ci(0, -4, 12, '#fff'); },
      2: function () { return Pa('M0 32 C-48 -4 -32 -42 -11 -36 C-4 -34 0 -27 0 -27 C0 -27 4 -34 11 -36 C32 -42 48 -4 0 32 Z', '#EF6C6C', { stroke: '#C94B4B', strokeWidth: 2 }) + Pa('M-22 -24 C-30 -20 -32 -10 -28 -4', 'none', { stroke: '#fff', strokeWidth: 3.5, opacity: 0.6, strokeLinecap: 'round' }); },
      3: function () { return R(-46, -24, 56, 42, '#1F3A5F', { rx: 5 }) + Pa('M14 -14 L34 -14 L48 2 L48 18 L14 18 Z', '#2F6FD1') + R(21, -8, 14, 10, '#CFE4FF', { rx: 2 }) + Ci(-26, 22, 9, '#0F2A47') + Ci(-26, 22, 3.5, '#fff') + Ci(32, 22, 9, '#0F2A47') + Ci(32, 22, 3.5, '#fff') + Li(-40, -10, -4, -10, '#14B8A6', 4); },
      4: function () {
        function st(cx, cy, r) { var s = ''; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; s += (i ? 'L' : 'M') + f(cx + rr * Math.cos(a)) + ' ' + f(cy + rr * Math.sin(a)) + ' '; } return Pa(s + 'Z', '#FFC94D', { stroke: '#E0A526', strokeWidth: 2, strokeLinejoin: 'round' }); }
        return st(-40, 6, 20) + st(0, -8, 28) + st(40, 6, 20);
      },
      5: function () { return R(-40, -8, 18, 44, '#1F3A5F', { rx: 4 }) + Pa('M-14 34 L-14 -4 L2 -34 C12 -38 22 -30 18 -16 L14 -6 L38 -6 C48 -6 50 6 43 12 C48 17 46 26 39 28 C41 35 35 40 28 40 L-14 40 Z', '#F0C4A0', { stroke: '#D9A27C', strokeWidth: 2, strokeLinejoin: 'round' }); }
    };

    function burbuja(n, A) {
      // A = true: celular a la izquierda, burbuja a la derecha
      var x0 = 392, x1 = 756, y0 = 196, y1 = 376, s = '';
      var d = A ? 1 : -1;
      function X(x) { return A ? x : 800 - x; }
      var bx = A ? x0 : 800 - x1;
      var tail = A ? [[x0 + 1, 262], [x0 - 44, 300], [x0 + 1, 318]] : [[800 - x0 - 1, 262], [800 - x0 + 44, 300], [800 - x0 - 1, 318]];
      var edge = A ? x0 : 800 - x0;
      s += R(bx + 4, y0 + 10, x1 - x0, y1 - y0, '#0F2A47', { rx: 34, opacity: 0.13 });
      s += R(bx, y0, x1 - x0, y1 - y0, '#fff', { rx: 34, stroke: '#C9D4E3', strokeWidth: 3 });
      s += Po(tail, '#fff', { stroke: '#C9D4E3', strokeWidth: 3, strokeLinejoin: 'round' });
      s += R(edge - 4, 266, 8, 48, '#fff');
      // icono + renglones
      var ic = bx + 78;
      s += Ci(ic, 286, 54, '#E8F7F5', { stroke: '#BFE8E3', strokeWidth: 3 });
      s += '<g transform="translate(' + ic + ' 286)">' + ICON[n]() + '</g>';
      var rx0 = bx + 152;
      s += R(rx0, 246, 170, 18, '#C9D4E3', { rx: 9 }) + R(rx0, 278, 140, 18, '#DDE5EF', { rx: 9 }) + R(rx0, 310, 100, 18, '#E8EEF5', { rx: 9 });
      return '<g class="' + P + '-bub">' + s + '</g>';
    }
    function barras(x, y) {
      var s = '';
      [22, 40, 58, 36, 50].forEach(function (h, i) {
        s += '<g class="' + P + '-bar" style="animation-delay:' + (i * 0.17) + 's">' + R(x + i * 18, y - h / 2, 11, h, '#14B8A6', { rx: 5.5 }) + '</g>';
      });
      return s;
    }

    var POSE = ['hablando', 'senalando', 'hablando', 'senalando', 'hablando'];
    var DX = [0, 2, -2, 3, 0];
    function toma(n) {
      var A = (n % 2) === 1, i = n - 1;
      var px = A ? 238 : 562;
      var ph = L.celular({ x: px, y: 226, alto: 416, rec: true, ui: false, contenido: pantalla(!A, POSE[i], DX[i]) });
      var bx = A ? 470 : 330, by = 104;
      var bd = '<g class="' + P + '-pop">' + L.badge(n, { x: bx, y: by, r: 24, escala: 2.35 }) + '</g>';
      var bar = barras(A ? 556 : 168, by);
      var piso = '<ellipse cx="' + px + '" cy="440" rx="150" ry="10" fill="#0F2A47" opacity=".1"/>';
      return cfg.wrap(css + piso + ph + bd + bar + burbuja(n, A));
    }
    var out = {};
    [1, 2, 3, 4, 5].forEach(function (n) { out['t' + n] = toma(n); });
    out.pano = pano;
    return out;
  })(L, CFG_V6);


  /* s01 Portada */
  E.s01 = svg(
    losa(560, 280, 1.7, [-52, -52], 180, 170) +
    equipo(560, 280, 1.7) +
    sombra(190, 422, 90, 14, 0.2) + tec(190, 420, 1.85, 'grabando') +
    destellos(700, 60, 1.3)
  );

  /* s02 Reglas de oro */
  E.s02 = svg(
    sombra(400, 424, 160, 16, 0.14) +
    tec(400, 424, 1.95, 'grabando') +
    bad(1, 150, 95, 1.9) + bad(2, 110, 235, 1.9) + bad(3, 170, 370, 1.9) +
    bad(4, 650, 95, 1.9) + bad(5, 690, 250, 1.9) +
    L.celular({ x: 615, y: 365, alto: 115, rec: true, contenido: equipoPant(0.36, 124), ui: false, inclinacion: 8 })
  );

  /* s03 Limpia el lente */
  E.s03 = (function () {
    var cx = 400, cy = 225;
    var body = '<rect x="' + (cx - 125) + '" y="' + (cy - 195) + '" width="250" height="390" rx="42" fill="#0F2A47" opacity=".2" transform="translate(6 12)"/>' +
      '<rect x="' + (cx - 125) + '" y="' + (cy - 195) + '" width="250" height="390" rx="42" fill="#2A3550" stroke="#8EA0BF" stroke-width="3"/>' +
      '<rect x="' + (cx - 118) + '" y="' + (cy - 188) + '" width="236" height="376" rx="36" fill="#3B4A6B"/>' +
      '<polygon points="' + (cx - 118) + ',' + (cy - 188) + ' ' + (cx - 20) + ',' + (cy - 188) + ' ' + (cx - 118) + ',' + (cy - 30) + '" fill="#fff" opacity=".07"/>' +
      '<rect x="' + (cx - 88) + '" y="' + (cy - 165) + '" width="176" height="176" rx="40" fill="#0F1522" stroke="#5B6C8E" stroke-width="3"/>';
    function lente(x, y, r) {
      return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#1C2C4F" stroke="#9FB2D6" stroke-width="5"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.68) + '" fill="#0B1428"/>' +
        '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.4) + '" fill="#2F58B8"/>' +
        '<circle cx="' + (x - r * 0.2) + '" cy="' + (y - r * 0.22) + '" r="' + (r * 0.16) + '" fill="#fff" opacity=".8"/>';
    }
    var hu = '<ellipse cx="' + (cx - 50) + '" cy="' + (cy - 95) + '" rx="22" ry="14" fill="#fff" opacity=".35" transform="rotate(-25 ' + (cx - 50) + ' ' + (cy - 95) + ')"/>' +
      '<ellipse cx="' + (cx - 30) + '" cy="' + (cy - 25) + '" rx="26" ry="12" fill="#fff" opacity=".28" transform="rotate(18 ' + (cx - 30) + ' ' + (cy - 25) + ')"/>';
    var flash = '<circle cx="' + (cx + 52) + '" cy="' + (cy - 105) + '" r="12" fill="#FFE9A8" stroke="#fff" stroke-width="3"/>';
    var trapo = '<g class="ic-trapo">' + V6.pano(cx - 40, cy - 80, 1.95, 0) + '</g>';
    return svg(body + lente(cx - 40, cy - 118, 38) + lente(cx - 40, cy - 43, 38) + flash + hu + trapo +
      destellos(cx + 170, cy - 130, 2) + destellos(cx - 185, cy + 40, 1.3));
  })();

  /* s04 Graba en vertical */
  E.s04 = svg(
    L.celular({ x: 235, y: 225, alto: 400, rec: true, contenido: equipoPant(0.5, 130) }) +
    L.celular({ x: 590, y: 235, alto: 300, ui: false, inclinacion: 90, contenido: '<rect width="100" height="200" fill="#D6E2EE"/><rect y="118" width="100" height="82" fill="#BCCADA"/>' + equipo(26, 62, 0.4) }) +
    L.check({ x: 360, y: 70, escala: 2.7 }) + L.cruz({ x: 710, y: 90, escala: 2.7 })
  );

  /* s05 Enfoca y cuida la luz */
  E.s05 = svg(
    L.celular({ x: 235, y: 225, alto: 410, rec: true, contenido: equipoPant(0.55, 135), enfoque: { x: 50, y: 82, t: 44 } }) +
    '<g class="ic-toque">' + L.mano({ x: 262, y: 262, escala: 1.4 }) + '</g>' +
    tarjeta(485, 20, 285, 195) + sombra(655, 152, 55, 8, 0.14) + equipo(655, 105, 0.62) +
    L.foco({ x: 540, y: 150, escala: 1.7 }) + L.check({ x: 740, y: 52, escala: 1.3 }) +
    tarjeta(485, 235, 285, 195) + L.sol({ x: 705, y: 285, escala: 1.5 }) + sombra(655, 367, 55, 8, 0.14) + equipo(655, 320, 0.62) +
    L.cruz({ x: 740, y: 267, escala: 1.3 })
  );

  /* s06 Codos pegados, camina lento */
  E.s06 = (function () {
    var s = 1.9, x = 470, y = 420, ex = x + 2, ey = y - 117 * s;
    var arco = '<path d="M' + (ex - 44) + ' ' + (ey - 40) + ' Q' + (ex - 68) + ' ' + ey + ' ' + (ex - 44) + ' ' + (ey + 40) + '" fill="none" stroke="' + TEAL + '" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M' + (ex + 44) + ' ' + (ey - 40) + ' Q' + (ex + 68) + ' ' + ey + ' ' + (ex + 44) + ' ' + (ey + 40) + '" fill="none" stroke="' + TEAL + '" stroke-width="7" stroke-linecap="round"/>';
    return svg(
      losa(10, 215, 1.55, [-30, -30], 500, 120) +
      huellas(40, 238, 1.55, 8) +
      sombra(x, y, 130, 16, 0.2) +
      '<g class="ic-bob">' + tec(x, y, s, 'caminando') + arco + '</g>' +
      L.flechaCurva({ x: 665, y: 110, escala: 1.0, color: TEAL, espejo: true })
    );
  })();

  /* s07 Ordena el cuadro */
  E.s07 = svg(
    L.celular({ x: 210, y: 235, alto: 390, rec: true, contenido: equipoPant(0.5, 132) }) +
    L.celular({ x: 590, y: 235, alto: 390, rec: true, contenido: fondoPant() + equipo(34, 52, 0.4) + L.cajasDesorden({ x: 58, y: 118, escala: 0.5 }) }) +
    L.check({ x: 335, y: 45, escala: 2.0 }) + L.cruz({ x: 715, y: 45, escala: 2.0 })
  );

  /* s08 FASE 1 ANTES */
  E.s08 = (function () {
    var c = cuarto(360, 190, 1.3, { hueco: true });
    var t = L.punto(c.base, 200, 185, 0);
    return svg(c.svg + sombra(t[0] + 10, t[1] - 5, 50, 10, 0.2) + tec(t[0] + 10, t[1] - 5, 1.3, 'grabando'));
  })();

  /* ---------- v6 · tomas de DESPUES: insignia y equipo sobre la banqueta ---------- */
  function insignia(x, y, k) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (k || 1) + ')">' +
      '<rect x="3" y="6" width="178" height="48" rx="24" fill="#0F2A47" opacity=".22"/>' +
      '<rect width="178" height="48" rx="24" fill="#0B8F82" stroke="#fff" stroke-width="4"/>' +
      '<text x="89" y="34" text-anchor="middle" fill="#fff" font-family="Segoe UI, Arial, sans-serif" font-size="27" font-weight="800">DESPU&#201;S</text></g>';
  }
  /* punto del piso de local_fachada (respeta el espejo) */
  function enFachada(base, wx, wy) {
    var q = L.punto(base, wx, wy, 0);
    if (base.espejo) q[0] = 2 * base.x - q[0];
    return q;
  }
  /* fabricadora ya instalada */
  /* al fondo del cuarto: deja libre el frente para el tecnico y las huellas */
  function equipoAlFondo(base) {
    var q = L.punto(base, 30, 14, 0);
    if (base.espejo) q[0] = 2 * base.x - q[0];
    return equipoIn(q[0], q[1], base.escala * 0.9, base.espejo);
  }
  function equipoIn(x, y, s, esp) { return equipo(x, y, s, { espejo: !!esp }); }
  function iceFachada(base, wx, wy, k) {
    var q = enFachada(base, wx, wy);
    return equipoIn(q[0], q[1], base.escala * k, base.espejo);
  }
  function linea(d, col, w) {
    return '<path d="' + d + '" fill="none" stroke="#0F2A47" stroke-width="' + (w + 4) + '" stroke-linecap="round" opacity=".35"/>' +
      '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"/>';
  }

  /* s09..s14 = tomas de ANTES; d09..d14 = las mismas composiciones con la fabricadora instalada */
  function svgD(inner, despues, x, y, k) { return svg(inner + (despues ? insignia(x, y, k) : '')); }

  /* Afuera 2 fotos abiertas */
  function toma09(d) {
    return svgD(
      L.local_fachada({ x: 300, y: 150, escala: 1.25, puerta: 'cerrada' }) +
      (d ? iceFachada({ x: 300, y: 150, escala: 1.25 }, 58, 86, 0.66) : '') +
      sombra(110, 430, 60, 10, 0.2) + tec(110, 430, 1.5, 'grabando') +
      sombra(700, 430, 60, 10, 0.2) + tec(700, 430, 1.5, 'grabando', true) +
      bad(1, 90, 90, 1.6) + bad(2, 710, 90, 1.6), d, 311, 390);
  }

  /* Afuera 2 fotos cerradas */
  function toma10(d) {
    function pant(k, px) {
      var base = { x: px - 48.5 * k, y: 85 - 5 * k, escala: k };
      return '<rect width="100" height="200" fill="#C9D8E7"/>' + L.local_fachada({ x: base.x, y: base.y, escala: k, puerta: 'cerrada' }) +
        (d ? iceFachada(base, 108, 74, 0.5) : '');
    }
    return svgD(
      L.celular({ x: 215, y: 240, alto: 395, rec: true, contenido: pant(0.85, 50) }) +
      L.celular({ x: 585, y: 240, alto: 395, rec: true, contenido: pant(1.05, 56) }) +
      bad(1, 95, 65, 1.9) + bad(2, 465, 65, 1.9), d, 311, 392);
  }

  /* Afuera 2 videos caminando */
  function toma11(d) {
    var base = { x: 450, y: 120, escala: 1.1 };
    return svgD(
      L.local_fachada({ x: 450, y: 120, escala: 1.1, puerta: 'cerrada' }) +
      (d ? iceFachada(base, 62, 90, 0.68) : '') +
      losa(20, 250, 1.35, [-30, -30], 420, 130) +
      huellas(50, 268, 1.35, 10) +
      sombra(185, 420, 80, 12, 0.2) +
      '<g class="ic-bob">' + tec(185, 420, 1.75, 'caminando') + '</g>' +
      bad(10, 90, 110, 2.0), d, 604, 20);
  }

  /* Adentro 2 fotos abiertas */
  function toma12(d) {
    var a = cuarto(210, 185, 1.0, { hueco: !d });
    var b = cuarto(590, 185, 1.0, { hueco: !d, espejo: true });
    b.base.espejo = true;
    var ta = L.punto(a.base, 195, 185, 0), tb = [590 - (ta[0] - 210), ta[1]];
    return svgD(a.svg + b.svg + (d ? equipoAlFondo(a.base) + equipoAlFondo(b.base) : '') +
      sombra(ta[0] + 8, ta[1] + 20, 40, 8, 0.2) + tec(ta[0] + 8, ta[1] + 20, 1.0, 'grabando') +
      sombra(tb[0] - 8, tb[1] + 20, 40, 8, 0.2) + tec(tb[0] - 8, tb[1] + 20, 1.0, 'grabando', true) +
      bad(1, 70, 90, 1.7) + bad(2, 730, 90, 1.7), d, 311, 14);
  }

  /* s13 Adentro 2 fotos cerradas: llave de agua y contacto */
  function toma13(d) {
    function wall(x, y, w, h) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="22" fill="#E8E2D6"/>' +
        '<path d="M' + x + ' ' + (y + h - 62) + ' H' + (x + w) + ' V' + (y + h - 22) + ' a22 22 0 0 1 -22 22 H' + (x + 22) + ' a22 22 0 0 1 -22 -22 Z" fill="#D2C9B6"/>';
    }
    function glow(cx, cy) {
      var gid = 'icg' + (d ? 'd' : '') + cx;
      return '<defs><radialGradient id="' + gid + '"><stop offset="0" stop-color="#FFE9A0" stop-opacity=".95"/><stop offset="1" stop-color="#FFE9A0" stop-opacity="0"/></radialGradient></defs>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="150" fill="url(#' + gid + ')"/>';
    }
    function enf(x, y, w, h) {
      var q = 24, a = x, b = y, c = x + w, d = y + h;
      return '<path d="M' + a + ' ' + (b + q) + ' V' + b + ' H' + (a + q) + ' M' + (c - q) + ' ' + b + ' H' + c + ' V' + (b + q) +
        ' M' + c + ' ' + (d - q) + ' V' + d + ' H' + (c - q) + ' M' + (a + q) + ' ' + d + ' H' + a + ' V' + (d - q) + '" fill="none" stroke="' + TEAL + '" stroke-width="6" stroke-linecap="round"/>';
    }
    var gota = '<path d="M0 0 q-9 14 0 22 q9 -8 0 -22z" fill="#38BDF8"/>';
    var llave = tarjeta(30, 30, 345, 390) + wall(42, 42, 321, 366) + glow(200, 110) + L.foco({ x: 200, y: 90, escala: 1.7 }) +
      '<rect x="190" y="195" width="34" height="175" rx="10" fill="#9AA7B8"/><rect x="195" y="195" width="8" height="175" fill="#fff" opacity=".45"/>' +
      '<rect x="120" y="262" width="170" height="46" rx="14" fill="#B4C0CF"/><rect x="120" y="262" width="170" height="12" rx="6" fill="#fff" opacity=".5"/>' +
      '<rect x="278" y="270" width="48" height="30" rx="8" fill="#7F8DA2"/>' +
      '<rect x="180" y="205" width="54" height="24" rx="8" fill="#7F8DA2"/><rect x="198" y="170" width="18" height="40" fill="#8A97AA"/>' +
      '<rect x="150" y="150" width="114" height="24" rx="11" fill="#E03E3E"/><rect x="156" y="154" width="100" height="6" rx="3" fill="#fff" opacity=".35"/>' +
      '<g class="ic-f1" transform="translate(326 312)"><g>' + gota + '</g></g>' +
      enf(65, 125, 280, 260) + bad(1, 68, 66, 1.5);
    var contacto = tarjeta(425, 30, 345, 390) + wall(437, 42, 321, 366) + glow(600, 110) + L.foco({ x: 600, y: 90, escala: 1.7 }) +
      '<rect x="525" y="180" width="150" height="190" rx="22" fill="#F7F4EC" stroke="#BDB6A4" stroke-width="5"/>' +
      '<rect x="545" y="200" width="110" height="150" rx="16" fill="#EFEBE0"/>' +
      '<rect x="572" y="224" width="9" height="34" rx="3" fill="#2B2A26"/><rect x="619" y="224" width="9" height="34" rx="3" fill="#2B2A26"/>' +
      '<circle cx="600" cy="300" r="8" fill="#2B2A26"/>' +
      '<polygon points="540,195 640,195 560,260" fill="#fff" opacity=".4"/>' +
      enf(460, 125, 280, 260) + bad(2, 463, 66, 1.5);
    var agua = d ? linea('M302 300 C302 328 318 318 318 336', '#2F6FD1', 14) + equipoIn(316, 318, 0.62) : '';
    var corr = d ? '<rect x="560" y="214" width="80" height="56" rx="14" fill="#2B2A26"/>' +
      linea('M600 268 C600 350 660 392 706 372', '#2B2A26', 10) + equipoIn(716, 318, 0.62) : '';
    return svgD(llave + agua + contacto + corr, d, 311, 390, 1.0);
  }

  /* Adentro 2 videos caminando */
  function toma14(d) {
    var c = cuarto(340, 140, 1.3, { hueco: !d });
    var p0 = L.punto(c.base, 15, 150, 0), t = L.punto(c.base, 185, 150, 0);
    return svgD(c.svg + (d ? equipoAlFondo(c.base) : '') +
      L.huellaPasos({ x: p0[0], y: p0[1], escala: 1.3, n: 10, paso: 16 }) +
      '<g class="ic-bob">' + sombra(t[0], t[1], 45, 9, 0.2) + tec(t[0] + 15, t[1] + 8, 1.25, 'caminando') + '</g>' +
      bad(10, 80, 70, 1.8), d, 604, 20);
  }

  [['09', toma09], ['10', toma10], ['11', toma11], ['12', toma12], ['13', toma13], ['14', toma14]].forEach(function (t) {
    E['s' + t[0]] = t[1](false);
    E['d' + t[0]] = t[1](true);
  });

  /* s15 FASE 2 DESPUES */
  E.s15 = (function () {
    var c = cuarto(400, 200, 1.3, { hueco: false });
    return svg(c.svg + equipoEnCuarto(c.base) + L.check({ x: 680, y: 95, escala: 2.9 }));
  })();

  /* s16 Repite Antes/Despues */
  E.s16 = (function () {
    var a = cuarto(195, 185, 0.95, { hueco: true });
    var b = cuarto(605, 185, 0.95, { hueco: false });
    return svg(
      tarjeta(25, 25, 340, 400) + '<rect x="25" y="25" width="340" height="14" rx="7" fill="#94A3B8"/>' +
      tarjeta(435, 25, 340, 400) + '<rect x="435" y="25" width="340" height="14" rx="7" fill="' + TEAL + '"/>' +
      a.svg + b.svg + equipoEnCuarto(b.base) +
      flecha(366, 225, 434, TEAL, 16)
    );
  })();

  /* s17 Tomas de cerca (3 fotos): panel, salida de hielo, deposito */
  E.s17 = svg(
    L.celular({ x: 150, y: 240, alto: 390, ui: false, contenido: zoomPant(2.7, 27, 66, 115, 50, 78) }) +
    L.celular({ x: 400, y: 240, alto: 390, ui: false, contenido: zoomPant(1.9, 37, 66, 42, 50, 90, { puertaAbierta: true }) }) +
    L.celular({ x: 650, y: 240, alto: 390, ui: false, contenido: zoomPant(1.05, 37, 66, 50, 50, 100, { puertaAbierta: true }) }) +
    bad(1, 70, 50, 1.8) + bad(2, 320, 50, 1.8) + bad(3, 570, 50, 1.8)
  );

  /* s18 Primera cosecha (plano medio a 2 m) */
  E.s18 = svg(
    losa(450, 235, 1.75, [-50, -50], 175, 190) +
    equipo(450, 235, 1.75, { puertaAbierta: true }) +
    sombra(110, 425, 70, 11, 0.2) + tec(110, 425, 1.6, 'grabando') +
    sombra(700, 425, 55, 10, 0.2) + cli(700, 425, 1.5, 'senalando', true) +
    '<path d="M205 434 L330 434" stroke="' + TEAL + '" stroke-width="5" stroke-dasharray="3 9" stroke-linecap="round"/>'
  );

  /* s19 Primera cosecha de cerca 40-50 cm: hielo cayendo animado */
  E.s19 = (function () {
    var cont = '<rect width="100" height="200" fill="#0E1B2E"/>' +
      '<rect x="0" y="0" width="100" height="40" fill="#C9D3E0"/><rect x="0" y="32" width="100" height="8" fill="#9AA7B8"/>' +
      '<g fill="#8CD3EE"><rect x="12" y="40" width="12" height="12" rx="3"/><rect x="36" y="40" width="12" height="12" rx="3"/><rect x="60" y="40" width="12" height="12" rx="3"/><rect x="82" y="40" width="12" height="12" rx="3"/></g>' +
      '<g class="ic-f1">' + cubo(18, 62, 9) + '</g><g class="ic-f2">' + cubo(42, 60, 9) + '</g><g class="ic-f3">' + cubo(66, 62, 9) + '</g><g class="ic-f4">' + cubo(88, 60, 9) + '</g>' +
      cubo(8, 140, 12) + cubo(31, 144, 13) + cubo(57, 146, 13) + cubo(83, 144, 13) + cubo(100, 140, 11) +
      cubo(18, 126, 13) + cubo(44, 130, 13) + cubo(70, 126, 13) + cubo(92, 128, 11) +
      cubo(31, 116, 13) + cubo(57, 119, 13) + cubo(82, 116, 12) + cubo(44, 104, 13) + cubo(68, 106, 12);
    return svg(
      losa(160, 220, 1.45, [-50, -50], 175, 190) + equipo(160, 220, 1.45, { puertaAbierta: true }) +
      '<path d="M175 185 L450 125 L450 325 L170 285 Z" fill="' + TEAL + '" opacity=".14"/>' +
      '<path d="M175 185 L450 125 M170 285 L450 325" stroke="' + TEAL + '" stroke-width="3" stroke-dasharray="6 7" fill="none"/>' +
      L.celular({ x: 590, y: 225, alto: 420, rec: true, contenido: cont })
    );
  })();

  /* s20 Video 360 */
  E.s20 = svg(
    '<ellipse cx="410" cy="285" rx="340" ry="145" fill="#DCE4EE"/>' +
    '<ellipse cx="410" cy="285" rx="340" ry="145" fill="none" stroke="' + TEAL + '" stroke-width="8" stroke-linecap="round" class="ic-giro"/>' +
    '<polygon transform="translate(670 378) rotate(153)" points="26,0 -14,-20 -14,20" fill="' + TEAL + '"/>' +
    equipo(105, 245, 0.95) +
    sombra(430, 345, 60, 12, 0.22) + tec(430, 345, 1.5, 'grabando') +
    '<rect x="560" y="18" width="210" height="90" rx="45" fill="' + NAVY + '"/>' +
    '<text x="665" y="84" text-anchor="middle" fill="#fff" font-family="Segoe UI, Arial, sans-serif" font-size="58" font-weight="800">360°</text>'
  );

  /* s21 FASE 3 Entrevista */
  E.s21 = svg(
    losa(480, 215, 1.7, [-50, -50], 175, 190) + equipo(480, 215, 1.7) +
    sombra(570, 425, 55, 10, 0.2) + cli(570, 425, 1.65, 'parada', true) +
    sombra(130, 425, 70, 11, 0.2) + tec(130, 425, 1.65, 'grabando') +
    huellas(230, 395, 0.95, 4, 22)
  );

  /* s22 Preguntas 1-3 */
  E.s22 = svg(
    losa(380, 200, 1.25, [-50, -50], 175, 190) + equipo(380, 200, 1.25) +
    sombra(150, 428, 70, 11, 0.2) + tec(150, 428, 1.85, 'grabando') +
    sombra(650, 428, 55, 10, 0.2) + cli(650, 428, 1.85, 'hablando', true, true) +
    bad(1, 320, 45, 1.5) + bad(2, 385, 45, 1.5) + bad(3, 450, 45, 1.5)
  );

  /* s23 Preguntas 4-5 */
  E.s23 = svg(
    losa(330, 200, 1.25, [-50, -50], 175, 190) + equipo(330, 200, 1.25) +
    sombra(150, 428, 55, 10, 0.2) + cli(150, 428, 1.85, 'hablando', false, true) +
    sombra(650, 428, 70, 11, 0.2) + tec(650, 428, 1.85, 'grabando', true) +
    bad(4, 350, 45, 1.5) + bad(5, 420, 45, 1.5)
  );

  /* s24 Checklist */
  E.s24 = (function () {
    var p = new L._n.Pz({ x: 270, y: 255, escala: 2.35 });
    p.sombraCaja(0, 0, 9, 100, { pad: 6, blur: 7, op: 0.3 });
    p.box(0, 0, 0, 9, 100, 128, { c: '#B98A55', top: '#D6AC76', right: '#8E6637' });
    var h = '<rect x="7" y="8" width="86" height="106" rx="2" fill="#fff"/><rect x="34" y="2" width="32" height="8" rx="3" fill="#7F8DA2"/>';
    for (var i = 0; i < 4; i++) {
      var yy = 36 + i * 24;
      h += '<rect x="30" y="' + (yy - 4) + '" width="54" height="5" rx="2.5" fill="#B9C5D6"/>';
      h += i < 3 ? '<path d="M12 ' + (yy - 1) + ' l5 6 l10 -12" fill="none" stroke="#1FA34C" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>' : '<rect x="12" y="' + (yy - 8) + '" width="13" height="13" rx="3" fill="none" stroke="#9AA7B8" stroke-width="2.4"/>';
    }
    p.plano('x', 9, '<g transform="translate(0 128) scale(1 -1)">' + h + '</g>');
    return svg(p.render() +
      losa(580, 252, 1.45, [-50, -50], 175, 190) + equipo(580, 252, 1.45) +
      L.check({ x: 470, y: 90, escala: 2.0 }));
  })();

  /* s25 Entrega */
  E.s25 = (function () {
    function th(x, y, c1, c2, video) {
      return '<rect x="' + x + '" y="' + y + '" width="28" height="28" rx="4" fill="' + c1 + '"/>' +
        '<polygon points="' + x + ',' + (y + 28) + ' ' + (x + 11) + ',' + (y + 14) + ' ' + (x + 19) + ',' + (y + 22) + ' ' + (x + 23) + ',' + (y + 17) + ' ' + (x + 28) + ',' + (y + 28) + '" fill="' + c2 + '" opacity=".85"/>' +
        (video ? '<circle cx="' + (x + 14) + '" cy="' + (y + 14) + '" r="8" fill="#000" opacity=".5"/><polygon points="' + (x + 11) + ',' + (y + 10) + ' ' + (x + 19) + ',' + (y + 14) + ' ' + (x + 11) + ',' + (y + 18) + '" fill="#fff"/>' : '');
    }
    var cont = '<rect width="100" height="200" fill="#F4F7FB"/><rect width="100" height="34" fill="#E3EAF3"/><rect x="12" y="46" width="76" height="8" rx="4" fill="#B9C5D6"/>';
    var cs = [['#7FB5F0', '#CFE6FF', 0], ['#8FD8C8', '#DDF7F1', 1], ['#B7C7F0', '#E3EAFF', 0], ['#F2C98A', '#FFF0D5', 1], ['#7FB5F0', '#CFE6FF', 1], ['#8FD8C8', '#DDF7F1', 0], ['#B7C7F0', '#E3EAFF', 0], ['#F2C98A', '#FFF0D5', 0], ['#7FB5F0', '#CFE6FF', 1]];
    cs.forEach(function (c, i) { cont += th(10 + (i % 3) * 30, 66 + Math.floor(i / 3) * 31, c[0], c[1], c[2]); });
    var nube = '<path d="M520 240 C490 240 482 202 512 196 C512 164 556 154 574 176 C594 154 640 166 636 202 C664 202 668 240 640 240 Z" fill="#fff" stroke="#9FB2CC" stroke-width="6" stroke-linejoin="round"/>';
    var carp = '<path d="M520 300 h36 l10 12 h74 a10 10 0 0 1 10 10 v60 a10 10 0 0 1 -10 10 h-120 a10 10 0 0 1 -10 -10 v-72 a10 10 0 0 1 10 -10z" fill="#F2C94C" stroke="#D9A82A" stroke-width="3"/>';
    return svg(
      L.celular({ x: 190, y: 225, alto: 400, ui: false, contenido: cont }) +
      '<g class="ic-sube">' + flecha(318, 225, 440, TEAL, 18) + '</g>' +
      sombra(580, 420, 90, 12, 0.16) + carp + nube +
      L.check({ x: 700, y: 330, escala: 2.4 })
    );
  })();

  ['t1', 't2', 't3', 't4', 't5'].forEach(function (k) { E[k] = V6[k]; });
  return E;
})();
