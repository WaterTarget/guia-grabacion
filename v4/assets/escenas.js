/* Escenas A Granel 24-7 — estilo isométrico 30° (corrida M2: escenas claras)
   Convención: proyección isométrica (eje x → (1, 0.5), eje y → (-1, 0.5), eje z hacia arriba).
   Cada caja: cara superior CLARA + 2 caras laterales (2 tonos) + sombra proyectada.
   Regla M2: un objeto principal grande al centro; técnico ≥40% de la altura cuando aparece;
   tomas de lugar = celular grande en primer plano con el lugar en su pantalla + contador "1"/"2".
   Sin librerías ni URLs externas. Animación CSS suave en bucle. */
window.AG_ESCENAS = (function(){
  "use strict";

  var T_TOP = "#C4D8F2";
  var T_RGT = "#7E9CD4";
  var T_LFT = "#4E6FA0";
  var AZUL = "#003179";
  var AZUL_V = "#003DA5";
  var TEAL = "#14B8A6";
  var TEAL_V = "#2DD4BF";
  var VERDE = "#1FA34C";
  var ROJO = "#E03E3E";
  var FLOOR_C = "#D8E0EA";
  var FLOOR_E = "#C3CEDB";
  var WALL_C = "#E7ECF3";
  var WALL_E = "#DDE5F0";
  var BG = "#EDF2F7";

  function escena(extra){ return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">' + extra + '</svg>'; }
  function piso(y){
    return '<rect width="800" height="450" fill="' + BG + '"/>' +
      '<polygon points="0,' + y + ' 800,' + y + ' 800,' + (y+110) + ' 0,' + (y+110) + '" fill="' + FLOOR_C + '"/>' +
      '<line x1="0" y1="' + y + '" x2="800" y2="' + y + '" stroke="' + FLOOR_E + '" stroke-width="3"/>';
  }
  function pared(v){
    return '<polygon points="0,' + v + ' 800,' + v + ' 600,' + (v-230) + ' 0,' + (v-230) + '" fill="' + WALL_E + '"/>' +
      '<polygon points="0,0 800,0 800,' + v + ' 0,' + v + '" fill="' + WALL_C + '"/>' +
      '<line x1="0" y1="' + v + '" x2="800" y2="' + v + '" stroke="#C9D4E3" stroke-width="3"/>';
  }

  function maquina(ox, oy){
    var wx=160, wy=100, wz=246;
    function F(a, b){ return Math.round(ox + a*wx) + ',' + Math.round(oy + a*wx*0.5 + b*wz); }
    var L = [ (ox-wy)+','+(oy+wy*0.5), ox+','+oy, ox+','+(oy+wz), (ox-wy)+','+(oy+wy*0.5+wz) ];
    var R = [ ox+','+oy, (ox+wx)+','+(oy+wx*0.5), (ox+wx)+','+(oy+wx*0.5+wz), ox+','+(oy+wz) ];
    var T = [ ox+','+oy, (ox+wx)+','+(oy+wx*0.5), (ox+wx-wy)+','+(oy+wx*0.5+wy*0.5), (ox-wy)+','+(oy+wy*0.5) ];
    var s = '';
    s += '<polygon points="'+L.join(' ')+'" fill="'+T_LFT+'"/>';
    s += '<polygon points="'+R.join(' ')+'" fill="'+T_RGT+'"/>';
    s += '<polygon points="'+T.join(' ')+'" fill="'+T_TOP+'"/>';
    s += '<polygon points="'+R.join(' ')+'" fill="none" stroke="'+AZUL+'" stroke-width="3"/>';
    s += '<polygon points="'+[F(0.10,0.06),F(0.90,0.06),F(0.90,0.32),F(0.10,0.32)].join(' ')+'" fill="#0F172A"/>';
    s += '<polygon points="'+[F(0.14,0.09),F(0.86,0.09),F(0.86,0.28),F(0.14,0.28)].join(' ')+'" fill="#1E293B"/>';
    s += '<polygon points="'+[F(0.10,0.40),F(0.90,0.40),F(0.90,0.66),F(0.10,0.66)].join(' ')+'" fill="#BFDBFE" stroke="#5A7AB0" stroke-width="3"/>';
    s += '<polygon points="'+[F(0.14,0.44),F(0.60,0.44),F(0.60,0.62),F(0.14,0.62)].join(' ')+'" fill="#E0EDFF" opacity="0.85"/>';
    s += '<polygon points="'+[F(0.10,0.70),F(0.90,0.70),F(0.90,0.98),F(0.10,0.98)].join(' ')+'" fill="#E8EEF7" stroke="'+AZUL+'" stroke-width="3"/>';
    s += '<polygon points="'+[F(0.30,0.76),F(0.82,0.76),F(0.82,0.88),F(0.30,0.88)].join(' ')+'" fill="#0F172A"/>';
    s += '<circle cx="'+(ox+88)+'" cy="'+(oy+0.84*wz)+'" r="6" fill="'+TEAL+'"/>';
    s += '<ellipse cx="'+(ox+28)+'" cy="'+(oy+wz+38)+'" rx="'+((wx+wy)*0.55)+'" ry="22" fill="#1E293B" opacity="0.14"/>';
    return s;
  }

  function celular(ox, oy, s){
    s = s || 1;
    var wx=64*s, wy=12*s, wz=128*s;
    function F(a, b){ return Math.round(ox + a*wx) + ',' + Math.round(oy + a*wx*0.5 + b*wz); }
    var L = [ (ox-wy)+','+(oy+wy*0.5), ox+','+oy, ox+','+(oy+wz), (ox-wy)+','+(oy+wy*0.5+wz) ];
    var R = [ ox+','+oy, (ox+wx)+','+(oy+wx*0.5), (ox+wx)+','+(oy+wx*0.5+wz), ox+','+(oy+wz) ];
    var T = [ ox+','+oy, (ox+wx)+','+(oy+wx*0.5), (ox+wx-wy)+','+(oy+wx*0.5+wy*0.5), (ox-wy)+','+(oy+wy*0.5) ];
    var t = '';
    t += '<polygon points="'+L.join(' ')+'" fill="#3A4A63"/>';
    t += '<polygon points="'+R.join(' ')+'" fill="#56739E"/>';
    t += '<polygon points="'+T.join(' ')+'" fill="#8FA6C8"/>';
    t += '<polygon points="'+[F(0.10,0.06),F(0.90,0.06),F(0.90,0.92),F(0.10,0.92)].join(' ')+'" fill="#EAF3FF"/>';
    t += '<circle cx="'+(ox+wx*0.5)+'" cy="'+(oy+wx*0.5-4*s)+'" r="'+(5*s)+'" fill="'+TEAL+'"/>';
    t += '<ellipse cx="'+(ox+wx*0.4)+'" cy="'+(oy+wz+10)+'" rx="'+(wx*0.7)+'" ry="'+(10*s)+'" fill="#1E293B" opacity="0.14"/>';
    return t;
  }

  function tecnico(ox, oy, conCel){
    var t = '';
    t += '<ellipse cx="'+(ox+34)+'" cy="'+(oy+150)+'" rx="70" ry="16" fill="#1E293B" opacity="0.14"/>';
    t += '<polygon points="'+(ox+22)+','+(oy+86)+' '+(ox+52)+','+(oy+98)+' '+(ox+52)+','+(oy+146)+' '+(ox+22)+','+(oy+134)+'" fill="#47617F"/>';
    t += '<polygon points="'+(ox+54)+','+(oy+98)+' '+(ox+84)+','+(oy+86)+' '+(ox+84)+','+(oy+118)+' '+(ox+54)+','+(oy+130)+'" fill="#5A7698"/>';
    t += '<polygon points="'+(ox+14)+','+(oy+14)+' '+(ox+80)+','+(oy+0)+' '+(ox+80)+','+(oy+88)+' '+(ox+14)+','+(oy+104)+'" fill="#6E8AA8"/>';
    t += '<polygon points="'+(ox+14)+','+(oy+14)+' '+(ox-10)+','+(oy+26)+' '+(ox-10)+','+(oy+114)+' '+(ox+14)+','+(oy+104)+'" fill="#4E6A8C"/>';
    t += '<polygon points="'+(ox-10)+','+(oy+26)+' '+(ox+80)+','+(oy+0)+' '+(ox+56)+','+(oy-12)+' '+(ox-34)+','+(oy+14)+'" fill="#86A2C4"/>';
    t += '<polygon points="'+(ox+30)+','+(oy-30)+' '+(ox+62)+','+(oy-42)+' '+(ox+62)+','+(oy+2)+' '+(ox+30)+','+(oy+12)+'" fill="#86A2C4"/>';
    t += '<polygon points="'+(ox+30)+','+(oy-30)+' '+(ox+4)+','+(oy-16)+' '+(ox+4)+','+(oy+24)+' '+(ox+30)+','+(oy+12)+'" fill="#6E8AA8"/>';
    t += '<polygon points="'+(ox+4)+','+(oy-16)+' '+(ox+62)+','+(oy-42)+' '+(ox+36)+','+(oy-54)+' '+(ox-22)+','+(oy-28)+'" fill="#A5BBD8"/>';
    t += '<polygon points="'+(ox+14)+','+(oy+20)+' '+(ox-14)+','+(oy+30)+' '+(ox-14)+','+(oy+66)+' '+(ox+14)+','+(oy+56)+'" fill="#4E6A8C"/>';
    t += '<polygon points="'+(ox+80)+','+(oy+0)+' '+(ox+104)+','+(oy+12)+' '+(ox+104)+','+(oy+46)+' '+(ox+80)+','+(oy+34)+'" fill="#6E8AA8"/>';
    if(conCel){
      t += celular(ox+96, oy-8, 0.55);
    }
    return t;
  }

  function celularFoto(ox, oy, s){
    s = s || 1;
    var W = 190*s, H = 330*s;
    var t = '';
    t += '<ellipse cx="'+(ox+W/2)+'" cy="'+(oy+H+12)+'" rx="'+(W*0.72)+'" ry="16" fill="#1E293B" opacity="0.14"/>';
    t += '<polygon points="'+(ox+W)+','+(oy+6)+' '+(ox+W+14*s)+','+(oy+14)+' '+(ox+W+14*s)+','+(oy+H+6)+' '+(ox+W)+','+(oy+H)+'" fill="#3A4A63"/>';
    t += '<polygon points="'+ox+','+(oy)+' '+(ox+W)+','+(oy)+' '+(ox+W+14*s)+','+(oy+8)+' '+(ox+14*s)+','+(oy+8)+'" fill="#8FA6C8"/>';
    t += '<rect x="'+ox+'" y="'+oy+'" width="'+W+'" height="'+H+'" rx="18" fill="#56739E"/>';
    t += '<rect x="'+(ox+11*s)+'" y="'+(oy+11*s)+'" width="'+(W-22*s)+'" height="'+(H-22*s)+'" rx="12" fill="#0F172A"/>';
    t += '<rect x="'+(ox+18*s)+'" y="'+(oy+18*s)+'" width="'+(W-36*s)+'" height="'+(H-36*s)+'" rx="8" fill="#EAF3FF"/>';
    return t;
  }

  function fotoFachada(x, y, w, h, cerrada){
    var t = '';
    t += '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#BFE3F5"/>';
    t += '<rect x="'+x+'" y="'+(y+h*0.72)+'" width="'+w+'" height="'+(h*0.28)+'" fill="#C3CEDB"/>';
    t += '<rect x="'+(x+w*0.10)+'" y="'+(y+h*0.24)+'" width="'+(w*0.80)+'" height="'+(h*0.48)+'" fill="'+WALL_C+'" stroke="#C9D4E3" stroke-width="2"/>';
    t += '<rect x="'+(x+w*0.28)+'" y="'+(y+h*0.14)+'" width="'+(w*0.44)+'" height="'+(h*0.10)+'" fill="#0E7490"/>';
    t += '<rect x="'+(x+w*0.28)+'" y="'+(y+h*0.14)+'" width="'+(w*0.44)+'" height="'+(h*0.045)+'" fill="#14B8A6"/>';
    if(cerrada){
      t += '<rect x="'+(x+w*0.42)+'" y="'+(y+h*0.36)+'" width="'+(w*0.16)+'" height="'+(h*0.36)+'" fill="#B9C4D2" stroke="#8FA6C8" stroke-width="2"/>';
      t += '<circle cx="'+(x+w*0.54)+'" cy="'+(y+h*0.54)+'" r="2.5" fill="#64748B"/>';
    } else {
      t += '<rect x="'+(x+w*0.42)+'" y="'+(y+h*0.36)+'" width="'+(w*0.16)+'" height="'+(h*0.36)+'" fill="#5B7FB0"/>';
      t += '<rect x="'+(x+w*0.42)+'" y="'+(y+h*0.36)+'" width="'+(w*0.06)+'" height="'+(h*0.36)+'" fill="#7E9CD4"/>';
    }
    return t;
  }

  function fotoInterior(x, y, w, h){
    var t = '';
    t += '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+WALL_C+'"/>';
    t += '<rect x="'+x+'" y="'+(y+h*0.72)+'" width="'+w+'" height="'+(h*0.28)+'" fill="'+FLOOR_C+'"/>';
    t += '<circle cx="'+(x+w*0.5)+'" cy="'+(y+h*0.24)+'" r="'+(h*0.09)+'" fill="#FFD166"/>';
    t += '<path d="M'+(x+w*0.5)+' '+(y+h*0.24-h*0.13)+' v-'+(h*0.07)+' M'+(x+w*0.5-h*0.09)+' '+(y+h*0.16)+' l-'+(h*0.05)+' -'+(h*0.05)+' M'+(x+w*0.5+h*0.09)+' '+(y+h*0.16)+' l'+(h*0.05)+' -'+(h*0.05)+'" stroke="#FFD166" stroke-width="3" stroke-linecap="round"/>';
    t += '<rect x="'+(x+w*0.14)+'" y="'+(y+h*0.42)+'" width="'+(w*0.72)+'" height="'+(h*0.24)+'" fill="none" stroke="#C9D4E3" stroke-width="2" stroke-dasharray="6 5"/>';
    return t;
  }

  function badgeFoto(x, y, n, act){
    var fill = act ? TEAL : '#CBD5E1';
    var col = act ? '#FFFFFF' : '#64748B';
    return '<circle cx="'+x+'" cy="'+y+'" r="15" fill="'+fill+'"/>' +
      '<text x="'+x+'" y="'+(y+6)+'" text-anchor="middle" font-family="Arial" font-size="19" font-weight="bold" fill="'+col+'">'+n+'</text>';
  }

  function foco(x, y, w, h){
    return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="6" fill="none" stroke="'+TEAL+'" stroke-width="4" stroke-dasharray="10 7"/>' +
      '<circle cx="'+(x+w/2)+'" cy="'+(y+h/2)+'" r="4" fill="'+TEAL+'"/>';
  }
  function dedo(x, y){
    return '<ellipse cx="'+x+'" cy="'+y+'" rx="17" ry="27" fill="#F0C9A1" transform="rotate(-22 '+x+' '+y+')"/>';
  }

  function maquinaMini(x, y, w, h){
    var t = '';
    t += '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="6" fill="#7E9CD4" stroke="'+AZUL+'" stroke-width="2.5"/>';
    t += '<rect x="'+(x+w*0.14)+'" y="'+(y+h*0.08)+'" width="'+(w*0.72)+'" height="'+(h*0.22)+'" rx="3" fill="#0F172A"/>';
    t += '<rect x="'+(x+w*0.14)+'" y="'+(y+h*0.38)+'" width="'+(w*0.72)+'" height="'+(h*0.24)+'" rx="3" fill="#BFDBFE" stroke="#5A7AB0" stroke-width="2"/>';
    t += '<rect x="'+(x+w*0.14)+'" y="'+(y+h*0.70)+'" width="'+(w*0.72)+'" height="'+(h*0.22)+'" rx="3" fill="#E8EEF7" stroke="'+AZUL+'" stroke-width="2"/>';
    t += '<rect x="'+(x+w*0.30)+'" y="'+(y+h*0.76)+'" width="'+(w*0.40)+'" height="'+(h*0.08)+'" rx="3" fill="#0F172A"/>';
    return t;
  }

  var st = {};

  st.s01 = escena(
    '<style>.ag01-g{animation:ag01g 3.2s ease-in-out infinite}@keyframes ag01g{0%,100%{opacity:.5}50%{opacity:.9}}</style>' +
    piso(360) +
    '<g transform="translate(300 26) scale(1.22)">' + maquina(0,0) + '</g>' +
    '<g class="ag01-g"><circle cx="520" cy="140" r="20" fill="'+TEAL+'"/><circle cx="300" cy="180" r="9" fill="'+TEAL_V+'"/></g>'
  );

  st.s02 = escena(
    '<style>.ag02-p{animation:ag02p 2.4s ease-in-out infinite}@keyframes ag02p{0%,100%{opacity:.3}50%{opacity:1}}</style>' +
    piso(352) +
    '<g transform="translate(96 96) scale(0.62)">' + maquina(0,0) + '</g>' +
    '<g class="ag02-p">' +
    '<polygon points="430,44 740,199 740,352 430,197" fill="#FFFFFF" stroke="'+AZUL+'" stroke-width="3.5"/>' +
    '<circle cx="470" cy="92" r="11" fill="'+TEAL+'"/><circle cx="470" cy="140" r="11" fill="'+TEAL+'"/><circle cx="470" cy="188" r="11" fill="'+TEAL+'"/><circle cx="470" cy="236" r="11" fill="'+TEAL+'"/><circle cx="470" cy="284" r="11" fill="'+TEAL+'"/>' +
    '<line x1="494" y1="98" x2="712" y2="140" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="494" y1="146" x2="694" y2="188" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="494" y1="194" x2="704" y2="236" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="494" y1="242" x2="680" y2="284" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="494" y1="290" x2="660" y2="326" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '</g>'
  );

  st.s03 = escena(
    '<style>.ag03-rub{animation:ag03r 1.5s ease-in-out infinite}@keyframes ag03r{0%,100%{transform:translate(-22px,0)}50%{transform:translate(22px,0)}}.ag03-sp{animation:ag03s 1.5s ease-in-out infinite}@keyframes ag03s{0%,100%{opacity:0}50%{opacity:1}}</style>' +
    piso(384) +
    '<g transform="translate(170 40) scale(1.5)">' + celular(40,40,1.1) + '</g>' +
    '<g class="ag03-rub"><polygon points="420,120 540,160 540,200 420,160" fill="'+TEAL+'" stroke="'+AZUL+'" stroke-width="3"/>' +
    '<line x1="442" y1="140" x2="520" y2="170" stroke="#FFFFFF" stroke-width="4" opacity=".7"/></g>' +
    '<g class="ag03-sp"><polygon points="470,100 486,112 470,120 454,112" fill="'+TEAL_V+'"/></g>' +
    '<g class="ag03-sp" style="animation-delay:-.8s"><polygon points="520,90 532,100 520,106 508,100" fill="'+TEAL_V+'"/></g>'
  );

  st.s04 = escena(
    '<style>.ag04-x{animation:ag04x 1s ease-in-out infinite}@keyframes ag04x{0%,100%{opacity:1}50%{opacity:.15}}.ag04-sh{animation:ag04sh .5s ease-in-out infinite}@keyframes ag04sh{0%,100%{transform:translate(0) rotate(0deg)}25%{transform:translate(-3px) rotate(-1deg)}75%{transform:translate(3px) rotate(1deg)}}</style>' +
    piso(384) +
    '<g class="ag04-sh"><g transform="translate(150 60) scale(1.5)">' + celular(40,40,1.0) + '</g></g>' +
    '<circle cx="270" cy="130" r="26" fill="none" stroke="'+VERDE+'" stroke-width="5"/>' +
    '<path d="M254 130 l11 11 l24 -26" stroke="'+VERDE+'" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<g class="ag04-x" transform="translate(430 70)"><g transform="scale(1.5)">' + celular(40,40,0.95) + '</g></g>' +
    '<g class="ag04-x"><line x1="560" y1="150" x2="610" y2="200" stroke="'+ROJO+'" stroke-width="10" stroke-linecap="round"/><line x1="610" y1="150" x2="560" y2="200" stroke="'+ROJO+'" stroke-width="10" stroke-linecap="round"/></g>'
  );

  st.s05 = escena(
    '<style>.ag05-f{animation:ag05f 2s ease-in-out infinite}@keyframes ag05f{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}.ag05-tap{animation:ag05t 2.4s ease-in-out infinite}@keyframes ag05t{0%,100%{transform:translate(0,0)}50%{transform:translate(-16px,-20px)}}.ag05-r{animation:ag05r 2s ease-in-out infinite}@keyframes ag05r{0%,100%{opacity:.25}50%{opacity:.7}}</style>' +
    piso(398) +
    '<g transform="translate(150 30)">' + celularFoto(0,0,1.0) + '</g>' +
    '<g transform="translate(150 30)">' + maquinaMini(38, 70, 114, 150) + '</g>' +
    '<g class="ag05-f">' + foco(188, 120, 70, 60) + '</g>' +
    '<g class="ag05-tap">' + dedo(250, 150) + '</g>' +
    '<g><rect x="440" y="60" width="300" height="140" rx="14" fill="#FFFFFF" stroke="'+FLOOR_E+'" stroke-width="3"/>' +
    '<circle class="ag05-r" cx="500" cy="108" r="16" fill="#FFD166"/>' +
    '<path d="M500 84 v-12 M480 96 l-9 -9 M520 96 l9 -9" stroke="#FFD166" stroke-width="3.5" stroke-linecap="round"/>' +
    '<g transform="translate(560 78)">' + maquinaMini(0,0,60,60) + '</g>' +
    '<circle cx="620" cy="180" r="18" fill="'+VERDE+'"/>' +
    '<path d="M612 180 l6 7 l13 -15" stroke="#FFFFFF" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' +
    '<g><rect x="440" y="250" width="300" height="140" rx="14" fill="#FFFFFF" stroke="'+FLOOR_E+'" stroke-width="3"/>' +
    '<circle class="ag05-r" cx="680" cy="300" r="16" fill="#FFD166"/>' +
    '<path d="M680 276 v-12 M660 288 l-9 -9 M700 288 l9 -9" stroke="#FFD166" stroke-width="3.5" stroke-linecap="round"/>' +
    '<rect x="600" y="290" width="56" height="38" fill="#FFF3D6" stroke="#9A3412" stroke-width="2"/>' +
    '<g transform="translate(470 300)">' + maquinaMini(0,0,60,60) + '</g>' +
    '<line x1="620" y1="360" x2="646" y2="380" stroke="'+ROJO+'" stroke-width="7" stroke-linecap="round"/>' +
    '<line x1="646" y1="360" x2="620" y2="380" stroke="'+ROJO+'" stroke-width="7" stroke-linecap="round"/></g>'
  );

  st.s06 = escena(
    '<style>.ag06-b{animation:ag06b 2s ease-in-out infinite}@keyframes ag06b{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}</style>' +
    piso(392) +
    '<g class="ag06-b"><g transform="translate(320 176) scale(1.5)">' + tecnico(0,0,true) + '</g></g>' +
    '<g class="ag06-b"><path d="M240 210 a40 40 0 0 0 -4 60" stroke="'+VERDE+'" stroke-width="7" fill="none" stroke-linecap="round"/>' +
    '<path d="M510 200 a40 40 0 0 1 6 62" stroke="'+VERDE+'" stroke-width="7" fill="none" stroke-linecap="round"/></g>'
  );

  st.s07 = escena(
    '<style>.ag07-x{animation:ag07x 1s ease-in-out infinite}@keyframes ag07x{0%,100%{opacity:1}50%{opacity:.15}}</style>' +
    piso(340) + pared(250) +
    '<polygon points="60,150 340,290 340,380 60,240" fill="#FFFFFF" stroke="'+VERDE+'" stroke-width="4"/>' +
    '<g transform="translate(120 210) scale(0.5)">' + maquina(0,0) + '</g>' +
    '<path d="M90 190 l14 14 l30 -34" stroke="'+VERDE+'" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<polygon points="440,150 720,290 720,380 440,240" fill="#FFFFFF" stroke="'+ROJO+'" stroke-width="4"/>' +
    '<g class="ag07-x">' +
    '<polygon points="480,210 560,250 560,282 480,242" fill="#C9D4E3"/>' +
    '<polygon points="600,180 626,166 656,300 628,310" fill="#C9D4E3" opacity=".85"/>' +
    '<circle cx="520" cy="330" r="24" fill="#C9D4E3"/>' +
    '<polygon points="620,340 680,362 680,384 620,362" fill="#C9D4E3" opacity=".7"/>' +
    '<line x1="560" y1="250" x2="614" y2="276" stroke="'+ROJO+'" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="614" y1="250" x2="560" y2="276" stroke="'+ROJO+'" stroke-width="8" stroke-linecap="round"/>' +
    '</g>'
  );

  st.s08 = escena(
    '<style>.ag08-p{animation:ag08p 2.2s ease-in-out infinite}@keyframes ag08p{0%,100%{opacity:.9}50%{opacity:.25}}</style>' +
    piso(300) + pared(224) +
    '<g transform="translate(96 90) scale(1.25)">' + tecnico(0,0,true) + '</g>' +
    '<g class="ag08-p"><g transform="translate(420 96) scale(0.9)">' +
    '<polygon points="0,0 200,100 200,260 0,160" fill="none" stroke="'+TEAL+'" stroke-width="4" stroke-dasharray="14 12"/>' +
    '<polygon points="0,0 200,100 160,130 -40,30" fill="none" stroke="'+TEAL+'" stroke-width="3" stroke-dasharray="14 12"/>' +
    '</g></g>'
  );

  st.s09 = escena(
    '<style>.ag09-a{animation:ag09a 2.4s ease-in-out infinite}@keyframes ag09a{0%,100%{opacity:1}50%{opacity:.2}}.ag09-b{animation:ag09b 2.4s ease-in-out infinite}@keyframes ag09b{0%,100%{opacity:.2}50%{opacity:1}}</style>' +
    piso(390) +
    '<g transform="translate(120 26) scale(0.92)">' + celularFoto(0,0,1) + '</g>' +
    '<g transform="translate(120 26)">' + fotoFachada(20, 32, 150, 276, false) + '</g>' +
    '<g class="ag09-a">' + badgeFoto(300, 300, 1, true) + '</g>' +
    '<g class="ag09-b">' + badgeFoto(340, 300, 2, false) + '</g>'
  );

  st.s10 = escena(
    '<style>.ag10-a{animation:ag10a 2.4s ease-in-out infinite}@keyframes ag10a{0%,100%{opacity:1}50%{opacity:.2}}.ag10-b{animation:ag10b 2.4s ease-in-out infinite}@keyframes ag10b{0%,100%{opacity:.2}50%{opacity:1}}</style>' +
    piso(390) +
    '<g transform="translate(120 26) scale(0.92)">' + celularFoto(0,0,1) + '</g>' +
    '<g transform="translate(120 26)">' + fotoFachada(20, 32, 150, 276, true) + '</g>' +
    '<g class="ag10-a">' + badgeFoto(300, 300, 1, true) + '</g>' +
    '<g class="ag10-b">' + badgeFoto(340, 300, 2, false) + '</g>'
  );

  st.s11 = escena(
    '<style>.ag11-w{animation:ag11w 7s ease-in-out infinite}@keyframes ag11w{0%,12%{transform:translateX(0)}55%,67%{transform:translateX(300px)}100%{transform:translateX(0)}}.ag11-la{animation:ag11l .7s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}@keyframes ag11l{0%{transform:rotate(12deg)}100%{transform:rotate(-12deg)}}.ag11-n{animation:ag11n 7s steps(1) infinite}@keyframes ag11n{0%,49%{opacity:1}50%,100%{opacity:.2}}</style>' +
    piso(330) + pared(240) +
    '<line x1="40" y1="376" x2="760" y2="376" stroke="'+TEAL+'" stroke-width="5" stroke-dasharray="16 14"/>' +
    '<g class="ag11-w"><g transform="translate(62 30) scale(1.45)">' + tecnico(0,0,true) + '</g></g>' +
    '<g class="ag11-n"><rect x="570" y="388" width="52" height="36" rx="8" fill="#FFFFFF" stroke="'+AZUL+'" stroke-width="2.5"/>' +
    '<text x="596" y="413" text-anchor="middle" font-family="Arial" font-size="22" font-weight="bold" fill="#1E293B">10</text></g>'
  );

  st.s12 = escena(
    '<style>.ag12-a{animation:ag12a 2.4s ease-in-out infinite}@keyframes ag12a{0%,100%{opacity:1}50%{opacity:.2}}.ag12-b{animation:ag12b 2.4s ease-in-out infinite}@keyframes ag12b{0%,100%{opacity:.2}50%{opacity:1}}</style>' +
    piso(390) +
    '<g transform="translate(120 26) scale(0.92)">' + celularFoto(0,0,1) + '</g>' +
    '<g transform="translate(120 26)">' + fotoInterior(20, 32, 150, 276) + '</g>' +
    '<g class="ag12-a">' + badgeFoto(300, 300, 1, true) + '</g>' +
    '<g class="ag12-b">' + badgeFoto(340, 300, 2, false) + '</g>'
  );

  st.s13 = escena(
    '<style>.ag13-d{animation:ag13d 1.5s ease-in infinite}@keyframes ag13d{0%{transform:translateY(0);opacity:0}25%{opacity:1}100%{transform:translateY(46px);opacity:0}}</style>' +
    piso(384) + pared(240) +
    '<g><rect x="322" y="20" width="166" height="36" rx="18" fill="'+TEAL+'"/><text x="405" y="45" text-anchor="middle" font-family="Arial" font-size="17" font-weight="bold" fill="#FFFFFF">AGUA + LUZ</text></g>' +
    '<polygon points="78,88 392,88 392,350 78,350" fill="#FFFFFF" stroke="'+AZUL+'" stroke-width="4"/>' +
    '<polygon points="110,210 320,210 304,330 126,330" fill="'+T_LFT+'"/>' +
    '<polygon points="110,160 360,160 320,210 110,210" fill="'+T_RGT+'"/>' +
    '<polygon points="110,160 160,120 410,120 360,160" fill="'+T_TOP+'"/>' +
    '<circle cx="235" cy="196" r="22" fill="'+TEAL+'"/>' +
    '<ellipse class="ag13-d" cx="235" cy="236" rx="6" ry="9" fill="'+AZUL+'"/>' +
    '<polygon points="418,88 732,88 732,350 418,350" fill="#FFFFFF" stroke="#9A3412" stroke-width="4"/>' +
    '<polygon points="470,160 720,160 680,210 470,210" fill="#E0A26B"/>' +
    '<polygon points="470,160 510,120 760,120 720,160" fill="#F2C79B"/>' +
    '<path d="M470 200 l-16 30 16 30 M720 210 l-8 30 8 30" stroke="#9A3412" stroke-width="5" fill="none"/>' +
    '<circle cx="620" cy="280" r="12" fill="#FFD166"/><path d="M620 268 l0 -14 M620 268 l0 -14" stroke="#FFD166" stroke-width="3"/>'
  );

  st.s14 = escena(
    '<style>.ag14-w{animation:ag14w 8s ease-in-out infinite}@keyframes ag14w{0%,12%{transform:translateX(0)}55%,67%{transform:translateX(300px)}100%{transform:translateX(0)}}.ag14-la{animation:ag14l .8s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}@keyframes ag14l{from{transform:rotate(12deg)}to{transform:rotate(-12deg)}}</style>' +
    piso(310) + pared(220) +
    '<g transform="translate(560 160) scale(0.5)">' + maquina(0,0) + '</g>' +
    '<line x1="40" y1="376" x2="760" y2="376" stroke="'+TEAL+'" stroke-width="5" stroke-dasharray="16 14"/>' +
    '<g class="ag14-w"><g transform="translate(62 30) scale(1.45)">' + tecnico(0,0,true) + '</g></g>'
  );

  st.s15 = escena(
    '<style>.ag15-g{animation:ag15g 1.6s ease-in-out infinite}@keyframes ag15g{0%,100%{opacity:.25}50%{opacity:.7}}.ag15-b{animation:ag15b 1.6s ease-in-out infinite alternate}@keyframes ag15b{from{transform:translateY(0)}to{transform:translateY(-4px)}}</style>' +
    piso(392) +
    '<g class="ag15-b"><g transform="translate(300 60) scale(1.15)">' + maquina(0,0) + '</g></g>' +
    '<g class="ag15-g"><circle cx="500" cy="170" r="18" fill="'+VERDE+'"/></g>' +
    '<circle cx="500" cy="170" r="18" fill="none" stroke="'+VERDE+'" stroke-width="3" opacity=".5"/>'
  );

  st.s16 = escena(
    '<style>.ag16-g{animation:ag16g 2.4s ease-in-out infinite alternate}@keyframes ag16g{from{opacity:.15}to{opacity:.5}}</style>' +
    piso(340) +
    '<g class="ag16-g"><g transform="translate(60 120) scale(0.72)">' +
    '<polygon points="0,0 200,100 200,260 0,160" fill="none" stroke="'+AZUL+'" stroke-width="4" stroke-dasharray="9 7"/>' +
    '<polygon points="0,0 200,100 160,130 -40,30" fill="none" stroke="'+AZUL+'" stroke-width="3" stroke-dasharray="9 7"/>' +
    '</g></g>' +
    '<g transform="translate(420 96) scale(0.82)">' + maquina(0,0) + '</g>'
  );

  st.s17 = escena(
    '<style>.ag17-p{animation:ag17p 2s ease-in-out infinite}@keyframes ag17p{0%,100%{opacity:.4}50%{opacity:1}}.ag17-b{animation:ag17b 1s steps(2,start) infinite}@keyframes ag17b{0%{opacity:1}50%{opacity:.3}}</style>' +
    piso(416) +
    '<g transform="translate(20 24)"><polygon points="0,0 244,122 244,420 0,298" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>' +
    '<polygon points="20,26 200,116 200,180 20,90" fill="#0F172A"/>' +
    '<polygon points="26,38 190,120 190,168 26,86" fill="#1E293B"/>' +
    '<circle cx="110" cy="104" r="16" fill="#38BDF8"/>' +
    '<rect x="60" y="120" width="90" height="8" rx="4" fill="#334155"/>' +
    '<rect x="60" y="136" width="66" height="8" rx="4" fill="#334155"/>' +
    '<rect class="ag17-p" x="40" y="210" width="120" height="22" rx="11" fill="'+TEAL+'" opacity=".85"/></g>' +
    '<g transform="translate(290 24)"><polygon points="0,0 200,100 200,418 0,318" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>' +
    '<ellipse cx="60" cy="140" rx="26" ry="14" fill="'+AZUL+'" transform="skewY(-26.565)"/>' +
    '<ellipse cx="120" cy="150" rx="26" ry="14" fill="'+AZUL+'" transform="skewY(-26.565)"/>' +
    '<ellipse cx="60" cy="200" rx="26" ry="14" fill="'+AZUL+'" transform="skewY(-26.565)"/>' +
    '<ellipse cx="120" cy="210" rx="26" ry="14" fill="'+AZUL+'" transform="skewY(-26.565)"/>' +
    '<polygon points="30,240 180,315 180,350 30,275" fill="#E8EEF7" stroke="'+AZUL+'" stroke-width="3"/>' +
    '<rect x="52" y="280" width="60" height="12" rx="4" fill="#0F172A"/>' +
    '<circle class="ag17-b" cx="150" cy="302" r="7" fill="'+TEAL+'"/></g>' +
    '<g transform="translate(560 24)"><polygon points="0,0 200,100 200,418 0,318" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>' +
    '<ellipse cx="60" cy="120" rx="24" ry="13" fill="'+AZUL_V+'" transform="skewY(-26.565)"/>' +
    '<ellipse cx="112" cy="130" rx="24" ry="13" fill="'+AZUL_V+'" transform="skewY(-26.565)"/>' +
    '<polygon points="40,180 160,240 160,280 40,220" fill="#0F172A"/>' +
    '<line x1="70" y1="212" x2="104" y2="226" stroke="'+TEAL+'" stroke-width="4" stroke-linecap="round"/>' +
    '<line x1="70" y1="226" x2="104" y2="240" stroke="'+TEAL+'" stroke-width="4" stroke-linecap="round"/>' +
    '<line x1="70" y1="240" x2="104" y2="254" stroke="'+TEAL+'" stroke-width="4" stroke-linecap="round"/></g>'
  );

  st.s18 = escena(
    '<style>.ag18-p{animation:ag18p .9s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:0% 50%}@keyframes ag18p{from{transform:rotate(0deg)}to{transform:rotate(-8deg)}}.ag18-drop{animation:ag18d 1.2s linear infinite}@keyframes ag18d{0%{transform:translate(0,0);opacity:0}20%{opacity:1}100%{transform:translate(0,52px);opacity:0}}</style>' +
    piso(392) +
    '<g transform="translate(280 84) scale(1.1)">' + maquina(0,0) + '</g>' +
    '<g class="ag18-p"><polygon points="120,250 260,320 250,370 110,300" fill="'+TEAL+'" stroke="'+AZUL+'" stroke-width="3"/></g>' +
    '<g class="ag18-drop"><ellipse cx="480" cy="320" rx="10" ry="14" fill="#F2C79B"/></g>'
  );

  st.s19 = escena(
    '<style>.ag19-drop{animation:ag19d 1.1s linear infinite}@keyframes ag19d{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(130px);opacity:0}}.ag19-d2{animation:ag19d 1.1s linear .5s infinite}</style>' +
    piso(392) +
    '<polygon points="120,120 680,120 680,350 120,350" fill="#FFFFFF" stroke="'+AZUL+'" stroke-width="4"/>' +
    '<polygon points="180,150 560,150 520,190 180,190" fill="'+T_RGT+'"/>' +
    '<polygon points="180,150 220,120 560,120 560,150" fill="'+T_TOP+'"/>' +
    '<rect class="ag19-drop" x="380" y="200" width="14" height="60" rx="7" fill="#38BDF8"/>' +
    '<rect class="ag19-d2" x="410" y="200" width="10" height="46" rx="5" fill="#38BDF8"/>' +
    '<polygon points="340,310 460,310 430,360 370,360" fill="#F2C79B"/>'
  );

  st.s20 = escena(
    '<style>.ag20-r{transform-box:fill-box;transform-origin:center;animation:ag20s 8s linear infinite}@keyframes ag20s{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}.ag20-t{animation:ag20t 8s linear infinite}@keyframes ag20t{from{stroke-dashoffset:339}to{stroke-dashoffset:0}}</style>' +
    piso(360) +
    '<circle cx="400" cy="260" r="120" fill="none" stroke="'+TEAL+'" stroke-width="3" stroke-dasharray="10 10" opacity=".6"/>' +
    '<g transform="translate(400 150)"><g class="ag20-r"><polygon points="0,-16 26,-4 22,10 -2,8" fill="'+TEAL+'" transform="rotate(40)"/></g></g>' +
    '<circle cx="400" cy="260" r="100" fill="none" stroke="'+AZUL+'" stroke-width="26" stroke-dasharray="2 6" opacity=".25"/>' +
    '<circle class="ag20-t" cx="400" cy="260" r="100" fill="none" stroke="'+TEAL+'" stroke-width="26" stroke-dasharray="628" stroke-dashoffset="339" transform="rotate(-90 400 260)"/>' +
    '<text x="400" y="266" text-anchor="middle" font-family="Arial" font-size="34" font-weight="bold" fill="'+AZUL+'">360°</text>'
  );

  st.s21 = escena(
    '<style>.ag21-x{animation:ag21x 2s ease-in-out infinite}@keyframes ag21x{0%,100%{transform:translateX(0)}50%{transform:translateX(-6px)}}</style>' +
    piso(392) +
    '<g transform="translate(120 60) scale(1.5)">' + tecnico(0,0,true) + '</g>' +
    '<g class="ag21-x" transform="translate(430 60) scale(1.5)">' + tecnico(0,0,false) + '</g>' +
    '<line x1="330" y1="300" x2="430" y2="300" stroke="'+TEAL+'" stroke-width="5" stroke-dasharray="7 7"/>' +
    '<line x1="330" y1="288" x2="330" y2="312" stroke="'+TEAL+'" stroke-width="5" stroke-linecap="round"/>' +
    '<line x1="430" y1="288" x2="430" y2="312" stroke="'+TEAL+'" stroke-width="5" stroke-linecap="round"/>' +
    '<text x="380" y="282" text-anchor="middle" font-family="Arial" font-size="18" font-weight="bold" fill="'+AZUL+'">1.5 pasos</text>'
  );

  st.s22 = escena(
    '<style>.ag22-a{animation:ag22a 1.2s ease-in-out infinite}@keyframes ag22a{0%,100%{opacity:.25}50%{opacity:1}}</style>' +
    piso(392) + pared(230) +
    '<g transform="translate(60 130) scale(1.15)">' + tecnico(0,0,false) + '</g>' +
    '<g class="ag22-a"><polygon points="230,90 720,90 690,200 260,200 240,222 236,200 250,200" fill="#FFFFFF" stroke="'+AZUL+'" stroke-width="3"/>' +
    '<line x1="280" y1="124" x2="660" y2="124" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="280" y1="154" x2="600" y2="154" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/></g>' +
    '<g class="ag22-a" style="animation-delay:.5s"><polygon points="230,230 740,230 710,350 260,350 240,372 236,350 250,350" fill="#FFFFFF" stroke="'+AZUL+'" stroke-width="3"/>' +
    '<line x1="280" y1="266" x2="680" y2="266" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="280" y1="296" x2="640" y2="296" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/></g>'
  );

  st.s23 = escena(
    '<style>.ag23-a{animation:ag23a 1.1s ease-in-out infinite}@keyframes ag23a{0%,100%{opacity:.25}50%{opacity:1}}</style>' +
    piso(392) + pared(230) +
    '<g transform="translate(600 130) scale(1.15)">' + tecnico(0,0,false) + '</g>' +
    '<g class="ag23-a"><polygon points="80,90 560,90 530,190 110,190 90,212 86,190 100,190" fill="#FFFFFF" stroke="'+AZUL+'" stroke-width="3"/>' +
    '<line x1="130" y1="122" x2="500" y2="122" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="130" y1="150" x2="440" y2="150" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/></g>'
  );

  st.s24 = escena(
    '<style>.ag24-pop{animation:ag24p 2.6s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes ag24p{0%,40%{opacity:0;transform:scale(.3)}55%,85%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.3)}}</style>' +
    piso(392) + pared(240) +
    '<polygon points="150,50 650,50 650,360 150,360" fill="#FFFFFF" stroke="'+AZUL+'" stroke-width="4"/>' +
    '<polygon points="180,96 620,96 620,120 180,120" fill="'+TEAL+'"/>' +
    '<line x1="200" y1="150" x2="590" y2="150" stroke="#CBD5E1" stroke-width="9" stroke-linecap="round"/>' +
    '<line x1="200" y1="192" x2="590" y2="192" stroke="#CBD5E1" stroke-width="9" stroke-linecap="round"/>' +
    '<line x1="200" y1="234" x2="590" y2="234" stroke="#CBD5E1" stroke-width="9" stroke-linecap="round"/>' +
    '<line x1="200" y1="276" x2="590" y2="276" stroke="#CBD5E1" stroke-width="9" stroke-linecap="round"/>' +
    '<line x1="200" y1="318" x2="590" y2="318" stroke="#CBD5E1" stroke-width="9" stroke-linecap="round"/>' +
    '<g class="ag24-pop"><circle cx="210" cy="80" r="16" fill="'+VERDE+'"/><path d="M203 80 l5 6 l10 -13" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>'
  );

  st.s25 = escena(
    '<style>.ag25-s{animation:ag25s 2s ease-in-out infinite}@keyframes ag25s{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}.ag25-f{animation:ag25f 1.3s ease-in-out infinite}@keyframes ag25f{0%{transform:translateX(0);opacity:.3}50%{opacity:1}100%{transform:translateX(34px);opacity:.3}}</style>' +
    piso(392) + pared(240) +
    '<g class="ag25-s"><g transform="translate(150 66) scale(1.05)">' + celularFoto(0,0,0.72) + '</g></g>' +
    '<polygon points="440,120 660,120 660,330 440,330" fill="#FFFFFF" stroke="'+AZUL+'" stroke-width="4"/>' +
    '<polygon points="572,120 660,120 660,182" fill="#BFDBFE" stroke="'+AZUL+'" stroke-width="3"/>' +
    '<line x1="470" y1="200" x2="628" y2="200" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="470" y1="234" x2="628" y2="234" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="470" y1="268" x2="592" y2="268" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '<circle cx="620" cy="300" r="20" fill="'+VERDE+'"/>' +
    '<path d="M611 300 l7 8 l14 -16" stroke="#FFFFFF" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<g class="ag25-f"><line x1="330" y1="220" x2="420" y2="220" stroke="'+TEAL+'" stroke-width="6" stroke-dasharray="12 10"/></g>' +
    '<polygon points="434,220 412,209 412,231" fill="'+TEAL+'"/>'
  );

  return st;
})();

/* Escenas Water Target — estilo isométrico 30° (corrida v4)
   Convención: proyección isométrica (eje x → (1, 0.5), eje y → (-1, 0.5), eje z hacia arriba).
   Cada caja: cara superior CLARA + 2 caras laterales (tono medio / más oscuro) + sombra proyectada.
   Sistema purificador: tanque blanco grande + 3 filtros azules + gabinete de ósmosis
   (manómetros de carátula + rotámetros) + tablero + tubería PVC.
   Ayudantes que devuelven SVG reutilizable; las escenas los reutilizan via <g transform>. */
window.WT_ESCENAS = (function(){
  "use strict";

  var T_TOP = "#C4D8F2";   // cara superior clara (equipo)
  var T_RGT = "#7E9CD4";   // cara lateral 1
  var T_LFT = "#4E6FA0";   // cara lateral 2 (más oscura)
  var AZUL = "#003179";    // azul de línea
  var AZUL_V = "#003DA5";
  var TEAL = "#14B8A6";
  var TEAL_V = "#2DD4BF";
  var VERDE = "#1FA34C";
  var ROJO = "#E03E3E";
  var FLOOR_C = "#D8E0EA";
  var FLOOR_E = "#C3CEDB";
  var WALL_C = "#E7ECF3";
  var WALL_E = "#DDE5F0";
  var BG = "#EDF2F7";
  var TINTA = "#1E293B";

  /* ---------- utilidades ---------- */
  function poly(pts){
    var s = '';
    for(var i=0;i<pts.length;i++){ s += pts[i][0] + ',' + pts[i][1]; if(i<pts.length-1){ s += ' '; } }
    return s;
  }
  function escena(extra){ return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">' + extra + '</svg>'; }
  function piso(y){
    return '<rect width="800" height="450" fill="' + BG + '"/>' +
      '<polygon points="0,' + y + ' 800,' + y + ' 800,' + (y+110) + ' 0,' + (y+110) + '" fill="' + FLOOR_C + '"/>' +
      '<line x1="0" y1="' + y + '" x2="800" y2="' + y + '" stroke="' + FLOOR_E + '" stroke-width="3"/>';
  }
  function pared(v){
    return '<polygon points="0,' + v + ' 800,' + v + ' 600,' + (v-230) + ' 0,' + (v-230) + '" fill="' + WALL_E + '"/>' +
      '<polygon points="0,0 800,0 800,' + v + ' 0,' + v + '" fill="' + WALL_C + '"/>' +
      '<line x1="0" y1="' + v + '" x2="800" y2="' + v + '" stroke="#C9D4E3" stroke-width="3"/>';
  }
  function sombra(cx,cy,rx,ry,op){
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + TINTA + '" opacity="' + (op||0.13) + '"/>';
  }

  /* ---------- caja isométrica genérica ---------- */
  function caja(ox,oy,wx,wy,wz,c){
    c = c || {};
    var px=[ox+wx, oy+wx*0.5], py=[ox-wy, oy+wy*0.5], pz=[ox, oy+wz],
        pxz=[ox+wx, oy+wx*0.5+wz], pyz=[ox-wy, oy+wy*0.5+wz], pxy=[ox+wx-wy, oy+wx*0.5+wy*0.5];
    var s = '';
    s += '<polygon points="' + poly([py,[ox,oy],pz,pyz]) + '" fill="' + (c.l||T_LFT) + '"/>';
    s += '<polygon points="' + poly([[ox,oy],px,pxz,pz]) + '" fill="' + (c.r||T_RGT) + '"/>';
    s += '<polygon points="' + poly([[ox,oy],px,pxy,py]) + '" fill="' + (c.t||T_TOP) + '"/>';
    if(c.st){ s += '<polygon points="' + poly([[ox,oy],px,pxz,pz]) + '" fill="none" stroke="' + c.st + '" stroke-width="' + (c.sw||2.5) + '"/>'; }
    return s;
  }

  /* ---------- cilindro isométrico (tanques) ---------- */
  function cyl(cx,ty,r,h,c){
    c = c || {};
    var ry = r*0.5;
    var s = '';
    s += sombra(cx, ty+h+ry+2, r*1.15, ry*0.5, 0.14);
    s += '<path d="M' + (cx-r) + ',' + ty + ' A' + r + ',' + ry + ' 0 0 1 ' + (cx+r) + ',' + ty +
         ' L' + (cx+r) + ',' + (ty+h) + ' A' + r + ',' + ry + ' 0 0 0 ' + (cx-r) + ',' + (ty+h) + ' Z" fill="' + (c.m||'#E9EEF4') + '"/>';
    s += '<path d="M' + (cx-r) + ',' + ty + ' A' + r + ',' + ry + ' 0 0 1 ' + cx + ',' + (ty+ry) +
         ' L' + cx + ',' + (ty+h+ry) + ' A' + r + ',' + ry + ' 0 0 0 ' + (cx-r) + ',' + (ty+h) + ' Z" fill="' + (c.l||'#C7D2DF') + '"/>';
    if(c.ribs){
      s += '<path d="M' + (cx-r*0.99) + ',' + (ty+h*0.35) + ' A' + r + ',' + ry + ' 0 0 1 ' + (cx+r*0.99) + ',' + (ty+h*0.35) + '" fill="none" stroke="' + (c.rib||'#AEBDCB') + '" stroke-width="2.5" opacity=".6"/>';
      s += '<path d="M' + (cx-r*0.99) + ',' + (ty+h*0.68) + ' A' + r + ',' + ry + ' 0 0 1 ' + (cx+r*0.99) + ',' + (ty+h*0.68) + '" fill="none" stroke="' + (c.rib||'#AEBDCB') + '" stroke-width="2.5" opacity=".45"/>';
    }
    s += '<ellipse cx="' + cx + '" cy="' + ty + '" rx="' + r + '" ry="' + ry + '" fill="' + (c.t||'#FFFFFF') + '" stroke="' + (c.st||'none') + '" stroke-width="2"/>';
    return s;
  }

  /* ---------- manómetro de carátula (aguja animada) ---------- */
  function mano(x,y,r,cls){
    var s = '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#FFFFFF" stroke="#55677F" stroke-width="2"/>';
    s += '<path d="M' + (x-r*0.72) + ',' + y + ' L' + (x-r*0.45) + ',' + (y-r*0.42) +
         ' M' + (x+r*0.45) + ',' + (y-r*0.42) + ' L' + (x+r*0.72) + ',' + y +
         ' M' + x + ',' + (y+r*0.6) + ' L' + x + ',' + (y+r*0.85) + '" stroke="#94A3B8" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
    /* aguja + brazo invisible espejo: el bbox queda centrado en el eje → rotación con pivote correcto */
    s += '<g class="' + cls + '">' +
      '<line x1="' + x + '" y1="' + y + '" x2="' + (x+r*0.55) + '" y2="' + (y-r*0.5) + '" stroke="' + ROJO + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '<line x1="' + x + '" y1="' + y + '" x2="' + (x-r*0.55) + '" y2="' + (y+r*0.5) + '" stroke="none"/>' +
      '</g>';
    s += '<circle cx="' + x + '" cy="' + y + '" r="1.8" fill="#334155"/>';
    return s;
  }

  /* ---------- rotámetro (flotador que sube y baja) ---------- */
  function rota(x,y){
    return '<rect x="' + x + '" y="' + y + '" width="13" height="48" rx="6" fill="#DCEBFF" stroke="#64748B" stroke-width="2"/>' +
      '<g class="wt-fx"><rect x="' + (x+3) + '" y="' + (y+15) + '" width="7" height="11" rx="3" fill="' + TEAL + '"/></g>' +
      '<rect x="' + (x+1) + '" y="' + (y-4) + '" width="11" height="5" rx="2" fill="#64748B"/>';
  }

  /* ---------- gabinete de ósmosis (caras acero + panel azul con instrumentos) ---------- */
  function gabinete(ox,oy){
    var s = sombra(ox+34, oy+wzG()+30, 130, 20, 0.14);
    s += caja(ox,oy,130,64,150,{t:T_TOP, r:T_RGT, l:T_LFT, st:AZUL, sw:2.5});
    /* cara frontal derecha: panel de control */
    s += '<g transform="translate(' + ox + ' ' + oy + ') skewY(26.565)">' +
      '<rect x="8" y="12" width="114" height="132" rx="7" fill="#0F172A" stroke="' + AZUL + '" stroke-width="2"/>' +
      '<rect x="14" y="18" width="102" height="120" rx="4" fill="#143A63"/>' +
      mano(30,44,12,'wt-nd') + mano(63,44,12,'wt-nd2') + mano(96,44,12,'wt-nd') +
      rota(24,72) + rota(46,72) +
      '<rect x="78" y="76" width="34" height="22" rx="3" fill="#06283D" stroke="#2DD4BF" stroke-width="1.5"/>' +
      '<circle cx="86" cy="87" r="3.5" fill="' + TEAL_V + '" class="wt-dp"/>' +
      '<rect x="94" y="83" width="14" height="3" rx="1.5" fill="#0E7490"/>' +
      '<rect x="94" y="90" width="10" height="3" rx="1.5" fill="#0E7490"/>' +
      '<ellipse cx="34" cy="130" rx="8" ry="5.5" fill="#CBD5E1" stroke="#94A3B8" stroke-width="2"/>' +
      '<ellipse cx="70" cy="130" rx="8" ry="5.5" fill="#CBD5E1" stroke="#94A3B8" stroke-width="2"/>' +
      '</g>';
    return s;
  }
  function wzG(){ return 150; }

  /* ---------- tanque blanco grande ---------- */
  function tanqueB(cx,ty){
    var s = cyl(cx,ty,56,158,{t:'#FFFFFF', m:'#E9EEF4', l:'#C7D2DF', st:'#B9C6D6', ribs:1});
    s += cyl(cx,ty-12,20,12,{t:'#F1F5F9', m:'#AEBDCB', l:'#93A5B5'});
    s += '<path d="M' + (cx-30) + ',' + (ty+40) + ' Q' + cx + ',' + (ty+8) + ' ' + (cx+28) + ',' + (ty+36) + '" stroke="#FFFFFF" stroke-width="7" fill="none" opacity="0.85" stroke-linecap="round"/>';
    return s;
  }

  /* ---------- filtro azul con cabezal ---------- */
  function filtro(cx,ty){
    var s = cyl(cx,ty,19,108,{t:'#5B87D6', m:'#2E63C4', l:'#1E4390', st:'#1E4390'});
    s += cyl(cx,ty-11,10,11,{t:'#5A6B80', m:'#3A4A5E', l:'#2A3646'});
    s += '<rect x="' + (cx-6) + '" y="' + (ty-4) + '" width="12" height="5" rx="2" fill="#0EA5E9" class="wt-dp"/>';
    return s;
  }

  /* ---------- tablero de control ---------- */
  function tablero(ox,oy){
    var s = sombra(ox+22, oy+58+20, 54, 10, 0.14);
    s += caja(ox,oy,44,20,58,{t:T_TOP, r:T_RGT, l:T_LFT, st:AZUL, sw:2});
    s += '<g transform="translate(' + ox + ' ' + oy + ') skewY(26.565)">' +
      '<rect x="5" y="6" width="34" height="24" rx="3" fill="#0F172A"/>' +
      '<rect x="8" y="9" width="28" height="18" rx="2" fill="#123B63"/>' +
      '<circle cx="13" cy="40" r="4.5" fill="' + VERDE + '" class="wt-gl"/>' +
      '<circle cx="25" cy="40" r="4.5" fill="' + ROJO + '" opacity=".8"/>' +
      '<rect x="33" y="35" width="7" height="11" rx="2" fill="#CBD5E1" stroke="#94A3B8" stroke-width="1.5"/>' +
      '</g>';
    return s;
  }

  /* ---------- tubo PVC ---------- */
  function tubo(x1,y1,x2,y2){
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#B9C4D2" stroke-width="8" stroke-linecap="round"/>' +
      '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#F1F5F9" stroke-width="3.5" stroke-linecap="round"/>';
  }
  function codo(x,y){ return '<circle cx="' + x + '" cy="' + y + '" r="4.5" fill="#9FB0C2"/>'; }

  /* ---------- SISTEMA PURIFICADOR COMPLETO ----------
     Área local aprox: x −64..470, y 12..278 (piso frontal ~y264). */
  function sistema(ox,oy,s,flujo){
    var g = '<g transform="translate(' + ox + ' ' + oy + ') scale(' + s + ')">';
    g += sombra(205,276,300,20,0.13);
    /* tubería matriz PVC arriba + bajantes */
    g += tubo(40,12,468,12);
    g += tubo(62,12,62,70) + codo(62,12) + codo(62,70);
    g += tubo(170,12,170,166) + codo(170,12) + codo(170,166);
    g += tubo(250,12,250,57) + codo(250,12) + codo(250,57);
    g += tubo(441,12,441,72) + codo(441,12) + codo(441,72);
    if(flujo){
      g += '<line x1="40" y1="12" x2="468" y2="12" stroke="' + TEAL_V + '" stroke-width="3" stroke-dasharray="8 10" class="wt-fw" opacity=".95"/>';
      g += '<line x1="62" y1="14" x2="62" y2="68" stroke="' + TEAL_V + '" stroke-width="2.5" stroke-dasharray="6 9" class="wt-fw" opacity=".9"/>';
      g += '<line x1="250" y1="14" x2="250" y2="56" stroke="' + TEAL_V + '" stroke-width="2.5" stroke-dasharray="6 9" class="wt-fw" opacity=".9" style="animation-delay:-.4s"/>';
      g += '<line x1="441" y1="14" x2="441" y2="70" stroke="' + TEAL_V + '" stroke-width="2.5" stroke-dasharray="6 9" class="wt-fw" opacity=".9" style="animation-delay:-.8s"/>';
    }
    /* filtros azules (atrás, derecha) */
    g += filtro(441,88) + filtro(398,100) + filtro(355,112);
    /* tanque blanco grande */
    g += tanqueB(250,78);
    /* tablero (frontal) */
    g += tablero(160,160);
    /* gabinete de ósmosis (frontal izquierdo) */
    g += gabinete(0,40);
    /* salida de agua pura por el costado del tanque */
    g += tubo(302,198,336,215);
    g += tubo(336,215,336,246);
    g += codo(336,215);
    g += '<line x1="304" y1="199" x2="336" y2="215" stroke="' + TEAL_V + '" stroke-width="2.5" stroke-dasharray="5 7" class="wt-fw" opacity=".9"/>';
    g += '<line x1="336" y1="217" x2="336" y2="244" stroke="' + TEAL_V + '" stroke-width="2.5" stroke-dasharray="5 7" class="wt-fw" opacity=".9" style="animation-delay:-.5s"/>';
    g += '</g>';
    return g;
  }

  /* ---------- estilos compartidos del sistema ---------- */
  var ST_SYS = '<style>' +
    '.wt-nd{transform-box:fill-box;transform-origin:center;animation:wtNd 2.8s ease-in-out infinite}@keyframes wtNd{0%,100%{transform:rotate(-30deg)}55%{transform:rotate(26deg)}}' +
    '.wt-nd2{transform-box:fill-box;transform-origin:center;animation:wtNd 3.6s ease-in-out infinite;animation-delay:-1.3s}' +
    '.wt-fx{transform-box:fill-box;animation:wtFx 1.7s ease-in-out infinite}@keyframes wtFx{0%,100%{transform:translateY(0)}50%{transform:translateY(15px)}}' +
    '.wt-fw{animation:wtFw 1.15s linear infinite}@keyframes wtFw{to{stroke-dashoffset:-36}}' +
    '.wt-dp{animation:wtDp 1.1s steps(2,start) infinite}@keyframes wtDp{0%{opacity:1}50%{opacity:.15}}' +
    '.wt-gl{animation:wtGl 2.4s ease-in-out infinite}@keyframes wtGl{0%,100%{opacity:.35}50%{opacity:1}}' +
    '</style>';

  /* ---------- estilos de caminata + contador ---------- */
  var ST_WALK = '<style>' +
    '.wt-lgA{transform-box:fill-box;transform-origin:50% 0;animation:wtLA .6s ease-in-out infinite alternate}@keyframes wtLA{from{transform:rotate(13deg)}to{transform:rotate(-13deg)}}' +
    '.wt-lgB{transform-box:fill-box;transform-origin:50% 0;animation:wtLA .6s ease-in-out infinite alternate;animation-delay:-.6s}' +
    '.wt-cn{animation:wtCn 10s linear infinite;opacity:0}@keyframes wtCn{0%,9.9%{opacity:1}10%,100%{opacity:0}}' +
    '</style>';

  /* ---------- celular vertical isométrico ---------- */
  function celularV(ox,oy,s){
    var wx=120*s, wy=14*s, wz=250*s;
    var px=[ox+wx,oy+wx*0.5], py=[ox-wy,oy+wy*0.5], pz=[ox,oy+wz],
        pxz=[ox+wx,oy+wx*0.5+wz], pyz=[ox-wy,oy+wy*0.5+wz], pxy=[ox+wx-wy,oy+wx*0.5+wy*0.5];
    var t = '';
    t += sombra(ox+wx*0.45, oy+wz+wy*0.5+10, wx*0.78, 11*s, 0.15);
    t += '<polygon points="' + poly([py,[ox,oy],pz,pyz]) + '" fill="#3A4A63"/>';
    t += '<polygon points="' + poly([[ox,oy],px,pxz,pz]) + '" fill="#56739E"/>';
    t += '<polygon points="' + poly([[ox,oy],px,pxy,py]) + '" fill="#8FA6C8"/>';
    t += '<g transform="translate(' + ox + ' ' + oy + ') skewY(26.565)">' +
      '<rect x="' + (10*s) + '" y="' + (10*s) + '" width="' + (100*s) + '" height="' + (230*s) + '" rx="' + (14*s) + '" fill="#0F172A"/>' +
      '<rect x="' + (16*s) + '" y="' + (16*s) + '" width="' + (88*s) + '" height="' + (218*s) + '" rx="' + (10*s) + '" fill="#EAF3FF"/>' +
      '<circle cx="' + (60*s) + '" cy="' + (38*s) + '" r="' + (11*s) + '" fill="#0F172A" stroke="#94A3B8" stroke-width="2"/>' +
      '<circle cx="' + (60*s) + '" cy="' + (38*s) + '" r="' + (5*s) + '" fill="#38BDF8" opacity=".55"/>' +
      '<rect x="' + (40*s) + '" y="' + (230*s) + '" width="' + (40*s) + '" height="' + (6*s) + '" rx="' + (3*s) + '" fill="#CBD5E1"/>' +
      '</g>';
    return t;
  }

  /* ---------- celular acostado (girado ✖) ---------- */
  function celularH(ox,oy){
    var wx=250, wy=120, wz=16;
    var px=[ox+wx,oy+wx*0.5], py=[ox-wy,oy+wy*0.5], pz=[ox,oy+wz],
        pxz=[ox+wx,oy+wx*0.5+wz], pyz=[ox-wy,oy+wy*0.5+wz], pxy=[ox+wx-wy,oy+wx*0.5+wy*0.5];
    function pA(a,b){ return [ox + a*wx - b*wy, oy + a*wx*0.5 + b*wy*0.5]; }
    var t = '';
    t += sombra(ox+70, oy+wz+40, 130, 16, 0.14);
    t += '<polygon points="' + poly([py,[ox,oy],pz,pyz]) + '" fill="#3A4A63"/>';
    t += '<polygon points="' + poly([[ox,oy],px,pxz,pz]) + '" fill="#56739E"/>';
    t += '<polygon points="' + poly([[ox,oy],px,pxy,py]) + '" fill="#8FA6C8"/>';
    t += '<polygon points="' + poly([pA(0.08,0.14),pA(0.92,0.14),pA(0.92,0.86),pA(0.08,0.86)]) + '" fill="#EAF3FF" stroke="#0F172A" stroke-width="3"/>';
    t += '<ellipse cx="' + (ox+34) + '" cy="' + (oy+18) + '" rx="9" ry="5" fill="#0F172A" stroke="#94A3B8" stroke-width="2"/>';
    return t;
  }

  /* ---------- celular pequeño (en mano del técnico) ---------- */
  function celMini(ox,oy,s){
    var wx=64*s, wy=12*s, wz=128*s;
    var px=[ox+wx,oy+wx*0.5], py=[ox-wy,oy+wy*0.5], pz=[ox,oy+wz],
        pxz=[ox+wx,oy+wx*0.5+wz], pyz=[ox-wy,oy+wy*0.5+wz], pxy=[ox+wx-wy,oy+wx*0.5+wy*0.5];
    var t = '';
    t += sombra(ox+wx*0.4, oy+wz+8, wx*0.7, 8*s, 0.14);
    t += '<polygon points="' + poly([py,[ox,oy],pz,pyz]) + '" fill="#3A4A63"/>';
    t += '<polygon points="' + poly([[ox,oy],px,pxz,pz]) + '" fill="#56739E"/>';
    t += '<polygon points="' + poly([[ox,oy],px,pxy,py]) + '" fill="#8FA6C8"/>';
    t += '<g transform="translate(' + ox + ' ' + oy + ') skewY(26.565)">' +
      '<rect x="' + (8*s) + '" y="' + (8*s) + '" width="' + (48*s) + '" height="' + (112*s) + '" rx="' + (8*s) + '" fill="#EAF3FF"/>' +
      '<circle cx="' + (32*s) + '" cy="' + (22*s) + '" r="' + (4.5*s) + '" fill="#0F172A"/>' +
      '</g>';
    return t;
  }

  /* ---------- persona isométrica (técnico / cliente) ---------- */
  function persona(ox,oy,o){
    o = o || {};
    var cli = o.cli, cel = o.cel, walk = o.walk;
    var S1 = cli ? '#7E97AE' : '#6E8AA8', S2 = cli ? '#647D96' : '#4E6A8C', S3 = cli ? '#9DB4CA' : '#86A2C4';
    var P1 = cli ? '#5A6678' : '#47617F',  P2 = cli ? '#6C7A8E' : '#5A7698';
    var s = '';
    s += sombra(ox+34, oy+152, 74, 16, 0.14);
    var l1 = '<polygon points="' + (ox+22) + ',' + (oy+86) + ' ' + (ox+52) + ',' + (oy+98) + ' ' + (ox+52) + ',' + (oy+146) + ' ' + (ox+22) + ',' + (oy+134) + '" fill="' + P1 + '"/>';
    var l2 = '<polygon points="' + (ox+54) + ',' + (oy+98) + ' ' + (ox+84) + ',' + (oy+86) + ' ' + (ox+84) + ',' + (oy+118) + ' ' + (ox+54) + ',' + (oy+130) + '" fill="' + P2 + '"/>';
    s += walk ? ('<g class="wt-lgA">' + l1 + '</g><g class="wt-lgB">' + l2 + '</g>') : (l1 + l2);
    s += '<polygon points="' + (ox+14) + ',' + (oy+14) + ' ' + (ox+80) + ',' + (oy+0) + ' ' + (ox+80) + ',' + (oy+88) + ' ' + (ox+14) + ',' + (oy+104) + '" fill="' + S1 + '"/>';
    s += '<polygon points="' + (ox+14) + ',' + (oy+14) + ' ' + (ox-10) + ',' + (oy+26) + ' ' + (ox-10) + ',' + (oy+114) + ' ' + (ox+14) + ',' + (oy+104) + '" fill="' + S2 + '"/>';
    s += '<polygon points="' + (ox-10) + ',' + (oy+26) + ' ' + (ox+80) + ',' + (oy+0) + ' ' + (ox+56) + ',' + (oy-12) + ' ' + (ox-34) + ',' + (oy+14) + '" fill="' + S3 + '"/>';
    s += '<polygon points="' + (ox+30) + ',' + (oy-30) + ' ' + (ox+62) + ',' + (oy-42) + ' ' + (ox+62) + ',' + (oy+2) + ' ' + (ox+30) + ',' + (oy+12) + '" fill="#ECC29B"/>';
    s += '<polygon points="' + (ox+30) + ',' + (oy-30) + ' ' + (ox+4) + ',' + (oy-16) + ' ' + (ox+4) + ',' + (oy+24) + ' ' + (ox+30) + ',' + (oy+12) + '" fill="#D9AE87"/>';
    s += '<polygon points="' + (ox+4) + ',' + (oy-16) + ' ' + (ox+62) + ',' + (oy-42) + ' ' + (ox+36) + ',' + (oy-54) + ' ' + (ox-22) + ',' + (oy-28) + '" fill="#4A5568"/>';
    s += '<circle cx="' + (ox+42) + '" cy="' + (oy-8) + '" r="2.6" fill="#334155"/>';
    s += '<circle cx="' + (ox+54) + '" cy="' + (oy-13) + '" r="2.6" fill="#334155"/>';
    s += '<polygon points="' + (ox+14) + ',' + (oy+20) + ' ' + (ox-14) + ',' + (oy+30) + ' ' + (ox-14) + ',' + (oy+66) + ' ' + (ox+14) + ',' + (oy+56) + '" fill="' + S2 + '"/>';
    s += '<polygon points="' + (ox+80) + ',' + (oy+0) + ' ' + (ox+104) + ',' + (oy+12) + ' ' + (ox+104) + ',' + (oy+46) + ' ' + (ox+80) + ',' + (oy+34) + '" fill="' + S1 + '"/>';
    if(cel){ s += celMini(ox+96, oy-8, 0.55); }
    return s;
  }

  /* ---------- contador de pasos 1..10 ---------- */
  function contador(cx,cy){
    var s = '<rect x="' + (cx-30) + '" y="' + (cy-36) + '" width="60" height="48" rx="10" fill="#FFFFFF" stroke="' + AZUL + '" stroke-width="3"/>';
    for(var i=1;i<=10;i++){
      s += '<text class="wt-cn" x="' + cx + '" y="' + (cy+5) + '" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="27" font-weight="bold" fill="' + AZUL + '" style="animation-delay:-' + (i-1) + 's">' + i + '</text>';
    }
    return s;
  }

  function check(cx,cy,r,col,sw){
    sw = sw || 5;
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + col + '"/>' +
      '<path d="M' + (cx-r*0.42) + ',' + cy + ' l' + (r*0.34) + ',' + (r*0.36) + ' l' + (r*0.62) + ',-' + (r*0.72) + '" stroke="#FFFFFF" stroke-width="' + sw + '" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function tache(cx,cy,r,col,sw){
    sw = sw || 7;
    return '<line x1="' + (cx-r*0.6) + '" y1="' + (cy-r*0.6) + '" x2="' + (cx+r*0.6) + '" y2="' + (cy+r*0.6) + '" stroke="' + col + '" stroke-width="' + sw + '" stroke-linecap="round"/>' +
      '<line x1="' + (cx+r*0.6) + '" y1="' + (cy-r*0.6) + '" x2="' + (cx-r*0.6) + '" y2="' + (cy+r*0.6) + '" stroke="' + col + '" stroke-width="' + sw + '" stroke-linecap="round"/>';
  }

  var st = {};

  /* ============================================================
     s01 · Portada — el sistema purificador completo, agua fluyendo
     ============================================================ */
  st.s01 = escena(
    ST_SYS +
    '<style>.wt01-g{animation:wt01g 3s ease-in-out infinite}@keyframes wt01g{0%,100%{opacity:.3}50%{opacity:.8}}</style>' +
    piso(338) +
    '<ellipse class="wt01-g" cx="400" cy="255" rx="340" ry="150" fill="#FFFFFF" opacity="0.5"/>' +
    '<g transform="translate(168 104) scale(1.12)">' + sistema(0,0,1,1) + '</g>' +
    '<g class="wt01-g">' + check(716,170,26,VERDE,6) + '</g>'
  );

  /* ============================================================
     s02 · Reglas de Oro — lista de 5 + purificador de fondo
     ============================================================ */
  st.s02 = escena(
    ST_SYS +
    '<style>.wt02-p{animation:wt02p 2.4s ease-in-out infinite}@keyframes wt02p{0%,100%{opacity:.3}50%{opacity:1}}</style>' +
    piso(352) +
    '<g transform="translate(30 228) scale(0.62)">' + sistema(0,0,1,1) + '</g>' +
    '<g class="wt02-p"><polygon points="470,58 752,199 752,352 470,211" fill="#FFFFFF" stroke="' + AZUL + '" stroke-width="3.5"/></g>' +
    (function(){
      var s = '';
      var ys = [100,142,184,226,268];
      for(var i=0;i<5;i++){
        var y = ys[i];
        s += '<circle cx="504" cy="' + (y+6) + '" r="13" fill="' + TEAL + '"/>' +
             '<text x="504" y="' + (y+13) + '" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="16" font-weight="bold" fill="#FFFFFF">' + (i+1) + '</text>' +
             '<line x1="530" y1="' + (y+6) + '" x2="' + (530+180) + '" y2="' + (y+6+62) + '" stroke="#CBD5E1" stroke-width="7" stroke-linecap="round"/>';
      }
      return s;
    })()
  );

  /* ============================================================
     s03 · Regla 1 — limpia el lente (celular + trapo que va y viene)
     ============================================================ */
  st.s03 = escena(
    '<style>.wt03-r{animation:wt03r 1.6s ease-in-out infinite}@keyframes wt03r{0%,100%{transform:translate(-24px,6px)}50%{transform:translate(24px,-8px)}}' +
    '.wt03-s{animation:wt03s 1.6s ease-in-out infinite}@keyframes wt03s{0%,100%{opacity:0}50%{opacity:1}}</style>' +
    piso(384) +
    /* celular GRANDE de frente (cuerpo + canto lateral fino 3D + pantalla) */
    '<g transform="translate(150 36)">' +
    '<ellipse cx="100" cy="352" rx="78" ry="16" fill="#1E293B" opacity="0.14"/>' +
    '<polygon points="200,6 214,14 214,346 200,340" fill="#3A4A63"/>' +
    '<polygon points="0,0 200,0 214,8 14,8" fill="#8FA6C8"/>' +
    '<rect x="0" y="0" width="200" height="340" rx="18" fill="#56739E"/>' +
    '<rect x="11" y="11" width="178" height="318" rx="12" fill="#0F172A"/>' +
    '<rect x="18" y="18" width="164" height="304" rx="8" fill="#EAF3FF"/>' +
    '</g>' +
    /* lente de la cámara, arriba de la pantalla */
    '<circle cx="250" cy="92" r="22" fill="#0F172A" stroke="#94A3B8" stroke-width="3"/>' +
    '<circle cx="250" cy="92" r="10" fill="#38BDF8" opacity="0.6"/>' +
    '<circle cx="250" cy="92" r="3.5" fill="#EAF3FF"/>' +
    /* trapo teal que frota el lente (va y viene) */
    '<g class="wt03-r"><rect x="216" y="64" width="74" height="54" rx="16" fill="' + TEAL + '" stroke="' + AZUL + '" stroke-width="3"/>' +
    '<line x1="230" y1="80" x2="276" y2="98" stroke="#FFFFFF" stroke-width="5" opacity="0.8" stroke-linecap="round"/>' +
    '<line x1="230" y1="94" x2="266" y2="104" stroke="#FFFFFF" stroke-width="4" opacity="0.5" stroke-linecap="round"/></g>' +
    /* brillos de limpieza */
    '<g class="wt03-s"><polygon points="314,70 322,80 314,90 306,80" fill="' + TEAL_V + '"/></g>' +
    '<g class="wt03-s" style="animation-delay:-.8s"><polygon points="330,104 336,112 330,120 324,112" fill="' + TEAL_V + '"/></g>' +
    /* chip de la regla + nota */
    '<g>' + check(432,88,22,VERDE,5) + '</g>' +
    '<rect x="472" y="64" width="256" height="48" rx="24" fill="' + TEAL + '"/>' +
    '<text x="600" y="95" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="19" font-weight="bold" fill="#FFFFFF">Regla 1 · Limpia el lente</text>' +
    '<text x="600" y="150" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="19" font-weight="bold" fill="' + AZUL + '">Sin huellas ni polvo</text>' +
    '<line x1="490" y1="170" x2="710" y2="170" stroke="#CBD5E1" stroke-width="6" stroke-linecap="round"/>' +
    '<text x="600" y="212" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="17" fill="#475569">El video sale nítido, no borroso</text>'
  );

  /* ============================================================
     s04 · Regla 2 — VERTICAL (celular recto ✔ vs girado ✖)
     ============================================================ */
  st.s04 = escena(
    '<style>.wt04-x{animation:wt04x 1s steps(2,start) infinite}@keyframes wt04x{0%{opacity:1}50%{opacity:.15}}' +
    '.wt04-sh{animation:wt04sh .5s ease-in-out infinite}@keyframes wt04sh{0%,100%{transform:translate(0)}25%{transform:translate(-4px)}75%{transform:translate(4px)}}</style>' +
    piso(384) +
    '<g class="wt04-sh">' + celularV(110,66,0.85) + '</g>' +
    check(268,96,24,VERDE,5.5) +
    '<g class="wt04-x">' + celularH(430,150) + '</g>' +
    '<g class="wt04-x">' + tache(560,120,26,ROJO,9) + '</g>'
  );

  /* ============================================================
     s05 · Regla 3 — enfoca y cuida la luz (celular grande con el
     equipo dentro + cuadro de enfoque; 2 mini escenas simples)
     ============================================================ */
  st.s05 = escena(
    ST_SYS +
    '<style>.wt05-f{animation:wt05f 2s ease-in-out infinite}@keyframes wt05f{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}' +
    '.wt05-t{animation:wt05t 2.4s ease-in-out infinite}@keyframes wt05t{0%,100%{transform:translate(0,0)}50%{transform:translate(-16px,-20px)}}' +
    '.wt05-r{animation:wt05r 2s ease-in-out infinite}@keyframes wt05r{0%,100%{opacity:.25}50%{opacity:.7}}</style>' +
    piso(398) +
    /* celular grande de frente */
    '<g transform="translate(150 30)">' +
    '<ellipse cx="95" cy="342" rx="72" ry="16" fill="#1E293B" opacity="0.14"/>' +
    '<polygon points="190,6 204,14 204,336 190,330" fill="#3A4A63"/>' +
    '<polygon points="0,0 190,0 204,8 14,8" fill="#8FA6C8"/>' +
    '<rect x="0" y="0" width="190" height="330" rx="18" fill="#56739E"/>' +
    '<rect x="11" y="11" width="168" height="308" rx="12" fill="#0F172A"/>' +
    '<rect x="18" y="18" width="154" height="294" rx="8" fill="#EAF3FF"/>' +
    '</g>' +
    /* equipo (tanque + filtros) en la pantalla */
    '<g transform="translate(150 30)">' +
    cyl(95,58,34,118,{t:'#FFFFFF',m:'#E9EEF4',l:'#C7D2DF',st:'#B9C6D6',ribs:1}) +
    filtro(38,128) + filtro(142,128) +
    '</g>' +
    /* cuadro de enfoque + dedo */
    '<g class="wt05-f"><rect x="120" y="70" width="70" height="60" fill="none" stroke="' + TEAL + '" stroke-width="4" stroke-dasharray="10 7" rx="6"/>' +
    '<circle cx="155" cy="100" r="4" fill="' + TEAL + '"/></g>' +
    '<g class="wt05-t"><ellipse cx="210" cy="150" rx="17" ry="27" fill="#F0C9A1" transform="rotate(-22 210 150)"/></g>' +
    /* tarjeta 1: luz de frente ✔ */
    '<g><rect x="440" y="60" width="300" height="140" rx="14" fill="#FFFFFF" stroke="' + FLOOR_E + '" stroke-width="3"/>' +
    '<circle class="wt05-r" cx="500" cy="108" r="16" fill="#FFD166"/>' +
    '<path d="M500 84 v-12 M480 96 l-9 -9 M520 96 l9 -9" stroke="#FFD166" stroke-width="3.5" stroke-linecap="round"/>' +
    '<g transform="translate(556 78) scale(0.62)">' + cyl(60,10,34,100,{t:'#FFFFFF',m:'#E9EEF4',l:'#C7D2DF',st:'#B9C6D6',ribs:1}) + filtro(16,86) + '</g>' +
    '<circle cx="620" cy="180" r="18" fill="' + VERDE + '"/>' +
    '<path d="M612 180 l6 7 l13 -15" stroke="#FFFFFF" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' +
    /* tarjeta 2: sol/ventana detrás ✖ */
    '<g><rect x="440" y="250" width="300" height="140" rx="14" fill="#FFFFFF" stroke="' + FLOOR_E + '" stroke-width="3"/>' +
    '<circle class="wt05-r" cx="680" cy="300" r="16" fill="#FFD166"/>' +
    '<path d="M680 276 v-12 M660 288 l-9 -9 M700 288 l9 -9" stroke="#FFD166" stroke-width="3.5" stroke-linecap="round"/>' +
    '<rect x="600" y="290" width="56" height="38" fill="#FFF3D6" stroke="#9A3412" stroke-width="2"/>' +
    '<g transform="translate(470 300) scale(0.62)">' + cyl(60,10,34,100,{t:'#FFFFFF',m:'#E9EEF4',l:'#C7D2DF',st:'#B9C6D6',ribs:1}) + filtro(16,86) + '</g>' +
    '<line x1="620" y1="360" x2="646" y2="380" stroke="' + ROJO + '" stroke-width="7" stroke-linecap="round"/>' +
    '<line x1="646" y1="360" x2="620" y2="380" stroke="' + ROJO + '" stroke-width="7" stroke-linecap="round"/></g>'
  );

  /* ============================================================
     s06 · Regla 4 — codos pegados (técnico con celular)
     ============================================================ */
  st.s06 = escena(
    '<style>.wt06-b{animation:wt06b 2.2s ease-in-out infinite}@keyframes wt06b{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}' +
    '.wt06-e{animation:wtGl 1.6s ease-in-out infinite}@keyframes wtGl{0%,100%{opacity:.25}50%{opacity:.95}}</style>' +
    piso(392) +
    '<g class="wt06-b">' + persona(240,120,{cel:1}) + '</g>' +
    '<g class="wt06-e"><path d="M212 168 a30 30 0 0 0 -2 44" stroke="' + VERDE + '" stroke-width="6" fill="none" stroke-linecap="round"/>' +
    '<path d="M330 160 a30 30 0 0 1 4 44" stroke="' + VERDE + '" stroke-width="6" fill="none" stroke-linecap="round"/></g>' +
    '<g class="wt06-e">' + check(620,150,20,VERDE,4.5) + '</g>'
  );

  /* ============================================================
     s07 · Regla 5 — ordena el cuadro (limpio ✔ / desordenado ✖)
     ============================================================ */
  st.s07 = escena(
    ST_SYS +
    '<style>.wt07-x{animation:wt07x 1s steps(2,start) infinite}@keyframes wt07x{0%{opacity:1}50%{opacity:.15}}</style>' +
    piso(344) + pared(250) +
    '<polygon points="60,116 330,252 330,398 60,262" fill="#FFFFFF" stroke="' + VERDE + '" stroke-width="4"/>' +
    '<g transform="translate(104 168) scale(0.285)">' + sistema(0,0,1,0) + '</g>' +
    check(96,150,20,VERDE,4.5) +
    '<polygon points="420,116 690,252 690,398 420,262" fill="#FFFFFF" stroke="' + ROJO + '" stroke-width="4"/>' +
    '<g class="wt07-x">' +
    '<g transform="translate(470 190)">' + caja(0,0,46,26,34,{}) + '</g>' +
    '<g transform="translate(560 160)">' + caja(0,0,38,22,50,{}) + '</g>' +
    '<g transform="translate(490 290)"><ellipse cx="30" cy="26" rx="30" ry="14" fill="#2E63C4"/><rect x="4" y="10" width="52" height="14" rx="6" fill="#1E4390" transform="rotate(-18 30 17)"/></g>' +
    '<polygon points="520,120 584,152 584,168 520,136" fill="#E8EEF5" stroke="#CBD5E1" stroke-width="2"/>' +
    '<polygon points="596,250 648,276 648,290 596,264" fill="#E8EEF5" stroke="#CBD5E1" stroke-width="2"/>' +
    '<path d="M470 260 q24 -26 48 0 q24 26 48 0" stroke="#94A3B8" stroke-width="4" fill="none"/>' +
    tache(560,150,24,ROJO,8) +
    '</g>'
  );

  /* ============================================================
     s08 · FASE ANTES — lugar vacío con placeholder pulsante
     ============================================================ */
  st.s08 = escena(
    '<style>.wt08-p{animation:wt08p 2.2s ease-in-out infinite}@keyframes wt08p{0%,100%{opacity:.9}50%{opacity:.25}}</style>' +
    piso(310) + pared(230) +
    /* hueco punteado (dashed teal) donde irá el equipo: base en el piso
       + silueta punteada del tanque y del gabinete de ósmosis */
    '<g class="wt08-p" fill="none" stroke="' + TEAL + '" stroke-width="3" stroke-dasharray="13 10">' +
    '<polygon points="240,318 430,400 340,442 150,360"/>' +
    '<ellipse cx="300" cy="150" rx="52" ry="26"/>' +
    '<line x1="248" y1="150" x2="248" y2="292"/>' +
    '<line x1="352" y1="150" x2="352" y2="292"/>' +
    '<path d="M248 292 A52 26 0 0 0 352 292"/>' +
    '<polygon points="352,240 436,282 436,400 352,358"/>' +
    '<polygon points="436,282 462,269 462,387 436,400"/>' +
    '</g>' +
    /* chip indicador */
    '<rect x="290" y="56" width="220" height="46" rx="23" fill="' + TEAL + '"/>' +
    '<text x="400" y="86" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="19" font-weight="bold" fill="#FFFFFF">AQUÍ VA EL EQUIPO</text>' +
    /* técnico de pie (≈46% de la altura del panel) mirando el hueco */
    '<g>' + persona(560,150,{}) + '</g>' +
    /* flecha del técnico hacia el hueco */
    '<line x1="522" y1="266" x2="474" y2="292" stroke="' + TEAL + '" stroke-width="5" stroke-dasharray="10 8"/>' +
    '<polygon points="460,298 482,282 480,306" fill="' + TEAL + '"/>'
  );

  /* ============================================================
     s09 · Afuera — 2 fotos abiertas (fachada, 2 ángulos)
     ============================================================ */
  st.s09 = escena(
    '<style>.wt09-a{animation:wt09a 2.4s ease-in-out infinite}@keyframes wt09a{0%,100%{opacity:1}50%{opacity:.12}}' +
    '.wt09-b{animation:wt09b 2.4s ease-in-out infinite}@keyframes wt09b{0%,100%{opacity:.12}50%{opacity:1}}</style>' +
    piso(392) +
    /* celular GRANDE de frente (lo que el técnico VE en su pantalla) */
    '<g transform="translate(150 30)">' +
    '<ellipse cx="100" cy="348" rx="78" ry="16" fill="#1E293B" opacity="0.14"/>' +
    '<polygon points="200,6 214,14 214,346 200,340" fill="#3A4A63"/>' +
    '<polygon points="0,0 200,0 214,8 14,8" fill="#8FA6C8"/>' +
    '<rect x="0" y="0" width="200" height="340" rx="18" fill="#56739E"/>' +
    '<rect x="11" y="11" width="178" height="318" rx="12" fill="#0F172A"/>' +
    '<rect x="18" y="18" width="164" height="304" rx="8" fill="#DCEBFF"/>' +
    '</g>' +
    /* TOMA 1 · fachada de frente: pared + toldo rayado + puerta + ventana */
    '<g class="wt09-a">' +
    '<rect x="168" y="118" width="164" height="184" fill="#F1F5F9"/>' +
    '<rect x="168" y="302" width="164" height="50" fill="' + FLOOR_C + '"/>' +
    '<rect x="168" y="118" width="28" height="34" fill="' + ROJO + '"/>' +
    '<rect x="196" y="118" width="27" height="34" fill="#FFFFFF"/>' +
    '<rect x="223" y="118" width="27" height="34" fill="' + ROJO + '"/>' +
    '<rect x="250" y="118" width="27" height="34" fill="#FFFFFF"/>' +
    '<rect x="277" y="118" width="28" height="34" fill="' + ROJO + '"/>' +
    '<rect x="305" y="118" width="27" height="34" fill="#FFFFFF"/>' +
    '<polygon points="168,152 196,152 182,164" fill="' + ROJO + '"/>' +
    '<polygon points="196,152 223,152 209,164" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>' +
    '<polygon points="223,152 250,152 236,164" fill="' + ROJO + '"/>' +
    '<polygon points="250,152 277,152 263,164" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>' +
    '<polygon points="277,152 305,152 291,164" fill="' + ROJO + '"/>' +
    '<polygon points="305,152 332,152 318,164" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>' +
    '<rect x="182" y="212" width="50" height="56" fill="#BFDBFE" stroke="#94A3B8" stroke-width="2"/>' +
    '<line x1="207" y1="212" x2="207" y2="268" stroke="#94A3B8" stroke-width="1.5"/>' +
    '<line x1="182" y1="240" x2="232" y2="240" stroke="#94A3B8" stroke-width="1.5"/>' +
    '<rect x="252" y="208" width="54" height="94" fill="#B9C4D2" stroke="#94A3B8" stroke-width="2"/>' +
    '<circle cx="262" cy="256" r="3.2" fill="#334155"/>' +
    '</g>' +
    /* TOMA 2 · fachada 3/4 (se ve la pared lateral) */
    '<g class="wt09-b">' +
    '<polygon points="300,118 332,106 332,290 300,302" fill="#E2E8F0"/>' +
    '<polygon points="306,214 326,204 326,282 306,292" fill="#AEBDCB" stroke="#94A3B8" stroke-width="1.5"/>' +
    '<rect x="168" y="118" width="132" height="184" fill="#F1F5F9"/>' +
    '<rect x="168" y="302" width="164" height="50" fill="' + FLOOR_C + '"/>' +
    '<rect x="168" y="118" width="27" height="34" fill="' + ROJO + '"/>' +
    '<rect x="195" y="118" width="26" height="34" fill="#FFFFFF"/>' +
    '<rect x="221" y="118" width="26" height="34" fill="' + ROJO + '"/>' +
    '<rect x="247" y="118" width="27" height="34" fill="#FFFFFF"/>' +
    '<rect x="274" y="118" width="26" height="34" fill="' + ROJO + '"/>' +
    '<polygon points="168,152 195,152 181,164" fill="' + ROJO + '"/>' +
    '<polygon points="195,152 221,152 208,164" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>' +
    '<polygon points="221,152 247,152 234,164" fill="' + ROJO + '"/>' +
    '<polygon points="247,152 274,152 260,164" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>' +
    '<polygon points="274,152 300,152 287,164" fill="' + ROJO + '"/>' +
    '<rect x="232" y="208" width="54" height="94" fill="#B9C4D2" stroke="#94A3B8" stroke-width="2"/>' +
    '<circle cx="242" cy="256" r="3.2" fill="#334155"/>' +
    '</g>' +
    /* chip + insignias 1 y 2 (cuántas tomas) */
    '<rect x="470" y="64" width="256" height="48" rx="24" fill="#FFFFFF" stroke="' + AZUL + '" stroke-width="3"/>' +
    '<text x="598" y="95" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="20" font-weight="bold" fill="' + AZUL + '">Fachada · 2 tomas</text>' +
    '<g class="wt09-a"><circle cx="450" cy="318" r="28" fill="' + AZUL + '"/>' +
    '<text x="450" y="329" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="28" font-weight="bold" fill="#FFFFFF">1</text></g>' +
    '<g class="wt09-b"><circle cx="540" cy="318" r="28" fill="' + AZUL + '"/>' +
    '<text x="540" y="329" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="28" font-weight="bold" fill="#FFFFFF">2</text></g>' +
    '<text x="450" y="374" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="17" font-weight="bold" fill="#475569">de frente</text>' +
    '<text x="540" y="374" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="17" font-weight="bold" fill="#475569">de lado</text>'
  );

  /* ============================================================
     s10 · Afuera — 2 fotos cerradas (entrada cerrada)
     ============================================================ */
  st.s10 = escena(
    '<style>.wt10-a{animation:wt10a 2.4s ease-in-out infinite}@keyframes wt10a{0%,100%{opacity:1}50%{opacity:.12}}' +
    '.wt10-b{animation:wt10b 2.4s ease-in-out infinite}@keyframes wt10b{0%,100%{opacity:.12}50%{opacity:1}}</style>' +
    piso(392) +
    /* celular GRANDE de frente (lo que el técnico VE en su pantalla) */
    '<g transform="translate(150 30)">' +
    '<ellipse cx="100" cy="348" rx="78" ry="16" fill="#1E293B" opacity="0.14"/>' +
    '<polygon points="200,6 214,14 214,346 200,340" fill="#3A4A63"/>' +
    '<polygon points="0,0 200,0 214,8 14,8" fill="#8FA6C8"/>' +
    '<rect x="0" y="0" width="200" height="340" rx="18" fill="#56739E"/>' +
    '<rect x="11" y="11" width="178" height="318" rx="12" fill="#0F172A"/>' +
    '<rect x="18" y="18" width="164" height="304" rx="8" fill="#DCEBFF"/>' +
    '</g>' +
    /* TOMA 1 · fachada cerrada: toldo rayado + persiana bajada con candado */
    '<g class="wt10-a">' +
    '<rect x="168" y="118" width="164" height="184" fill="#F1F5F9"/>' +
    '<rect x="168" y="302" width="164" height="50" fill="' + FLOOR_C + '"/>' +
    '<rect x="168" y="118" width="28" height="34" fill="' + ROJO + '"/>' +
    '<rect x="196" y="118" width="27" height="34" fill="#FFFFFF"/>' +
    '<rect x="223" y="118" width="27" height="34" fill="' + ROJO + '"/>' +
    '<rect x="250" y="118" width="27" height="34" fill="#FFFFFF"/>' +
    '<rect x="277" y="118" width="28" height="34" fill="' + ROJO + '"/>' +
    '<rect x="305" y="118" width="27" height="34" fill="#FFFFFF"/>' +
    '<polygon points="168,152 196,152 182,164" fill="' + ROJO + '"/>' +
    '<polygon points="196,152 223,152 209,164" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>' +
    '<polygon points="223,152 250,152 236,164" fill="' + ROJO + '"/>' +
    '<polygon points="250,152 277,152 263,164" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>' +
    '<polygon points="277,152 305,152 291,164" fill="' + ROJO + '"/>' +
    '<polygon points="305,152 332,152 318,164" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>' +
    '<rect x="182" y="212" width="36" height="48" fill="#BFDBFE" stroke="#94A3B8" stroke-width="2"/>' +
    '<rect x="228" y="198" width="86" height="104" fill="#CBD5E1" stroke="#94A3B8" stroke-width="2"/>' +
    '<line x1="232" y1="212" x2="310" y2="212" stroke="#94A3B8" stroke-width="2"/>' +
    '<line x1="232" y1="226" x2="310" y2="226" stroke="#94A3B8" stroke-width="2"/>' +
    '<line x1="232" y1="240" x2="310" y2="240" stroke="#94A3B8" stroke-width="2"/>' +
    '<line x1="232" y1="254" x2="310" y2="254" stroke="#94A3B8" stroke-width="2"/>' +
    '<line x1="232" y1="268" x2="310" y2="268" stroke="#94A3B8" stroke-width="2"/>' +
    '<line x1="232" y1="282" x2="310" y2="282" stroke="#94A3B8" stroke-width="2"/>' +
    '<rect x="228" y="292" width="86" height="10" fill="#94A3B8"/>' +
    '<path d="M264 266 v-7 a7 7 0 0 1 14 0 v7" fill="none" stroke="#334155" stroke-width="3"/>' +
    '<rect x="260" y="266" width="22" height="18" rx="3" fill="#64748B" stroke="#334155" stroke-width="2"/>' +
    '</g>' +
    /* TOMA 2 · primer plano de la persiana cerrada con candado */
    '<g class="wt10-b">' +
    '<rect x="168" y="48" width="55" height="42" fill="' + ROJO + '"/>' +
    '<rect x="223" y="48" width="55" height="42" fill="#FFFFFF"/>' +
    '<rect x="278" y="48" width="54" height="42" fill="' + ROJO + '"/>' +
    '<rect x="184" y="90" width="132" height="214" fill="#CBD5E1" stroke="#64748B" stroke-width="2.5"/>' +
    '<line x1="188" y1="106" x2="312" y2="106" stroke="#94A3B8" stroke-width="2"/>' +
    '<line x1="188" y1="124" x2="312" y2="124" stroke="#94A3B8" stroke-width="2"/>' +
    '<line x1="188" y1="142" x2="312" y2="142" stroke="#94A3B8" stroke-width="2"/>' +
    '<line x1="188" y1="160" x2="312" y2="160" stroke="#94A3B8" stroke-width="2"/>' +
    '<line x1="188" y1="178" x2="312" y2="178" stroke="#94A3B8" stroke-width="2"/>' +
    '<line x1="188" y1="196" x2="312" y2="196" stroke="#94A3B8" stroke-width="2"/>' +
    '<line x1="188" y1="214" x2="312" y2="214" stroke="#94A3B8" stroke-width="2"/>' +
    '<line x1="188" y1="232" x2="312" y2="232" stroke="#94A3B8" stroke-width="2"/>' +
    '<line x1="188" y1="270" x2="312" y2="270" stroke="#94A3B8" stroke-width="2"/>' +
    '<rect x="184" y="288" width="132" height="16" fill="#94A3B8"/>' +
    '<rect x="168" y="304" width="164" height="48" fill="' + FLOOR_C + '"/>' +
    '<path d="M238 238 v-16 a12 12 0 0 1 24 0 v16" fill="none" stroke="#334155" stroke-width="4.5"/>' +
    '<rect x="232" y="238" width="36" height="30" rx="5" fill="#64748B" stroke="#334155" stroke-width="2.5"/>' +
    '<circle cx="250" cy="252" r="3.5" fill="#1E293B"/>' +
    /* corchetes de enfoque sobre el candado */
    '<path d="M216 232 V210 H238" fill="none" stroke="' + TEAL + '" stroke-width="4"/>' +
    '<path d="M264 210 H286 V232" fill="none" stroke="' + TEAL + '" stroke-width="4"/>' +
    '<path d="M286 260 V282 H264" fill="none" stroke="' + TEAL + '" stroke-width="4"/>' +
    '<path d="M238 282 H216 V260" fill="none" stroke="' + TEAL + '" stroke-width="4"/>' +
    '</g>' +
    /* chip + insignias 1 y 2 (cuántas tomas) */
    '<rect x="470" y="64" width="256" height="48" rx="24" fill="#FFFFFF" stroke="' + AZUL + '" stroke-width="3"/>' +
    '<text x="598" y="95" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="20" font-weight="bold" fill="' + AZUL + '">Cerrada · 2 tomas</text>' +
    '<g class="wt10-a"><circle cx="450" cy="318" r="28" fill="' + AZUL + '"/>' +
    '<text x="450" y="329" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="28" font-weight="bold" fill="#FFFFFF">1</text></g>' +
    '<g class="wt10-b"><circle cx="540" cy="318" r="28" fill="' + AZUL + '"/>' +
    '<text x="540" y="329" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="28" font-weight="bold" fill="#FFFFFF">2</text></g>' +
    '<text x="450" y="374" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="17" font-weight="bold" fill="#475569">completa</text>' +
    '<text x="540" y="374" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="17" font-weight="bold" fill="#475569">candado</text>'
  );

  /* ============================================================
     s11 · Afuera — 2 videos caminando (técnico camina + contador 10)
     ============================================================ */
  st.s11 = escena(
    ST_WALK +
    '<style>.wt11-w{animation:wt11w 9s ease-in-out infinite}@keyframes wt11w{0%,10%{transform:translateX(0)}55%,70%{transform:translateX(360px)}100%{transform:translateX(0)}}</style>' +
    piso(330) + pared(240) +
    '<line x1="50" y1="368" x2="750" y2="368" stroke="' + TEAL + '" stroke-width="5" stroke-dasharray="16 14"/>' +
    '<g class="wt11-w">' + persona(90,208,{cel:1,walk:1}) + '</g>' +
    contador(660,70) +
    '<polygon points="648,252 716,286 716,366 648,332" fill="#FFFFFF" stroke="' + AZUL + '" stroke-width="3"/>' +
    '<g transform="translate(666 272) skewY(26.565)"><rect x="0" y="0" width="40" height="78" fill="#CBD5E1" stroke="#94A3B8" stroke-width="2"/><circle cx="7" cy="40" r="3" fill="#334155"/></g>'
  );

  /* ============================================================
     s12 · Adentro — 2 fotos abiertas (interior + luz encendida)
     ============================================================ */
  st.s12 = escena(
    ST_SYS +
    '<style>.wt12-a{animation:wt12a 2.4s ease-in-out infinite}@keyframes wt12a{0%,100%{opacity:1}50%{opacity:.12}}' +
    '.wt12-b{animation:wt12b 2.4s ease-in-out infinite}@keyframes wt12b{0%,100%{opacity:.12}50%{opacity:1}}' +
    '.wt12-l{animation:wt12l 2s ease-in-out infinite}@keyframes wt12l{0%,100%{opacity:.4}50%{opacity:1}}</style>' +
    piso(320) + pared(230) +
    '<polygon points="80,74 370,219 370,352 80,207" fill="#FFFFFF" stroke="' + AZUL + '" stroke-width="4"/>' +
    '<g transform="translate(122 150) scale(0.30)">' + sistema(0,0,1,0) + '</g>' +
    '<polygon points="452,74 712,204 712,352 452,222" fill="#FFFFFF" stroke="' + AZUL + '" stroke-width="4" opacity=".65"/>' +
    '<g transform="translate(492 150) scale(0.30)" opacity=".85">' + gabinete(0,40) + '</g>' +
    '<g class="wt12-a"><polygon points="130,160 330,260 330,312 130,212" fill="' + TEAL + '" opacity=".4"/></g>' +
    '<g class="wt12-b"><polygon points="500,160 672,246 672,306 500,220" fill="' + TEAL + '" opacity=".4"/></g>' +
    '<g class="wt12-l"><circle cx="700" cy="80" r="17" fill="#FFD166"/>' +
    '<path d="M700 56 v-12 M679 66 l-9 -9 M721 66 l9 -9 M672 84 h-12 M728 84 h12" stroke="#FFD166" stroke-width="4" stroke-linecap="round"/></g>'
  );

  /* ============================================================
     s13 · Adentro — conexiones agua + luz (etiqueta AGUA + LUZ)
     ============================================================ */
  st.s13 = escena(
    '<style>.wt13-d{animation:wt13d 1.4s ease-in infinite}@keyframes wt13d{0%{transform:translateY(0);opacity:0}25%{opacity:1}100%{transform:translateY(56px);opacity:0}}' +
    '.wt13-l{animation:wt12l 2s ease-in-out infinite}@keyframes wt12l{0%,100%{opacity:.4}50%{opacity:1}}</style>' +
    piso(384) + pared(240) +
    '<rect x="308" y="16" width="184" height="40" rx="20" fill="' + TEAL + '"/>' +
    '<text x="400" y="43" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="19" font-weight="bold" fill="#FFFFFF">AGUA + LUZ</text>' +
    /* panel AGUA: tubo + válvula + gotas cayendo a un pequeño tanque */
    '<rect x="60" y="88" width="314" height="264" rx="10" fill="#FFFFFF" stroke="' + AZUL + '" stroke-width="3.5"/>' +
    '<rect x="96" y="140" width="200" height="18" rx="9" fill="#CBD5E1"/>' +
    '<rect x="100" y="144" width="192" height="10" rx="5" fill="#F1F5F9"/>' +
    '<circle cx="196" cy="149" r="14" fill="#CBD5E1" stroke="#94A3B8" stroke-width="3"/>' +
    '<line x1="196" y1="149" x2="214" y2="133" stroke="#64748B" stroke-width="5" stroke-linecap="round"/>' +
    '<ellipse class="wt13-d" cx="176" cy="176" rx="5" ry="8" fill="' + AZUL_V + '"/>' +
    '<ellipse class="wt13-d" cx="216" cy="176" rx="5" ry="8" fill="' + AZUL_V + '" style="animation-delay:-.5s"/>' +
    '<ellipse class="wt13-d" cx="196" cy="176" rx="4" ry="6" fill="' + TEAL_V + '" style="animation-delay:-.9s"/>' +
    '<g transform="translate(130 224)">' + cyl(60,0,34,66,{t:'#FFFFFF',m:'#E9EEF4',l:'#C7D2DF',st:'#B9C6D6',ribs:1}) + '</g>' +
    /* panel LUZ: tablero con switch y lámpara encendida */
    '<rect x="426" y="88" width="314" height="264" rx="10" fill="#FFFFFF" stroke="' + AZUL + '" stroke-width="3.5"/>' +
    '<rect x="466" y="130" width="120" height="150" rx="8" fill="#0F172A"/>' +
    '<rect x="476" y="140" width="100" height="70" rx="5" fill="#123B63"/>' +
    '<rect x="490" y="228" width="24" height="34" rx="5" fill="#CBD5E1"/>' +
    '<circle cx="502" cy="238" r="4" fill="' + VERDE + '" class="wt-gl"/>' +
    '<rect x="530" y="228" width="24" height="34" rx="5" fill="#CBD5E1"/>' +
    '<circle cx="542" cy="238" r="4" fill="' + ROJO + '" opacity=".85"/>' +
    '<g class="wt13-l"><circle cx="650" cy="160" r="20" fill="#FFD166"/>' +
    '<path d="M650 132 v-13 M626 143 l-10 -10 M674 143 l10 -10 M618 166 h-13 M682 166 h13" stroke="#FFD166" stroke-width="4.5" stroke-linecap="round"/></g>' +
    '<path d="M586 230 q30 24 44 -8" stroke="#94A3B8" stroke-width="4" fill="none" stroke-linecap="round"/>'
  );

  /* ============================================================
     s14 · Adentro — 10 pasos (técnico camina hacia el equipo)
     ============================================================ */
  st.s14 = escena(
    ST_WALK + ST_SYS +
    '<style>.wt14-w{animation:wt14w 10s ease-in-out infinite}@keyframes wt14w{0%,8%{transform:translateX(0)}58%,72%{transform:translateX(330px)}100%{transform:translateX(0)}}</style>' +
    piso(306) + pared(212) +
    '<g transform="translate(512 258) scale(0.42)">' + sistema(0,0,1,1) + '</g>' +
    '<line x1="50" y1="372" x2="500" y2="372" stroke="' + TEAL + '" stroke-width="5" stroke-dasharray="16 14"/>' +
    '<g class="wt14-w">' + persona(80,212,{cel:1,walk:1}) + '</g>' +
    contador(390,58)
  );

  /* ============================================================
     s15 · FASE DESPUÉS — purificador listo, agua fluyendo
     ============================================================ */
  st.s15 = escena(
    ST_SYS +
    '<style>.wt15-g{animation:wt15g 1.8s ease-in-out infinite}@keyframes wt15g{0%,100%{opacity:.6}50%{opacity:1}}' +
    '.wt15-b{animation:wt15b 2.4s ease-in-out infinite alternate}@keyframes wt15b{from{transform:translateY(0)}to{transform:translateY(-6px)}}</style>' +
    piso(386) +
    '<ellipse class="wt15-g" cx="400" cy="240" rx="330" ry="140" fill="#FFFFFF" opacity="0.5"/>' +
    '<g class="wt15-b"><g transform="translate(190 92) scale(1.05)">' + sistema(0,0,1,1) + '</g></g>' +
    '<g class="wt15-g">' + check(714,168,26,VERDE,6) + '</g>'
  );

  /* ============================================================
     s16 · Repite Antes/Después — antes punteado vs después con equipo
     ============================================================ */
  st.s16 = escena(
    ST_SYS +
    '<style>.wt16-p{animation:wt08p 2.4s ease-in-out infinite}@keyframes wt08p{0%,100%{opacity:.85}50%{opacity:.3}}</style>' +
    piso(344) +
    /* ANTES: silueta punteada vacía */
    '<g class="wt16-p" fill="none" stroke="' + AZUL + '" stroke-width="3" stroke-dasharray="9 7">' +
    '<polygon points="90,150 250,232 165,274 5,192"/>' +
    '<line x1="90" y1="150" x2="90" y2="282"/>' +
    '<line x1="250" y1="232" x2="250" y2="364"/>' +
    '<line x1="165" y1="274" x2="165" y2="406"/>' +
    '<line x1="5" y1="192" x2="5" y2="324"/>' +
    '<line x1="90" y1="282" x2="250" y2="364"/>' +
    '<line x1="90" y1="282" x2="5" y2="324"/>' +
    '<line x1="250" y1="364" x2="165" y2="406"/>' +
    '<ellipse cx="160" cy="330" rx="52" ry="20"/>' +
    '</g>' +
    /* DESPUÉS: equipo completo funcionando */
    '<g transform="translate(380 230) scale(0.68)">' + sistema(0,0,1,1) + '</g>' +
    '<polygon points="330,300 300,286 300,296 300,306" fill="' + TEAL + '"/>' +
    '<polygon points="330,300 300,314 300,304 300,294" fill="' + TEAL + '"/>'
  );

  /* ============================================================
     s17 · Tomas de cerca — 3 recuadros: tanques+filtros /
     ósmosis (manómetros y rotámetros) / tablero
     ============================================================ */
  st.s17 = escena(
    ST_SYS +
    '<style>.wt17-p{animation:wt17p 2s ease-in-out infinite}@keyframes wt17p{0%,100%{opacity:.35}50%{opacity:1}}</style>' +
    piso(420) +
    /* recuadro 1: tanques + filtros */
    '<g><polygon points="14,40 258,162 258,416 14,294" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>' +
    '<g transform="translate(30 100)">' + cyl(80,20,42,140,{t:'#FFFFFF',m:'#E9EEF4',l:'#C7D2DF',st:'#B9C6D6',ribs:1}) + cyl(80,8,15,10,{t:'#F1F5F9',m:'#AEBDCB',l:'#93A5B5'}) + '</g>' +
    '<g transform="translate(140 190)">' + filtro(40,0) + '</g>' +
    '<g transform="translate(178 168)">' + filtro(40,0) + '</g>' +
    '<rect class="wt17-p" x="34" y="70" width="60" height="20" rx="10" fill="' + TEAL + '" opacity=".85"/></g>' +
    /* recuadro 2: gabinete de ósmosis (manómetros + rotámetros) */
    '<g><polygon points="282,40 526,162 526,416 282,294" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>' +
    '<g transform="translate(306 92) skewY(26.565)">' +
    '<rect x="0" y="0" width="184" height="210" rx="8" fill="#0F172A" stroke="' + AZUL + '" stroke-width="2.5"/>' +
    '<rect x="8" y="8" width="168" height="194" rx="5" fill="#143A63"/>' +
    mano(46,54,19,'wt-nd') + mano(94,54,19,'wt-nd2') + mano(142,54,19,'wt-nd') +
    rota(30,104) + rota(56,104) +
    '<rect x="96" y="108" width="62" height="40" rx="4" fill="#06283D" stroke="' + TEAL_V + '" stroke-width="2"/>' +
    '<circle cx="110" cy="128" r="6" fill="' + TEAL_V + '" class="wt-dp"/>' +
    '<rect x="124" y="118" width="26" height="5" rx="2.5" fill="#0E7490"/>' +
    '<rect x="124" y="130" width="18" height="5" rx="2.5" fill="#0E7490"/>' +
    '<ellipse cx="56" cy="178" rx="13" ry="9" fill="#CBD5E1" stroke="#94A3B8" stroke-width="2.5"/>' +
    '<ellipse cx="118" cy="178" rx="13" ry="9" fill="#CBD5E1" stroke="#94A3B8" stroke-width="2.5"/>' +
    '</g>' +
    '<rect class="wt17-p" x="302" y="70" width="60" height="20" rx="10" fill="' + TEAL + '" opacity=".85"/></g>' +
    /* recuadro 3: tablero de control */
    '<g><polygon points="550,40 794,162 794,416 550,294" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>' +
    '<g transform="translate(586 108) skewY(26.565)">' +
    '<rect x="0" y="0" width="164" height="170" rx="8" fill="#22304A" stroke="' + AZUL + '" stroke-width="2.5"/>' +
    '<rect x="12" y="12" width="140" height="64" rx="5" fill="#0F172A"/>' +
    '<rect x="20" y="20" width="124" height="48" rx="4" fill="#123B63"/>' +
    '<line x1="28" y1="34" x2="110" y2="42" stroke="#2DD4BF" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>' +
    '<line x1="28" y1="50" x2="88" y2="56" stroke="#0E7490" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>' +
    '<circle cx="30" cy="104" r="10" fill="' + VERDE + '" class="wt-gl"/>' +
    '<circle cx="62" cy="104" r="10" fill="' + ROJO + '" opacity=".85"/>' +
    '<circle cx="94" cy="104" r="10" fill="' + TEAL_V + '" class="wt-dp"/>' +
    '<rect x="118" y="92" width="16" height="26" rx="3" fill="#CBD5E1" stroke="#94A3B8" stroke-width="2"/>' +
    '<rect x="20" y="130" width="52" height="16" rx="4" fill="#94A3B8"/>' +
    '<rect x="84" y="130" width="52" height="16" rx="4" fill="#94A3B8"/>' +
    '</g>' +
    '<rect class="wt17-p" x="570" y="70" width="60" height="20" rx="10" fill="' + TEAL + '" opacity=".85"/></g>'
  );

  /* ============================================================
     s20 · Video 360° — giro con cronómetro (360°)
     ============================================================ */
  st.s20 = escena(
    ST_SYS +
    '<style>.wt20-r{transform-box:fill-box;transform-origin:center;animation:wt20s 8s linear infinite}@keyframes wt20s{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}' +
    '.wt20-t{animation:wt20t 8s linear infinite}@keyframes wt20t{from{stroke-dashoffset:742}to{stroke-dashoffset:0}}</style>' +
    piso(360) +
    /* anillos del giro (detrás del sistema) */
    '<circle cx="400" cy="256" r="118" fill="none" stroke="' + TEAL + '" stroke-width="3" stroke-dasharray="10 10" opacity=".4"/>' +
    '<circle cx="400" cy="256" r="132" fill="none" stroke="' + AZUL + '" stroke-width="20" stroke-dasharray="3 8" opacity=".18"/>' +
    /* sistema mini al centro del giro */
    '<g transform="translate(331 218) scale(0.34)">' + sistema(0,0,1,1) + '</g>' +
    /* cronómetro: anillo de progreso */
    '<circle class="wt20-t" cx="400" cy="256" r="118" fill="none" stroke="' + TEAL + '" stroke-width="12" stroke-dasharray="742" stroke-dashoffset="742" transform="rotate(-90 400 256)" stroke-linecap="round"/>' +
    /* flecha orbital (con brazo invisible para pivote centrado) */
    '<g transform="translate(400 256)"><g class="wt20-r">' +
    '<polygon points="-9,-124 9,-124 0,-100" fill="' + TEAL + '"/>' +
    '<line x1="0" y1="-118" x2="0" y2="118" stroke="none"/>' +
    '</g></g>' +
    /* etiqueta 360° + botón de cronómetro */
    '<rect x="332" y="52" width="136" height="44" rx="22" fill="#FFFFFF" stroke="' + AZUL + '" stroke-width="3"/>' +
    '<text x="400" y="82" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="26" font-weight="bold" fill="' + AZUL + '">360&#176;</text>' +
    '<g><circle cx="296" cy="74" r="19" fill="#FFFFFF" stroke="' + AZUL + '" stroke-width="3"/>' +
    '<rect x="290" y="48" width="12" height="7" rx="2" fill="' + AZUL + '"/>' +
    '<g class="wt20-r"><line x1="296" y1="74" x2="296" y2="60" stroke="' + ROJO + '" stroke-width="3.5" stroke-linecap="round"/>' +
    '<line x1="296" y1="74" x2="296" y2="88" stroke="none"/></g></g>'
  );

  /* ============================================================
     s21 · Entrevista — técnico + cliente a 1.5 pasos
     ============================================================ */
  st.s21 = escena(
    '<style>.wt21-b{animation:wt06b 2.4s ease-in-out infinite}@keyframes wt06b{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}</style>' +
    piso(392) +
    '<g transform="translate(140 116)">' + persona(0,0,{cel:1}) + '</g>' +
    '<g class="wt21-b" transform="translate(430 116)">' + persona(0,0,{cli:1}) + '</g>' +
    '<line x1="352" y1="268" x2="424" y2="268" stroke="' + TEAL + '" stroke-width="4" stroke-dasharray="7 7"/>' +
    '<line x1="352" y1="260" x2="352" y2="276" stroke="' + TEAL + '" stroke-width="4" stroke-linecap="round"/>' +
    '<line x1="424" y1="260" x2="424" y2="276" stroke="' + TEAL + '" stroke-width="4" stroke-linecap="round"/>' +
    '<text x="388" y="246" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="17" font-weight="bold" fill="' + AZUL + '">1.5 pasos</text>'
  );

  /* ============================================================
     s22 · Preguntas 1 de 2 — bocadillos de diálogo
     ============================================================ */
  st.s22 = escena(
    '<style>.wt22-a{animation:wt22a 1.4s ease-in-out infinite}@keyframes wt22a{0%,100%{opacity:.25}50%{opacity:1}}</style>' +
    '<rect width="800" height="450" fill="' + BG + '"/>' +
    piso(330) + pared(230) +
    '<g transform="translate(60 150) scale(0.78)">' + persona(0,0,{cel:1}) + '</g>' +
    '<g transform="translate(560 150) scale(0.78)">' + persona(0,0,{cli:1}) + '</g>' +
    '<g class="wt22-a"><polygon points="140,84 460,84 440,178 160,178" fill="#FFFFFF" stroke="' + AZUL + '" stroke-width="3"/>' +
    '<polygon points="200,178 232,178 208,206" fill="#FFFFFF" stroke="' + AZUL + '" stroke-width="3"/>' +
    '<line x1="176" y1="112" x2="424" y2="112" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="176" y1="140" x2="392" y2="140" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="176" y1="162" x2="350" y2="162" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/></g>' +
    '<g class="wt22-a" style="animation-delay:-.7s"><polygon points="360,214 660,214 640,300 380,300" fill="#FFFFFF" stroke="' + AZUL + '" stroke-width="3"/>' +
    '<polygon points="600,300 568,300 592,326" fill="#FFFFFF" stroke="' + AZUL + '" stroke-width="3"/>' +
    '<line x1="396" y1="240" x2="624" y2="240" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="396" y1="266" x2="584" y2="266" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="396" y1="286" x2="540" y2="286" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/></g>'
  );

  /* ============================================================
     s23 · Preguntas 2 de 2 — el cliente habla
     ============================================================ */
  st.s23 = escena(
    '<style>.wt23-a{animation:wt22a 1.2s ease-in-out infinite}@keyframes wt22a{0%,100%{opacity:.25}50%{opacity:1}}</style>' +
    '<rect width="800" height="450" fill="' + BG + '"/>' +
    piso(392) +
    '<g transform="translate(150 120)">' + persona(0,0,{cel:1}) + '</g>' +
    '<g transform="translate(430 120)">' + persona(0,0,{cli:1}) + '</g>' +
    '<g class="wt23-a"><polygon points="500,96 736,96 716,190 520,190" fill="#FFFFFF" stroke="' + AZUL + '" stroke-width="3"/>' +
    '<polygon points="560,190 592,190 568,218" fill="#FFFFFF" stroke="' + AZUL + '" stroke-width="3"/>' +
    '<line x1="532" y1="124" x2="704" y2="124" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="532" y1="152" x2="668" y2="152" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="532" y1="174" x2="620" y2="174" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/></g>' +
    '<circle cx="526" cy="76" r="6" fill="' + TEAL + '"/>' +
    '<circle cx="548" cy="64" r="4.5" fill="' + TEAL + '" opacity=".7"/>' +
    '<circle cx="566" cy="52" r="3.5" fill="' + TEAL + '" opacity=".45"/>'
  );

  /* ============================================================
     s24 · Checklist — cuadros tachados (palomitas apareciendo)
     ============================================================ */
  st.s24 = escena(
    '<style>.wt24-c{transform-box:fill-box;transform-origin:center;animation:wt24c 3.2s ease-in-out infinite}@keyframes wt24c{0%,8%{opacity:0;transform:scale(.2)}18%,82%{opacity:1;transform:scale(1)}92%,100%{opacity:0;transform:scale(.2)}}' +
    '.wt24-p{transform-box:fill-box;transform-origin:center;animation:wt24p 2.6s ease-in-out infinite}@keyframes wt24p{0%,35%{opacity:0;transform:scale(.3)}50%,85%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.3)}}</style>' +
    piso(392) + pared(240) +
    '<rect x="150" y="48" width="500" height="324" rx="10" fill="#FFFFFF" stroke="' + AZUL + '" stroke-width="4"/>' +
    '<path d="M150 58 q0 -10 10 -10 h480 q10 0 10 10 v34 h-500 Z" fill="' + TEAL + '"/>' +
    (function(){
      var s = '';
      var ys = [138,183,228,273,318];
      for(var i=0;i<5;i++){
        var y = ys[i];
        s += '<rect x="192" y="' + (y-14) + '" width="28" height="28" rx="6" fill="#FFFFFF" stroke="#64748B" stroke-width="2.5"/>';
        s += '<g class="wt24-c" style="animation-delay:-' + (i*0.55) + 's"><path d="M' + (198) + ' ' + (y) + ' l7 8 l14 -17" stroke="' + VERDE + '" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>';
        s += '<line x1="242" y1="' + y + '" x2="606" y2="' + y + '" stroke="#CBD5E1" stroke-width="9" stroke-linecap="round"/>';
      }
      return s;
    })() +
    '<g class="wt24-p">' + check(596,96,26,VERDE,6) + '</g>'
  );

  /* ============================================================
     s25 · Entrega — celular + documento enviado
     ============================================================ */
  st.s25 = escena(
    '<style>.wt25-s{animation:wt25s 2.2s ease-in-out infinite}@keyframes wt25s{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}' +
    '.wt25-f{animation:wtFw 1.1s linear infinite}@keyframes wtFw{to{stroke-dashoffset:-36}}</style>' +
    piso(392) + pared(240) +
    '<g class="wt25-s">' + celularV(150,80,0.82) + '</g>' +
    /* documento */
    '<polygon points="470,120 668,120 668,330 470,330" fill="#FFFFFF" stroke="' + AZUL + '" stroke-width="4"/>' +
    '<polygon points="608,120 668,120 668,180" fill="#DCEBFF" stroke="' + AZUL + '" stroke-width="3"/>' +
    '<line x1="500" y1="200" x2="636" y2="200" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="500" y1="234" x2="636" y2="234" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="500" y1="268" x2="600" y2="268" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    check(632,300,20,VERDE,4.5) +
    /* envío: flecha punteada del celular al documento */
    '<line x1="292" y1="200" x2="446" y2="200" stroke="' + TEAL + '" stroke-width="5" stroke-dasharray="12 10" class="wt25-f"/>' +
    '<polygon points="462,200 436,188 436,212" fill="' + TEAL + '"/>'
  );

  return st;
})();

/* Escenas Ice Supply — estilo isométrico 30° (corrida M)
   Convención: proyección isométrica (eje x → (1, 0.5), eje y → (-1, 0.5), eje z hacia arriba).
   Cada caja: cara superior CLARA + 2 caras laterales con 2 tonos + sombra proyectada en el piso.
   Ayudantes que devuelven SVG reutilizable (las escenas los reutilizan via <g transform>). */
window.ICE_ESCENAS = (function(){
  "use strict";

  var T_TOP = "#C4D8F2";   // cara superior clara (acero)
  var T_RGT = "#7E9CD4";   // cara frontal (tono medio)
  var T_LFT = "#4E6FA0";   // cara izquierda (más oscura)
  var AZUL = "#003179";
  var AZUL_V = "#003DA5";
  var TEAL = "#14B8A6";
  var TEAL_V = "#2DD4BF";
  var VERDE = "#1FA34C";
  var ROJO = "#E03E3E";
  var HIELO = "#BFE8F5";
  var HIELO2 = "#8FD8F0";
  var AGUA = "#38BDF8";
  var FLOOR_C = "#D8E0EA";
  var FLOOR_E = "#C3CEDB";
  var WALL_C = "#E7ECF3";
  var WALL_E = "#DDE5F0";
  var BG = "#EDF2F7";
  var OSC = "#0F172A";
  var OSC2 = "#1E293B";
  var OSC3 = "#22344E";

  /* ---------- utilidades básicas ---------- */
  function poly(pts){ return pts.join(' '); }
  function escena(extra){
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450">' + extra + '</svg>';
  }
  function style(s){ return '<style>' + s + '</style>'; }

  /* ---------- piso genérico (franja isométrica) ---------- */
  function piso(y){
    return '<rect width="800" height="450" fill="' + BG + '"/>' +
      '<polygon points="0,' + y + ' 800,' + y + ' 800,' + (y+110) + ' 0,' + (y+110) + '" fill="' + FLOOR_C + '"/>' +
      '<line x1="0" y1="' + y + '" x2="800" y2="' + y + '" stroke="' + FLOOR_E + '" stroke-width="3"/>';
  }

  /* ---------- pared genérica de interiores (dos planos) ---------- */
  function pared(v){
    return '<polygon points="0,' + v + ' 800,' + v + ' 600,' + (v-230) + ' 0,' + (v-230) + '" fill="' + WALL_E + '"/>' +
      '<polygon points="0,0 800,0 800,' + v + ' 0,' + v + '" fill="' + WALL_C + '"/>' +
      '<line x1="0" y1="' + v + '" x2="800" y2="' + v + '" stroke="#C9D4E3" stroke-width="3"/>';
  }

  /* ---------- caja isométrica genérica ---------- */
  function caja(ox,oy,wx,wy,wz,cT,cR,cL){
    var px=[ox+wx,oy+wx*0.5], pz=[ox,oy+wz], py=[ox-wy,oy+wy*0.5];
    var pxz=[ox+wx,oy+wx*0.5+wz], pyz=[ox-wy,oy+wy*0.5+wz], pxy=[ox+wx-wy,oy+wx*0.5+wy*0.5];
    return '<polygon points="'+poly([py,[ox,oy],pz,pyz])+'" fill="'+cL+'"/>' +
           '<polygon points="'+poly([[ox,oy],px,pxz,pz])+'" fill="'+cR+'"/>' +
           '<polygon points="'+poly([[ox,oy],px,pxy,py])+'" fill="'+cT+'"/>';
  }

  /* cuadrilátero sobre una cara frontal (dir A = (wx, wx*0.5), dir B = (0, wz)) */
  function fq(ox,oy,wx,wz,a1,b1,a2,b2){
    var p1=[ox+a1*wx, oy+a1*wx*0.5+b1*wz];
    var p2=[ox+a2*wx, oy+a2*wx*0.5+b1*wz];
    var p3=[ox+a2*wx, oy+a2*wx*0.5+b2*wz];
    var p4=[ox+a1*wx, oy+a1*wx*0.5+b2*wz];
    return poly([p1,p2,p3,p4]);
  }

  /* gema de hielo (rombo plano, para relleno de depósito) */
  function gema(x,y,r,c){
    return '<polygon points="'+x+','+(y-r*0.55)+' '+(x+r)+','+y+' '+x+','+(y+r*0.55)+' '+(x-r)+','+y+'" fill="'+(c||HIELO)+'" stroke="'+HIELO2+'" stroke-width="1.5"/>';
  }

  /* cubo isométrico de hielo (top-center en x,y; r = semi-ancho) */
  function cubo(x,y,r){
    var h = r*0.95;
    return '<polygon points="'+(x-r)+','+(y+r*0.5)+' '+x+','+(y+r)+' '+x+','+(y+r+h)+' '+(x-r)+','+(y+r*0.5+h)+'" fill="#5FA8CC"/>' +
           '<polygon points="'+x+','+(y+r)+' '+(x+r)+','+(y+r*0.5)+' '+(x+r)+','+(y+r*0.5+h)+' '+x+','+(y+r+h)+'" fill="'+HIELO2+'"/>' +
           '<polygon points="'+x+','+y+' '+(x+r)+','+(y+r*0.5)+' '+x+','+(y+r)+' '+(x-r)+','+(y+r*0.5)+'" fill="'+HIELO+'"/>';
  }

  /* ---------- FABRICADORA DE HIELO isométrica ----------
     CABEZA arriba + PANEL DE CONTROL (pantalla y botones) + REJILLA
     + SALIDA DEL HIELO + DEPÓSITO con PUERTA (hielo visible dentro) + patas + sombra.
     ox,oy = esquina superior-frontal del depósito. Opciones: {cerrada:true} */
  function fabricadora(ox,oy,o){
    o = o || {};
    var hx = ox+20, hy = oy-92; /* esquina sup-frontal de la cabeza */
    var s = '';
    /* sombra proyectada (huella en el piso) */
    s += '<polygon points="'+poly([[ox,oy+150],[ox+210,oy+255],[ox+115,oy+302],[ox-95,oy+197]])+'" fill="'+OSC2+'" opacity="0.14"/>';
    /* patas */
    s += pataF(ox+0.10*210, oy+0.10*105+150);
    s += pataF(ox+0.84*210, oy+0.84*105+150);
    s += pataL(ox-33, oy+167);
    /* depósito */
    s += caja(ox,oy,210,95,150,T_TOP,T_RGT,T_LFT);
    /* ranuras verticales en cara izquierda del depósito */
    s += '<line x1="'+(ox-30)+'" y1="'+(oy+165)+'" x2="'+(ox-30)+'" y2="'+(oy+296)+'" stroke="#3D5A85" stroke-width="4" opacity="0.55"/>';
    s += '<line x1="'+(ox-58)+'" y1="'+(oy+179)+'" x2="'+(ox-58)+'" y2="'+(oy+282)+'" stroke="#3D5A85" stroke-width="4" opacity="0.55"/>';
    /* SALIDA DEL HIELO (ranura oscura bajo la cabeza) */
    s += '<polygon points="'+fq(ox,oy,210,150,0.34,0.02,0.64,0.13)+'" fill="'+OSC+'"/>';
    s += '<polygon points="'+fq(ox,oy,210,150,0.38,0.05,0.60,0.10)+'" fill="'+OSC3+'"/>';
    s += gema(ox+0.44*210, oy+0.44*105+0.075*150, 5);
    s += gema(ox+0.56*210, oy+0.56*105+0.08*150, 4);
    /* PUERTA del depósito */
    s += '<polygon points="'+fq(ox,oy,210,150,0.05,0.18,0.95,0.96)+'" fill="#8FA6C8" stroke="'+AZUL+'" stroke-width="2.5"/>';
    if(o.cerrada){
      s += '<polygon points="'+fq(ox,oy,210,150,0.09,0.24,0.91,0.90)+'" fill="'+T_RGT+'"/>';
      s += '<polygon points="'+fq(ox,oy,210,150,0.16,0.40,0.84,0.43)+'" fill="'+T_LFT+'" opacity="0.6"/>';
      s += '<polygon points="'+fq(ox,oy,210,150,0.16,0.53,0.84,0.56)+'" fill="'+T_LFT+'" opacity="0.6"/>';
      s += '<polygon points="'+fq(ox,oy,210,150,0.16,0.66,0.84,0.69)+'" fill="'+T_LFT+'" opacity="0.6"/>';
    } else {
      s += '<polygon points="'+fq(ox,oy,210,150,0.09,0.24,0.91,0.90)+'" fill="'+OSC3+'"/>';
      var pos = [[0.18,0.34,11],[0.30,0.30,12],[0.42,0.37,11],[0.55,0.32,12],[0.67,0.38,11],
                 [0.24,0.52,12],[0.38,0.55,11],[0.52,0.50,12],[0.66,0.57,11],
                 [0.30,0.72,11],[0.46,0.70,12],[0.60,0.74,11]];
      for (var i=0;i<pos.length;i++){
        s += gema(ox+pos[i][0]*210, oy+pos[i][0]*105+pos[i][1]*150, pos[i][2]);
      }
    }
    /* tirador */
    s += '<polygon points="'+fq(ox,oy,210,150,0.87,0.42,0.91,0.62)+'" fill="'+OSC+'"/>';
    /* CABEZA superior */
    s += caja(hx,hy,168,82,96,T_TOP,T_RGT,T_LFT);
    /* banda oscura inferior de la cabeza */
    s += '<polygon points="'+fq(hx,hy,168,96,0,0.93,1,1)+'" fill="'+OSC3+'"/>';
    /* REJILLA (louvres, mitad izquierda de la cara frontal de la cabeza) */
    for (var g=0; g<4; g++){
      var b = 0.55 + g*0.09;
      s += '<polygon points="'+fq(hx,hy,168,96,0.06,b,0.46,b+0.05)+'" fill="'+OSC3+'"/>';
    }
    /* PANEL DE CONTROL: marco + pantalla + botones */
    s += '<polygon points="'+fq(hx,hy,168,96,0.52,0.10,0.94,0.40)+'" fill="'+OSC3+'"/>';
    s += '<polygon points="'+fq(hx,hy,168,96,0.56,0.15,0.90,0.30)+'" fill="'+OSC+'"/>';
    s += '<polygon points="'+fq(hx,hy,168,96,0.58,0.18,0.78,0.26)+'" fill="'+TEAL+'" opacity="0.85"/>';
    s += '<circle cx="'+(hx+0.80*168)+'" cy="'+(hy+0.80*84+0.345*96)+'" r="4.5" fill="'+TEAL_V+'"/>';
    s += '<circle cx="'+(hx+0.87*168)+'" cy="'+(hy+0.87*84+0.345*96)+'" r="4.5" fill="#E8EEF7"/>';
    return s;
  }
  function pataF(x,y){
    return '<polygon points="'+x+','+(y-2)+' '+(x+18)+','+(y+7)+' '+(x+18)+','+(y+24)+' '+x+','+(y+15)+'" fill="'+OSC3+'"/>' +
           '<ellipse cx="'+(x+9)+'" cy="'+(y+27)+'" rx="13" ry="4.5" fill="'+OSC+'"/>';
  }
  function pataL(x,y){
    return '<polygon points="'+x+','+y+' '+(x-14)+','+(y+7)+' '+(x-14)+','+(y+22)+' '+x+','+(y+15)+'" fill="#1A2A44"/>';
  }
  /* máquina ya centrada, para reutilizar en escenas: fabEn(cx,cy,escala,opts) */
  function fabEn(x,y,sc,o){
    return '<g transform="translate('+x+' '+y+') scale('+sc+') translate(-399 -250)">' + fabricadora(342,145,o) + '</g>';
  }

  /* ---------- celular isométrico ---------- */
  function celular(ox, oy, s){
    s = s || 1;
    var wx=64*s, wy=12*s, wz=128*s;
    var px=[ox+wx, oy+wx*0.5];
    var pz=[ox, oy+wz];
    var py=[ox-wy, oy+wy*0.5];
    var pxz=[ox+wx, oy+wx*0.5+wz];
    var pyz=[ox-wy, oy+wy*0.5+wz];
    var pxy=[ox+wx-wy, oy+wx*0.5+wy*0.5];
    var t = '';
    t += '<polygon points="'+py+','+ox+','+oy+','+pz+','+pyz+'" fill="#3A4A63"/>';
    t += '<polygon points="'+ox+','+oy+','+px[0]+','+px[1]+','+pxz+','+pz+'" fill="#56739E"/>';
    t += '<polygon points="'+ox+','+oy+','+px[0]+','+px[1]+','+pxy+','+py+'" fill="#8FA6C8"/>';
    t += '<polygon points="'+(ox+wx*0.10)+','+(oy+wx*0.10)+' '+(ox+wx*0.90)+','+(oy+wx*0.9)+' '+(ox+wx*0.90)+','+(oy+wx*0.9+wz-8*s)+' '+(ox+wx*0.10)+','+(oy+wx*0.10+wz-8*s)+'" fill="#EAF3FF"/>';
    t += '<circle cx="'+(ox+wx*0.5)+'" cy="'+(oy+wx*0.5-4*s)+'" r="'+(5*s)+'" fill="'+TEAL+'"/>';
    t += '<ellipse cx="'+(ox+wx*0.4)+'" cy="'+(oy+wz+10)+'" rx="'+(wx*0.7)+'" ry="'+(10*s)+'" fill="'+OSC2+'" opacity="0.14"/>';
    return t;
  }

  /* ---------- técnico / cliente isométrico ----------
     walk = prefijo de clases para animar piernas (caminar); cliente = paleta clara */
  function tecnico(ox,oy,conCel,walk,cliente){
    var T1=cliente?"#C9B28C":"#6E8AA8", T2=cliente?"#A88F66":"#4E6A8C", T3=cliente?"#DCC79F":"#86A2C4";
    var L1=cliente?"#8A7355":"#47617F", L2=cliente?"#9C8460":"#5A7698";
    var H1=cliente?"#D9CDBA":"#86A2C4", H2=cliente?"#BCAE97":"#6E8AA8", H3=cliente?"#EAE0D0":"#A5BBD8";
    var t = '';
    t += '<ellipse cx="'+(ox+34)+'" cy="'+(oy+152)+'" rx="70" ry="15" fill="'+OSC2+'" opacity="0.14"/>';
    var legA = '<polygon points="'+(ox+22)+','+(oy+86)+' '+(ox+52)+','+(oy+98)+' '+(ox+52)+','+(oy+146)+' '+(ox+22)+','+(oy+134)+'" fill="'+L1+'"/>';
    var legB = '<polygon points="'+(ox+54)+','+(oy+98)+' '+(ox+84)+','+(oy+86)+' '+(ox+84)+','+(oy+118)+' '+(ox+54)+','+(oy+130)+'" fill="'+L2+'"/>';
    if(walk){
      t += '<g class="'+walk+'-la">'+legA+'</g>';
      t += '<g class="'+walk+'-lb">'+legB+'</g>';
    } else {
      t += legA + legB;
    }
    t += '<polygon points="'+(ox+14)+','+(oy+14)+' '+(ox+80)+','+(oy+0)+' '+(ox+80)+','+(oy+88)+' '+(ox+14)+','+(oy+104)+'" fill="'+T1+'"/>';
    t += '<polygon points="'+(ox+14)+','+(oy+14)+' '+(ox-10)+','+(oy+26)+' '+(ox-10)+','+(oy+114)+' '+(ox+14)+','+(oy+104)+'" fill="'+T2+'"/>';
    t += '<polygon points="'+(ox-10)+','+(oy+26)+' '+(ox+80)+','+(oy+0)+' '+(ox+56)+','+(oy-12)+' '+(ox-34)+','+(oy+14)+'" fill="'+T3+'"/>';
    t += '<polygon points="'+(ox+30)+','+(oy-30)+' '+(ox+62)+','+(oy-42)+' '+(ox+62)+','+(oy+2)+' '+(ox+30)+','+(oy+12)+'" fill="'+H1+'"/>';
    t += '<polygon points="'+(ox+30)+','+(oy-30)+' '+(ox+4)+','+(oy-16)+' '+(ox+4)+','+(oy+24)+' '+(ox+30)+','+(oy+12)+'" fill="'+H2+'"/>';
    t += '<polygon points="'+(ox+4)+','+(oy-16)+' '+(ox+62)+','+(oy-42)+' '+(ox+36)+','+(oy-54)+' '+(ox-22)+','+(oy-28)+'" fill="'+H3+'"/>';
    t += '<polygon points="'+(ox+14)+','+(oy+20)+' '+(ox-14)+','+(oy+30)+' '+(ox-14)+','+(oy+66)+' '+(ox+14)+','+(oy+56)+'" fill="'+T2+'"/>';
    t += '<polygon points="'+(ox+80)+','+(oy+0)+' '+(ox+104)+','+(oy+12)+' '+(ox+104)+','+(oy+46)+' '+(ox+80)+','+(oy+34)+'" fill="'+T1+'"/>';
    if(conCel){
      t += celular(ox+96, oy-8, 0.55);
    }
    return t;
  }

  /* ---------- chip de etiqueta ---------- */
  function chip(x,y,w,txt,fill){
    return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="34" rx="17" fill="'+(fill||TEAL)+'"/>' +
           '<text x="'+(x+w/2)+'" y="'+(y+23)+'" text-anchor="middle" font-family="Arial" font-size="17" font-weight="bold" fill="#FFFFFF">'+txt+'</text>';
  }

  /* ---------- esquinas de visor (marco de foto) ---------- */
  function esquinas(x,y,w,h,c){
    var k=26;
    return '<path d="M'+x+' '+(y+k)+' V'+y+' H'+(x+k)+' M'+(x+w-k)+' '+y+' H'+(x+w)+' V'+(y+k)+
           ' M'+(x+w)+' '+(y+h-k)+' V'+(y+h)+' H'+(x+w-k)+' M'+(x+k)+' '+(y+h)+' H'+x+' V'+(y+h-k)+
           '" fill="none" stroke="'+c+'" stroke-width="5" stroke-linecap="round"/>';
  }

  var st = {};

  /* ============================================================
     s01 · Portada — la fabricadora completa
     ============================================================ */
  st.s01 = escena(
    style('.is01-p{animation:is01p 1.8s ease-in-out infinite}@keyframes is01p{0%,100%{opacity:.3}50%{opacity:1}}') +
    piso(396) +
    '<circle cx="400" cy="240" r="205" fill="#F8FAFC" opacity="0.55"/>' +
    fabEn(400,238,1.12,{}) +
    '<g class="is01-p"><circle cx="612" cy="110" r="8" fill="'+TEAL_V+'"/><circle cx="170" cy="150" r="6" fill="'+TEAL+'"/><circle cx="648" cy="330" r="6" fill="'+TEAL+'"/></g>'
  );

  /* ============================================================
     s02 · Reglas de Oro — lista + fabricadora de fondo
     ============================================================ */
  st.s02 = escena(
    style('.is02-r{animation:is02r 2.4s ease-in-out infinite}@keyframes is02r{0%,100%{opacity:.35}50%{opacity:1}}') +
    piso(392) +
    fabEn(598,222,0.52,{}) +
    '<rect x="44" y="66" width="300" height="308" rx="18" fill="#FFFFFF" stroke="'+FLOOR_E+'" stroke-width="3"/>' +
    '<rect x="44" y="66" width="300" height="46" rx="18" fill="'+TEAL+'"/>' +
    '<rect x="44" y="94" width="300" height="18" fill="'+TEAL+'"/>' +
    '<rect x="70" y="80" width="180" height="14" rx="7" fill="#FFFFFF" opacity="0.9"/>' +
    (function(){
      var rows='', i;
      for(i=0;i<5;i++){
        rows += '<g class="is02-r" style="animation-delay:'+(i*0.22)+'s">' +
          '<circle cx="82" cy="'+(152+i*44)+'" r="11" fill="'+TEAL+'"/>' +
          '<path d="M77 '+(152+i*44)+' l4 5 l9 -11" stroke="#FFFFFF" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<rect x="106" y="'+(146+i*44)+'" width="'+(200-i*14)+'" height="12" rx="6" fill="#CBD5E1"/></g>';
      }
      return rows;
    })()
  );

  /* ============================================================
     s03 · Regla 1 — limpia el lente (celular + trapo)
     ============================================================ */
  st.s03 = escena(
    style('.is03-r{transform-box:fill-box;transform-origin:center;animation:is03r 1.6s ease-in-out infinite alternate}@keyframes is03r{0%{transform:translate(-24px,-8px) rotate(-10deg)}100%{transform:translate(24px,10px) rotate(8deg)}}' +
          '.is03-s{animation:is03s 1.6s ease-in-out infinite}@keyframes is03s{0%,100%{opacity:0;transform:scale(.5)}50%{opacity:1;transform:scale(1)}}') +
    piso(400) +
    chip(52,32,132,'REGLA 1',AZUL) +
    /* celular grande de frente con lente visible */
    '<g transform="translate(268 30)">' +
    '<ellipse cx="128" cy="402" rx="100" ry="16" fill="#1E293B" opacity="0.14"/>' +
    '<polygon points="250,0 264,8 264,398 250,390" fill="#3A4A63"/>' +
    '<polygon points="0,0 250,0 264,8 14,8" fill="#8FA6C8"/>' +
    '<rect x="0" y="0" width="250" height="390" rx="22" fill="#56739E"/>' +
    '<rect x="12" y="12" width="226" height="366" rx="14" fill="#0F172A"/>' +
    '<rect x="20" y="20" width="210" height="350" rx="8" fill="#EAF3FF"/>' +
    '<circle cx="125" cy="140" r="46" fill="#0F172A"/>' +
    '<circle cx="125" cy="140" r="30" fill="#22344E"/>' +
    '<circle cx="112" cy="126" r="8" fill="#EAF3FF" opacity="0.85"/>' +
    esquinas(60,76,130,130,TEAL) +
    '</g>' +
    /* trapo teal frotando el lente */
    '<g class="is03-r"><g transform="translate(390 166)">' +
    '<rect x="-36" y="-21" width="72" height="42" rx="13" fill="'+TEAL+'" stroke="'+AZUL+'" stroke-width="3"/>' +
    '<line x1="-18" y1="-9" x2="20" y2="10" stroke="#FFFFFF" stroke-width="5" opacity="0.75" stroke-linecap="round"/>' +
    '<polygon points="32,10 56,22 48,33 26,22" fill="'+TEAL_V+'"/>' +
    '</g></g>' +
    '<g class="is03-s"><polygon points="338,116 348,126 338,132 328,126" fill="'+TEAL_V+'"/></g>' +
    '<g class="is03-s" style="animation-delay:.8s"><polygon points="448,226 458,236 448,242 438,236" fill="'+TEAL_V+'"/></g>'
  );

  /* ============================================================
     s04 · Regla 2 — VERTICAL (celular recto ✔ vs girado ✖)
     ============================================================ */
  st.s04 = escena(
    style('.is04-x{animation:is04x 1s ease-in-out infinite}@keyframes is04x{0%,100%{opacity:1}50%{opacity:.15}}' +
          '.is04-sh{animation:is04sh 1.2s ease-in-out infinite}@keyframes is04sh{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}') +
    piso(392) +
    '<g transform="translate(190 96)"><g class="is04-sh">' + celular(0,0,1.4) + '</g></g>' +
    '<circle cx="178" cy="102" r="22" fill="none" stroke="'+VERDE+'" stroke-width="5"/>' +
    '<path d="M168 102 l7 8 l16 -18" stroke="'+VERDE+'" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<g transform="translate(596 158) rotate(90)">' + celular(0,0,1.4) + '</g>' +
    '<g class="is04-x"><line x1="600" y1="96" x2="640" y2="136" stroke="'+ROJO+'" stroke-width="9" stroke-linecap="round"/>' +
    '<line x1="640" y1="96" x2="600" y2="136" stroke="'+ROJO+'" stroke-width="9" stroke-linecap="round"/></g>'
  );

  /* ============================================================
     s05 · Regla 3 — enfoca y cuida la luz (sencillo: celular grande
     con el equipo dentro + cuadro de enfoque + 2 mini escenas)
     ============================================================ */
  st.s05 = escena(
    style('.is05-f{animation:is05f 2s ease-in-out infinite}@keyframes is05f{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}' +
          '.is05-t{animation:is05t 2.4s ease-in-out infinite}@keyframes is05t{0%,100%{transform:translate(0,0)}50%{transform:translate(-16px,-20px)}}' +
          '.is05-r{animation:is05r 2s ease-in-out infinite}@keyframes is05r{0%,100%{opacity:.25}50%{opacity:.7}}') +
    piso(398) +
    /* celular grande de frente */
    '<g transform="translate(150 30)">' +
    '<ellipse cx="95" cy="342" rx="72" ry="16" fill="#1E293B" opacity="0.14"/>' +
    '<polygon points="190,6 204,14 204,336 190,330" fill="#3A4A63"/>' +
    '<polygon points="0,0 190,0 204,8 14,8" fill="#8FA6C8"/>' +
    '<rect x="0" y="0" width="190" height="330" rx="18" fill="#56739E"/>' +
    '<rect x="11" y="11" width="168" height="308" rx="12" fill="#0F172A"/>' +
    '<rect x="18" y="18" width="154" height="294" rx="8" fill="#EAF3FF"/>' +
    '</g>' +
    /* fabricadora dentro de la pantalla */
    '<g transform="translate(95 160)">' + fabEn(0,0,0.42,{}) + '</g>' +
    /* cuadro de enfoque + dedo */
    '<g class="is05-f"><rect x="120" y="70" width="70" height="60" fill="none" stroke="'+TEAL+'" stroke-width="4" stroke-dasharray="10 7" rx="6"/>' +
    '<circle cx="155" cy="100" r="4" fill="'+TEAL+'"/></g>' +
    '<g class="is05-t"><ellipse cx="210" cy="150" rx="17" ry="27" fill="#F0C9A1" transform="rotate(-22 210 150)"/></g>' +
    /* tarjeta 1: luz de frente ✔ */
    '<g><rect x="440" y="60" width="300" height="140" rx="14" fill="#FFFFFF" stroke="'+FLOOR_E+'" stroke-width="3"/>' +
    '<circle class="is05-r" cx="500" cy="108" r="16" fill="#FFD166"/>' +
    '<path d="M500 84 v-12 M480 96 l-9 -9 M520 96 l9 -9" stroke="#FFD166" stroke-width="3.5" stroke-linecap="round"/>' +
    '<g transform="translate(588 104)">' + fabEn(0,0,0.26,{}) + '</g>' +
    '<circle cx="620" cy="180" r="18" fill="'+VERDE+'"/>' +
    '<path d="M612 180 l6 7 l13 -15" stroke="#FFFFFF" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' +
    /* tarjeta 2: sol/ventana detrás ✖ */
    '<g><rect x="440" y="250" width="300" height="140" rx="14" fill="#FFFFFF" stroke="'+FLOOR_E+'" stroke-width="3"/>' +
    '<circle class="is05-r" cx="680" cy="300" r="16" fill="#FFD166"/>' +
    '<path d="M680 276 v-12 M660 288 l-9 -9 M700 288 l9 -9" stroke="#FFD166" stroke-width="3.5" stroke-linecap="round"/>' +
    '<rect x="600" y="290" width="56" height="38" fill="#FFF3D6" stroke="#9A3412" stroke-width="2"/>' +
    '<g transform="translate(500 314)">' + fabEn(0,0,0.26,{}) + '</g>' +
    '<line x1="620" y1="360" x2="646" y2="380" stroke="'+ROJO+'" stroke-width="7" stroke-linecap="round"/>' +
    '<line x1="646" y1="360" x2="620" y2="380" stroke="'+ROJO+'" stroke-width="7" stroke-linecap="round"/></g>'
  );

  /* ============================================================
     s06 · Regla 4 — codos pegados (técnico con celular)
     ============================================================ */
  st.s06 = escena(
    style('.is06-b{animation:is06b 2s ease-in-out infinite}@keyframes is06b{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}' +
          '.is06-a{animation:is06a 1.4s ease-in-out infinite}@keyframes is06a{0%,100%{opacity:.3;transform:translateX(0)}50%{opacity:1;transform:translateX(-8px)}}') +
    piso(398) +
    '<g transform="translate(280 250) scale(1.55) translate(-38 -48)"><g class="is06-b">' + tecnico(0,0,true) + '</g></g>' +
    '<g class="is06-a"><line x1="470" y1="230" x2="410" y2="248" stroke="'+TEAL+'" stroke-width="5" stroke-linecap="round"/>' +
    '<polygon points="400,252 418,244 416,262" fill="'+TEAL+'"/></g>' +
    '<g class="is06-a" style="animation-delay:.5s"><line x1="470" y1="330" x2="410" y2="330" stroke="'+TEAL+'" stroke-width="5" stroke-linecap="round"/>' +
    '<polygon points="400,330 418,322 418,338" fill="'+TEAL+'"/></g>' +
    '<line x1="228" y1="120" x2="228" y2="380" stroke="'+TEAL_V+'" stroke-width="3" stroke-dasharray="8 10" opacity="0.8"/>'
  );

  /* ============================================================
     s07 · Regla 5 — ordena el cuadro (limpio ✔ / desordenado ✖)
     ============================================================ */
  st.s07 = escena(
    style('.is07-x{animation:is07x 1s ease-in-out infinite}@keyframes is07x{0%,100%{opacity:1}50%{opacity:.15}}') +
    piso(398) +
    '<rect x="40" y="52" width="340" height="322" rx="18" fill="#FFFFFF" stroke="'+VERDE+'" stroke-width="4"/>' +
    esquinas(64,76,292,274,VERDE) +
    fabEn(210,220,0.42,{}) +
    '<rect x="420" y="52" width="340" height="322" rx="18" fill="#FFFFFF" stroke="'+ROJO+'" stroke-width="4"/>' +
    '<g class="is07-x">' +
    '<polygon points="470,180 540,214 540,252 470,218" fill="#C9D4E3"/>' +
    '<polygon points="560,140 590,126 650,300 616,312" fill="#C9D4E3" opacity="0.85"/>' +
    '<circle cx="500" cy="300" r="26" fill="#C9D4E3"/>' +
    '<polygon points="590,320 660,344 660,368 590,344" fill="#C9D4E3" opacity="0.7"/>' +
    '<line x1="540" y1="240" x2="600" y2="270" stroke="'+ROJO+'" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="600" y1="240" x2="540" y2="270" stroke="'+ROJO+'" stroke-width="8" stroke-linecap="round"/>' +
    '</g>'
  );

  /* ============================================================
     s08 · FASE ANTES — lugar vacío con placeholder pulsante
     ============================================================ */
  st.s08 = escena(
    style('.is08-p{animation:is08p 2s ease-in-out infinite}@keyframes is08p{0%,100%{opacity:.25}50%{opacity:1}}' +
          '.is08-a{animation:is08a 1.6s ease-in-out infinite}@keyframes is08a{0%,100%{opacity:.35;transform:translateX(0)}50%{opacity:1;transform:translateX(10px)}}') +
    piso(360) + pared(250) +
    /* hueco punteado donde irá la fabricadora (cuerpo + cabeza) */
    '<g class="is08-p" fill="none" stroke="'+TEAL+'" stroke-width="4" stroke-dasharray="13 11" stroke-linejoin="round">' +
    '<polygon points="230,220 450,330 550,280 550,430 330,320 230,370"/>' +
    '<polygon points="260,135 440,235 530,180 530,280 350,190 260,235"/>' +
    '</g>' +
    /* técnico de pie (53% de la altura del panel) */
    '<g transform="translate(56 186) scale(1.15)">' + tecnico(0,0,true) + '</g>' +
    '<g class="is08-a"><line x1="690" y1="320" x2="600" y2="320" stroke="'+TEAL+'" stroke-width="6" stroke-linecap="round"/>' +
    '<polygon points="586,320 608,310 608,330" fill="'+TEAL+'"/></g>' +
    chip(600,30,140,'ANTES',AZUL)
  );

  /* ============================================================
     s09 · Afuera — 2 fotos abiertas (fachada con puerta abierta)
     ============================================================ */
  st.s09 = escena(
    style('.is09-a{animation:is09a 2.4s ease-in-out infinite}@keyframes is09a{0%,100%{opacity:1}50%{opacity:.15}}' +
          '.is09-b{animation:is09b 2.4s ease-in-out infinite}@keyframes is09b{0%,100%{opacity:.15}50%{opacity:1}}' +
          '.is09-s{animation:is09s 2s ease-in-out infinite}@keyframes is09s{0%,100%{opacity:.35}50%{opacity:1}}') +
    piso(386) +
    chip(560,44,128,'2 FOTOS',AZUL) +
    /* celular grande de frente con la fachada (puerta abierta) en pantalla */
    '<g transform="translate(140 42)">' +
    '<ellipse cx="106" cy="352" rx="92" ry="15" fill="#1E293B" opacity="0.14"/>' +
    '<polygon points="210,0 224,8 224,348 210,340" fill="#3A4A63"/>' +
    '<polygon points="0,0 210,0 224,8 14,8" fill="#8FA6C8"/>' +
    '<rect x="0" y="0" width="210" height="340" rx="20" fill="#56739E"/>' +
    '<rect x="12" y="12" width="186" height="316" rx="12" fill="#0F172A"/>' +
    '<rect x="20" y="20" width="170" height="300" rx="8" fill="#EAF3FF"/>' +
    '<rect x="26" y="102" width="158" height="190" fill="#E7ECF3" stroke="#C9D4E3" stroke-width="2"/>' +
    '<rect x="30" y="48" width="150" height="28" rx="5" fill="'+AZUL+'"/>' +
    '<text x="105" y="67" text-anchor="middle" font-family="Arial" font-size="15" font-weight="bold" fill="#FFFFFF">ICE SUPPLY</text>' +
    '<rect x="24" y="76" width="162" height="24" fill="'+TEAL+'"/>' +
    '<rect x="36" y="76" width="12" height="24" fill="#FFFFFF"/>' +
    '<rect x="60" y="76" width="12" height="24" fill="#FFFFFF"/>' +
    '<rect x="84" y="76" width="12" height="24" fill="#FFFFFF"/>' +
    '<rect x="108" y="76" width="12" height="24" fill="#FFFFFF"/>' +
    '<rect x="132" y="76" width="12" height="24" fill="#FFFFFF"/>' +
    '<rect x="156" y="76" width="12" height="24" fill="#FFFFFF"/>' +
    '<rect x="84" y="150" width="66" height="118" fill="#22344E"/>' +
    '<polygon points="150,150 176,140 176,258 150,268" fill="#7E9CD4" stroke="'+AZUL+'" stroke-width="2"/>' +
    '<circle cx="166" cy="206" r="3.5" fill="#0F172A"/>' +
    '<rect x="36" y="160" width="34" height="46" fill="'+HIELO+'" stroke="#C9D4E3" stroke-width="2"/>' +
    '<rect x="36" y="222" width="34" height="46" fill="'+HIELO+'" stroke="#C9D4E3" stroke-width="2"/>' +
    '<rect x="20" y="292" width="170" height="28" fill="'+FLOOR_C+'"/>' +
    '</g>' +
    /* tomas 1 y 2 */
    '<g class="is09-a"><circle cx="520" cy="170" r="34" fill="'+AZUL_V+'" stroke="#FFFFFF" stroke-width="4"/>' +
    '<text x="520" y="181" text-anchor="middle" font-family="Arial" font-size="30" font-weight="bold" fill="#FFFFFF">1</text>' +
    '<line x1="482" y1="178" x2="404" y2="192" stroke="'+AZUL_V+'" stroke-width="6" stroke-linecap="round"/>' +
    '<polygon points="392,194 414,182 416,202" fill="'+AZUL_V+'"/></g>' +
    '<g class="is09-b"><circle cx="620" cy="286" r="34" fill="'+TEAL+'" stroke="#FFFFFF" stroke-width="4"/>' +
    '<text x="620" y="297" text-anchor="middle" font-family="Arial" font-size="30" font-weight="bold" fill="#FFFFFF">2</text>' +
    '<line x1="588" y1="272" x2="416" y2="248" stroke="'+TEAL+'" stroke-width="6" stroke-linecap="round"/>' +
    '<polygon points="404,250 426,238 428,258" fill="'+TEAL+'"/></g>' +
    '<g class="is09-s"><circle cx="700" cy="150" r="7" fill="'+TEAL_V+'"/><circle cx="744" cy="360" r="6" fill="'+TEAL+'"/></g>'
  );

  /* ============================================================
     s10 · Afuera — 2 fotos cerradas (puerta cerrada)
     ============================================================ */
  st.s10 = escena(
    style('.is10-a{animation:is10a 2.4s ease-in-out infinite}@keyframes is10a{0%,100%{opacity:1}50%{opacity:.15}}' +
          '.is10-b{animation:is10b 2.4s ease-in-out infinite}@keyframes is10b{0%,100%{opacity:.15}50%{opacity:1}}' +
          '.is10-s{animation:is10s 2s ease-in-out infinite}@keyframes is10s{0%,100%{opacity:.35}50%{opacity:1}}') +
    piso(386) +
    chip(60,44,128,'2 FOTOS',AZUL) +
    /* tomas 1 y 2 apuntando al celular */
    '<g class="is10-a"><circle cx="250" cy="160" r="34" fill="'+AZUL_V+'" stroke="#FFFFFF" stroke-width="4"/>' +
    '<text x="250" y="171" text-anchor="middle" font-family="Arial" font-size="30" font-weight="bold" fill="#FFFFFF">1</text>' +
    '<line x1="286" y1="168" x2="404" y2="190" stroke="'+AZUL_V+'" stroke-width="6" stroke-linecap="round"/>' +
    '<polygon points="418,192 398,180 396,200" fill="'+AZUL_V+'"/></g>' +
    '<g class="is10-b"><circle cx="180" cy="290" r="34" fill="'+TEAL+'" stroke="#FFFFFF" stroke-width="4"/>' +
    '<text x="180" y="301" text-anchor="middle" font-family="Arial" font-size="30" font-weight="bold" fill="#FFFFFF">2</text>' +
    '<line x1="218" y1="278" x2="404" y2="250" stroke="'+TEAL+'" stroke-width="6" stroke-linecap="round"/>' +
    '<polygon points="418,252 398,240 396,260" fill="'+TEAL+'"/></g>' +
    /* celular grande de frente con la fachada (puerta cerrada) en pantalla */
    '<g transform="translate(446 42)">' +
    '<ellipse cx="106" cy="352" rx="92" ry="15" fill="#1E293B" opacity="0.14"/>' +
    '<polygon points="210,0 224,8 224,348 210,340" fill="#3A4A63"/>' +
    '<polygon points="0,0 210,0 224,8 14,8" fill="#8FA6C8"/>' +
    '<rect x="0" y="0" width="210" height="340" rx="20" fill="#56739E"/>' +
    '<rect x="12" y="12" width="186" height="316" rx="12" fill="#0F172A"/>' +
    '<rect x="20" y="20" width="170" height="300" rx="8" fill="#EAF3FF"/>' +
    '<rect x="26" y="102" width="158" height="190" fill="#E7ECF3" stroke="#C9D4E3" stroke-width="2"/>' +
    '<rect x="30" y="48" width="150" height="28" rx="5" fill="'+AZUL+'"/>' +
    '<text x="105" y="67" text-anchor="middle" font-family="Arial" font-size="15" font-weight="bold" fill="#FFFFFF">ICE SUPPLY</text>' +
    '<rect x="24" y="76" width="162" height="24" fill="'+TEAL+'"/>' +
    '<rect x="36" y="76" width="12" height="24" fill="#FFFFFF"/>' +
    '<rect x="60" y="76" width="12" height="24" fill="#FFFFFF"/>' +
    '<rect x="84" y="76" width="12" height="24" fill="#FFFFFF"/>' +
    '<rect x="108" y="76" width="12" height="24" fill="#FFFFFF"/>' +
    '<rect x="132" y="76" width="12" height="24" fill="#FFFFFF"/>' +
    '<rect x="156" y="76" width="12" height="24" fill="#FFFFFF"/>' +
    '<rect x="84" y="150" width="66" height="118" fill="#7E9CD4" stroke="'+AZUL+'" stroke-width="2"/>' +
    '<rect x="94" y="200" width="46" height="9" rx="4" fill="#0F172A"/>' +
    '<circle cx="140" cy="226" r="4" fill="#0F172A"/>' +
    '<rect x="94" y="246" width="46" height="12" fill="#56739E"/>' +
    '<rect x="36" y="160" width="34" height="46" fill="'+HIELO+'" stroke="#C9D4E3" stroke-width="2"/>' +
    '<rect x="36" y="222" width="34" height="46" fill="'+HIELO+'" stroke="#C9D4E3" stroke-width="2"/>' +
    '<rect x="20" y="292" width="170" height="28" fill="'+FLOOR_C+'"/>' +
    '</g>' +
    '<g class="is10-s"><circle cx="80" cy="150" r="7" fill="'+TEAL_V+'"/><circle cx="52" cy="360" r="6" fill="'+TEAL+'"/></g>'
  );

  /* ============================================================
     s11 · Afuera — 2 videos caminando (técnico camina con contador)
     ============================================================ */
  st.s11 = escena(
    style('.is11-w{animation:is11w 7s ease-in-out infinite}@keyframes is11w{0%,12%{transform:translateX(0)}55%,67%{transform:translateX(310px)}100%{transform:translateX(0)}}' +
          '.is11-la{animation:is11l .8s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}@keyframes is11l{from{transform:rotate(11deg)}to{transform:rotate(-11deg)}}' +
          '.is11-lb{animation:is11l .8s ease-in-out infinite alternate;animation-delay:.4s;transform-box:fill-box;transform-origin:50% 0}' +
          '.is11-n{animation:is11n 1s steps(2,start) infinite}@keyframes is11n{0%{opacity:1}50%{opacity:.2}}') +
    piso(340) +
    '<polygon points="560,66 760,164 760,340 560,242" fill="'+WALL_C+'" stroke="#C9D4E3" stroke-width="3"/>' +
    '<polygon points="560,66 610,42 800,138 760,164" fill="'+WALL_E+'" stroke="#C9D4E3" stroke-width="3"/>' +
    '<polygon points="628,160 706,198 706,320 628,282" fill="'+OSC3+'"/>' +
    '<line x1="40" y1="382" x2="760" y2="382" stroke="'+TEAL+'" stroke-width="5" stroke-dasharray="16 14"/>' +
    '<g class="is11-w"><g transform="translate(110 128) scale(1.05)">' + tecnico(0,0,true,'is11') + '</g></g>' +
    '<g><circle cx="90" cy="420" r="6" fill="#CBD5E1"/><circle cx="150" cy="420" r="6" fill="#CBD5E1"/><circle cx="210" cy="420" r="6" fill="#CBD5E1"/><circle cx="270" cy="420" r="6" fill="#CBD5E1"/><circle cx="330" cy="420" r="6" fill="#CBD5E1"/><circle cx="390" cy="420" r="6" fill="#CBD5E1"/><circle cx="450" cy="420" r="6" fill="#CBD5E1"/><circle cx="510" cy="420" r="6" fill="#CBD5E1"/></g>' +
    '<g class="is11-n">' + chip(600,392,64,'10',AZUL) + '</g>'
  );

  /* ============================================================
     s12 · Adentro — 2 fotos abiertas (interior + luz encendida)
     ============================================================ */
  st.s12 = escena(
    style('.is12-a{animation:is12a 2.4s ease-in-out infinite}@keyframes is12a{0%,100%{opacity:1}50%{opacity:.15}}' +
          '.is12-b{animation:is12b 2.4s ease-in-out infinite}@keyframes is12b{0%,100%{opacity:.15}50%{opacity:1}}' +
          '.is12-l{animation:is12l 1.8s ease-in-out infinite}@keyframes is12l{0%,100%{opacity:.45}50%{opacity:1}}' +
          '.is12-s{animation:is12s 2s ease-in-out infinite}@keyframes is12s{0%,100%{opacity:.35}50%{opacity:1}}') +
    piso(386) +
    chip(560,44,140,'2 FOTOS',AZUL) +
    /* celular grande de frente con el interior (foco encendido) en pantalla */
    '<g transform="translate(140 42)">' +
    '<ellipse cx="106" cy="352" rx="92" ry="15" fill="#1E293B" opacity="0.14"/>' +
    '<polygon points="210,0 224,8 224,348 210,340" fill="#3A4A63"/>' +
    '<polygon points="0,0 210,0 224,8 14,8" fill="#8FA6C8"/>' +
    '<rect x="0" y="0" width="210" height="340" rx="20" fill="#56739E"/>' +
    '<rect x="12" y="12" width="186" height="316" rx="12" fill="#0F172A"/>' +
    '<rect x="20" y="20" width="170" height="300" rx="8" fill="#E7ECF3"/>' +
    '<rect x="20" y="268" width="170" height="52" fill="'+FLOOR_C+'"/>' +
    '<line x1="20" y1="268" x2="190" y2="268" stroke="#C9D4E3" stroke-width="3"/>' +
    '<polygon points="93,78 117,78 168,268 42,268" fill="#FFD166" opacity="0.18"/>' +
    '<line x1="105" y1="20" x2="105" y2="48" stroke="#94A3B8" stroke-width="3"/>' +
    '<g class="is12-l"><circle cx="105" cy="64" r="14" fill="#FFD166"/>' +
    '<path d="M105 44 v-8 M87 52 l-8 -8 M123 52 l8 -8 M83 68 l-10 2 M127 68 l10 2" stroke="#FFD166" stroke-width="3.5" stroke-linecap="round"/></g>' +
    '<g transform="translate(105 232)">' + fabEn(0,0,0.22,{}) + '</g>' +
    '</g>' +
    /* tomas 1 y 2 */
    '<g class="is12-a"><circle cx="540" cy="150" r="34" fill="'+AZUL_V+'" stroke="#FFFFFF" stroke-width="4"/>' +
    '<text x="540" y="161" text-anchor="middle" font-family="Arial" font-size="30" font-weight="bold" fill="#FFFFFF">1</text>' +
    '<line x1="504" y1="158" x2="410" y2="180" stroke="'+AZUL_V+'" stroke-width="6" stroke-linecap="round"/>' +
    '<polygon points="398,182 420,170 422,190" fill="'+AZUL_V+'"/></g>' +
    '<g class="is12-b"><circle cx="610" cy="290" r="34" fill="'+TEAL+'" stroke="#FFFFFF" stroke-width="4"/>' +
    '<text x="610" y="301" text-anchor="middle" font-family="Arial" font-size="30" font-weight="bold" fill="#FFFFFF">2</text>' +
    '<line x1="578" y1="276" x2="424" y2="250" stroke="'+TEAL+'" stroke-width="6" stroke-linecap="round"/>' +
    '<polygon points="412,252 434,240 436,260" fill="'+TEAL+'"/></g>' +
    '<g class="is12-s"><circle cx="700" cy="120" r="7" fill="'+TEAL_V+'"/><circle cx="744" cy="370" r="6" fill="'+TEAL+'"/></g>'
  );

  /* ============================================================
     s13 · Adentro — conexiones agua + luz
     ============================================================ */
  st.s13 = escena(
    style('.is13-d{animation:is13d 1.6s linear infinite}@keyframes is13d{0%{transform:translateY(0);opacity:0}25%{opacity:1}80%{opacity:1}100%{transform:translateY(52px);opacity:0}}' +
          '.is13-c{animation:is13c 1.6s ease-in-out infinite}@keyframes is13c{0%,100%{opacity:.4}50%{opacity:1}}') +
    piso(390) + pared(250) +
    fabEn(430,242,0.62,{}) +
    chip(326,24,150,'AGUA + LUZ',AZUL) +
    /* línea de agua */
    '<rect x="60" y="128" width="240" height="12" rx="6" fill="'+AGUA+'"/>' +
    '<rect x="288" y="128" width="12" height="42" rx="5" fill="'+AGUA+'"/>' +
    '<g class="is13-d"><circle cx="294" cy="184" r="6" fill="'+AGUA+'"/></g>' +
    '<g class="is13-c"><circle cx="150" cy="196" r="17" fill="'+VERDE+'" stroke="#FFFFFF" stroke-width="3"/>' +
    '<path d="M143 197 l5 6 l10 -13" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' +
    /* línea de luz */
    '<rect x="560" y="120" width="180" height="12" rx="6" fill="#FFD166"/>' +
    '<rect x="540" y="112" width="24" height="28" rx="5" fill="#E8B23A"/>' +
    '<path d="M596 156 l-8 14 h8 l-6 14 16 -20 h-8 l8 -8 z" fill="#E8B23A"/>' +
    '<g class="is13-c" style="animation-delay:.5s"><circle cx="650" cy="196" r="17" fill="'+VERDE+'" stroke="#FFFFFF" stroke-width="3"/>' +
    '<path d="M643 197 l5 6 l10 -13" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>'
  );

  /* ============================================================
     s14 · Adentro — 10 pasos (técnico camina)
     ============================================================ */
  st.s14 = escena(
    style('.is14-w{animation:is14w 8s ease-in-out infinite}@keyframes is14w{0%,12%{transform:translateX(0)}55%,67%{transform:translateX(320px)}100%{transform:translateX(0)}}' +
          '.is14-la{animation:is14l .8s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0}@keyframes is14l{from{transform:rotate(11deg)}to{transform:rotate(-11deg)}}' +
          '.is14-lb{animation:is14l .8s ease-in-out infinite alternate;animation-delay:.4s;transform-box:fill-box;transform-origin:50% 0}' +
          '.is14-n{animation:is14n 1s steps(2,start) infinite}@keyframes is14n{0%{opacity:1}50%{opacity:.2}}') +
    piso(340) + pared(230) +
    fabEn(600,238,0.4,{}) +
    '<line x1="40" y1="382" x2="760" y2="382" stroke="'+TEAL+'" stroke-width="5" stroke-dasharray="16 14"/>' +
    '<g class="is14-w"><g transform="translate(110 128) scale(1.05)">' + tecnico(0,0,true,'is14') + '</g></g>' +
    '<g class="is14-n">' + chip(90,60,64,'10',AZUL) + '</g>'
  );

  /* ============================================================
     s15 · FASE DESPUÉS — fabricadora lista
     ============================================================ */
  st.s15 = escena(
    style('.is15-g{animation:is15g 1.8s ease-in-out infinite}@keyframes is15g{0%,100%{opacity:.25}50%{opacity:.75}}' +
          '.is15-b{animation:is15b 1.8s ease-in-out infinite alternate}@keyframes is15b{from{transform:translateY(0)}to{transform:translateY(-4px)}}') +
    piso(398) +
    '<g class="is15-b">' + fabEn(400,244,1.0,{}) + '</g>' +
    '<g class="is15-g"><circle cx="560" cy="120" r="20" fill="'+VERDE+'"/></g>' +
    '<circle cx="560" cy="120" r="26" fill="none" stroke="'+VERDE+'" stroke-width="3" opacity="0.5"/>' +
    '<path d="M552 120 l6 7 l13 -15" stroke="#FFFFFF" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    chip(336,26,148,'DESPUÉS',VERDE)
  );

  /* ============================================================
     s16 · Repite Antes/Después — antes punteado vs después equipo
     ============================================================ */
  st.s16 = escena(
    style('.is16-p{animation:is16p 2.2s ease-in-out infinite}@keyframes is16p{0%,100%{opacity:.25}50%{opacity:1}}' +
          '.is16-a{animation:is16a 1.4s ease-in-out infinite}@keyframes is16a{0%,100%{opacity:.4;transform:translateX(0)}50%{opacity:1;transform:translateX(8px)}}') +
    piso(392) +
    '<rect x="40" y="56" width="330" height="308" rx="18" fill="#FFFFFF" stroke="'+FLOOR_E+'" stroke-width="3"/>' +
    '<g class="is16-p">' +
    '<polygon points="130,168 272,238 272,318 130,248" fill="none" stroke="'+TEAL+'" stroke-width="3.5" stroke-dasharray="10 9"/>' +
    '<polygon points="142,122 226,164 226,214 142,172" fill="none" stroke="'+TEAL+'" stroke-width="3" stroke-dasharray="8 8"/>' +
    '</g>' +
    chip(140,326,130,'ANTES',AZUL) +
    '<g class="is16-a"><line x1="382" y1="210" x2="416" y2="210" stroke="#64748B" stroke-width="6" stroke-linecap="round"/>' +
    '<polygon points="432,210 412,201 412,219" fill="#64748B"/></g>' +
    '<rect x="440" y="56" width="320" height="308" rx="18" fill="#FFFFFF" stroke="'+VERDE+'" stroke-width="3"/>' +
    fabEn(600,214,0.44,{}) +
    chip(528,326,150,'DESPUÉS',VERDE)
  );

  /* ============================================================
     s17 · Tomas de cerca — 3 recuadros zoom:
     panel de control / salida del hielo / depósito
     ============================================================ */
  st.s17 = escena(
    style('.is17-p{animation:is17p 2s ease-in-out infinite}@keyframes is17p{0%,100%{opacity:.4}50%{opacity:1}}' +
          '.is17-d1{animation:is17d 1.4s linear infinite}@keyframes is17d{0%{transform:translateY(0);opacity:0}15%{opacity:1}80%{opacity:1}100%{transform:translateY(120px);opacity:0}}' +
          '.is17-d2{animation:is17d 1.4s linear infinite;animation-delay:.6s}') +
    piso(420) +
    /* recuadro 1: panel de control */
    '<rect x="36" y="60" width="236" height="330" rx="16" fill="#FFFFFF" stroke="'+FLOOR_E+'" stroke-width="3"/>' +
    '<polygon points="60,110 232,196 232,286 60,200" fill="'+OSC3+'"/>' +
    '<polygon points="72,128 214,212 214,262 72,178" fill="'+OSC+'"/>' +
    '<polygon points="82,142 168,184 168,206 82,164" fill="'+TEAL+'" opacity="0.85"/>' +
    '<circle class="is17-p" cx="196" cy="240" r="10" fill="'+TEAL_V+'"/>' +
    '<circle cx="164" cy="256" r="10" fill="#E8EEF7"/>' +
    /* recuadro 2: salida del hielo */
    '<rect x="288" y="60" width="236" height="330" rx="16" fill="#FFFFFF" stroke="'+FLOOR_E+'" stroke-width="3"/>' +
    '<polygon points="312,120 500,212 500,252 312,160" fill="'+T_RGT+'"/>' +
    '<polygon points="340,150 470,214 470,240 340,176" fill="'+OSC+'"/>' +
    '<g class="is17-d1">' + cubo(400,190,12) + '</g>' +
    '<g class="is17-d2">' + cubo(432,184,10) + '</g>' +
    cubo(376,330,15) + cubo(414,336,16) + cubo(446,326,14) + cubo(394,306,13) +
    /* recuadro 3: depósito */
    '<rect x="540" y="60" width="226" height="330" rx="16" fill="#FFFFFF" stroke="'+FLOOR_E+'" stroke-width="3"/>' +
    '<polygon points="562,140 742,228 742,342 562,254" fill="#8FA6C8" stroke="'+AZUL+'" stroke-width="2.5"/>' +
    '<polygon points="574,158 730,234 730,330 574,254" fill="'+OSC3+'"/>' +
    gema(608,220,14) + gema(644,214,15) + gema(680,222,14) + gema(626,258,15) + gema(664,252,14) + gema(644,292,14) +
    '<polygon points="716,238 728,244 728,272 716,266" fill="'+OSC+'"/>'
  );

  /* ============================================================
     s18 · Primera cosecha · plano medio 2 m (hielo cayendo)
     ============================================================ */
  st.s18 = escena(
    style('.is18-d1{animation:is18d 1.5s linear infinite}@keyframes is18d{0%{transform:translateY(0);opacity:0}15%{opacity:1}78%{opacity:1}100%{transform:translateY(96px);opacity:0}}' +
          '.is18-d2{animation:is18d 1.5s linear infinite;animation-delay:.5s}' +
          '.is18-d3{animation:is18d 1.5s linear infinite;animation-delay:1s}' +
          '.is18-p{animation:is18p 1.8s ease-in-out infinite}@keyframes is18p{0%,100%{opacity:.4}50%{opacity:1}}') +
    piso(398) +
    fabEn(400,240,0.95,{}) +
    '<g class="is18-d1">' + cubo(442,212,11) + '</g>' +
    '<g class="is18-d2">' + cubo(452,206,9) + '</g>' +
    '<g class="is18-d3">' + cubo(434,208,10) + '</g>' +
    '<g class="is18-p"><circle cx="176" cy="112" r="8" fill="'+TEAL_V+'"/><circle cx="636" cy="140" r="7" fill="'+TEAL+'"/></g>' +
    chip(60,32,96,'2 m',AZUL)
  );

  /* ============================================================
     s19 · Primera cosecha · plano cerrado (hielo protagonista)
     ============================================================ */
  st.s19 = escena(
    style('.is19-d1{animation:is19d 1.5s linear infinite}@keyframes is19d{0%{transform:translateY(0);opacity:0}12%{opacity:1}80%{opacity:1}100%{transform:translateY(180px);opacity:0}}' +
          '.is19-d2{animation:is19d 1.5s linear infinite;animation-delay:.5s}' +
          '.is19-d3{animation:is19d 1.5s linear infinite;animation-delay:1s}') +
    '<rect width="800" height="450" fill="' + BG + '"/>' +
    '<polygon points="90,44 710,44 660,92 140,92" fill="'+T_LFT+'"/>' +
    '<polygon points="140,92 660,92 660,120 140,120" fill="'+OSC3+'"/>' +
    '<polygon points="340,58 460,58 448,120 352,120" fill="'+OSC+'"/>' +
    '<polygon points="120,120 190,88 190,360 120,392" fill="'+T_LFT+'"/>' +
    '<polygon points="610,88 680,120 680,392 610,360" fill="'+T_RGT+'"/>' +
    '<g class="is19-d1">' + cubo(360,150,22) + '</g>' +
    '<g class="is19-d2">' + cubo(430,142,24) + '</g>' +
    '<g class="is19-d3">' + cubo(396,136,20) + '</g>' +
    cubo(300,330,26) + cubo(356,344,28) + cubo(414,332,26) + cubo(470,346,27) + cubo(524,332,25) +
    cubo(328,296,23) + cubo(386,304,24) + cubo(444,298,23) + cubo(500,304,22) +
    '<line x1="80" y1="404" x2="720" y2="404" stroke="'+FLOOR_E+'" stroke-width="4" stroke-linecap="round"/>'
  );

  /* ============================================================
     s20 · Video 360° — giro con cronómetro
     ============================================================ */
  st.s20 = escena(
    style('.is20-r{transform-box:fill-box;transform-origin:center;animation:is20s 8s linear infinite}@keyframes is20s{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}' +
          '.is20-t{animation:is20t 8s linear infinite}@keyframes is20t{from{stroke-dashoffset:629}to{stroke-dashoffset:0}}') +
    piso(400) +
    '<circle cx="400" cy="250" r="160" fill="none" stroke="'+TEAL+'" stroke-width="3" stroke-dasharray="10 10" opacity="0.6"/>' +
    fabEn(400,228,0.42,{}) +
    '<g transform="translate(400 250)"><g class="is20-r"><polygon points="0,-24 34,-8 28,12 -4,10" fill="'+TEAL+'" transform="rotate(40)"/></g></g>' +
    '<circle class="is20-t" cx="400" cy="250" r="118" fill="none" stroke="'+AZUL_V+'" stroke-width="8" stroke-dasharray="629" stroke-dashoffset="629" transform="rotate(-90 400 250)" stroke-linecap="round"/>' +
    '<text x="400" y="262" text-anchor="middle" font-family="Arial" font-size="34" font-weight="bold" fill="'+AZUL+'">360°</text>'
  );

  /* ============================================================
     s21 · Entrevista — técnico + cliente a 1.5 pasos
     ============================================================ */
  st.s21 = escena(
    style('.is21-n{animation:is21n 2s ease-in-out infinite}@keyframes is21n{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}') +
    piso(398) +
    '<g transform="translate(140 150) scale(1.15)">' + tecnico(0,0,true) + '</g>' +
    '<g transform="translate(500 160) scale(1.15)"><g class="is21-n">' + tecnico(0,0,false,null,true) + '</g></g>' +
    '<line x1="300" y1="300" x2="440" y2="300" stroke="'+TEAL+'" stroke-width="4" stroke-dasharray="7 7"/>' +
    '<line x1="300" y1="288" x2="300" y2="312" stroke="'+TEAL+'" stroke-width="4" stroke-linecap="round"/>' +
    '<line x1="440" y1="288" x2="440" y2="312" stroke="'+TEAL+'" stroke-width="4" stroke-linecap="round"/>' +
    '<text x="370" y="276" text-anchor="middle" font-family="Arial" font-size="17" font-weight="bold" fill="'+AZUL+'">1.5 pasos</text>'
  );

  /* ============================================================
     s22 · Preguntas 1 de 2 — bocadillos del técnico
     ============================================================ */
  st.s22 = escena(
    style('.is22-a{animation:is22a 1.6s ease-in-out infinite}@keyframes is22a{0%,100%{opacity:.25;transform:translateY(0)}50%{opacity:1;transform:translateY(-6px)}}') +
    piso(398) + pared(260) +
    '<g transform="translate(120 160) scale(1.15)">' + tecnico(0,0,true) + '</g>' +
    '<g class="is22-a"><polygon points="440,110 720,110 700,190 500,190 480,214 476,190 460,190" fill="#FFFFFF" stroke="'+AZUL+'" stroke-width="3"/>' +
    '<line x1="480" y1="138" x2="680" y2="138" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="480" y1="164" x2="640" y2="164" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/></g>' +
    '<g class="is22-a" style="animation-delay:.5s"><polygon points="480,250 760,250 740,330 540,330 520,354 516,330 500,330" fill="#FFFFFF" stroke="'+AZUL+'" stroke-width="3"/>' +
    '<line x1="520" y1="278" x2="720" y2="278" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="520" y1="304" x2="680" y2="304" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/></g>' +
    chip(660,32,110,'1 de 2',AZUL)
  );

  /* ============================================================
     s23 · Preguntas 2 de 2 — cliente habla
     ============================================================ */
  st.s23 = escena(
    style('.is23-a{animation:is23a 1.4s ease-in-out infinite}@keyframes is23a{0%,100%{opacity:.25;transform:translateY(0)}50%{opacity:1;transform:translateY(-6px)}}') +
    piso(398) + pared(260) +
    '<g transform="translate(180 170) scale(1.2)">' + tecnico(0,0,false,null,true) + '</g>' +
    '<g transform="translate(560 180) scale(1.0)">' + tecnico(0,0,true) + '</g>' +
    '<g class="is23-a"><polygon points="330,84 610,84 590,164 390,164 370,188 366,164 350,164" fill="#FFFFFF" stroke="'+AZUL+'" stroke-width="3"/>' +
    '<line x1="370" y1="112" x2="570" y2="112" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/>' +
    '<line x1="370" y1="138" x2="530" y2="138" stroke="#CBD5E1" stroke-width="8" stroke-linecap="round"/></g>' +
    chip(660,32,110,'2 de 2',AZUL)
  );

  /* ============================================================
     s24 · Checklist — cuadro con palomitas tachadas
     ============================================================ */
  st.s24 = escena(
    style('.is24-c1{opacity:0;animation:is24a .4s ease forwards .2s}.is24-c2{opacity:0;animation:is24a .4s ease forwards .5s}' +
          '.is24-c3{opacity:0;animation:is24a .4s ease forwards .8s}.is24-c4{opacity:0;animation:is24a .4s ease forwards 1.1s}' +
          '.is24-c5{opacity:0;animation:is24a .4s ease forwards 1.4s}@keyframes is24a{to{opacity:1}}' +
          '.is24-p{animation:is24p 2.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes is24p{0%,40%{opacity:0;transform:scale(.4)}55%,85%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.4)}}') +
    piso(400) +
    fabEn(104,320,0.5,{}) +
    /* cuadro de checklist grande y claro */
    '<rect x="210" y="54" width="420" height="344" rx="20" fill="#FFFFFF" stroke="'+AZUL+'" stroke-width="4"/>' +
    '<rect x="210" y="54" width="420" height="48" rx="20" fill="'+TEAL+'"/>' +
    '<rect x="210" y="80" width="420" height="22" fill="'+TEAL+'"/>' +
    '<text x="420" y="88" text-anchor="middle" font-family="Arial" font-size="22" font-weight="bold" fill="#FFFFFF">CHECKLIST</text>' +
    (function(){
      var labels = ['Foto de afuera','Foto de adentro','Video 360°','Prueba de hielo','Limpieza final'];
      var rows='', i, y0;
      for(i=0;i<5;i++){
        y0 = 136 + i*50;
        rows += '<g class="is24-c'+(i+1)+'">' +
          '<rect x="242" y="'+y0+'" width="28" height="28" rx="7" fill="#EAF7EF" stroke="'+VERDE+'" stroke-width="3"/>' +
          '<path d="M248 '+(y0+14)+' l7 8 l14 -17" stroke="'+VERDE+'" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<text x="288" y="'+(y0+21)+'" font-family="Arial" font-size="19" font-weight="bold" fill="#0F172A">'+labels[i]+'</text></g>';
      }
      return rows;
    })() +
    '<g class="is24-p"><circle cx="580" cy="352" r="30" fill="'+VERDE+'" stroke="#FFFFFF" stroke-width="4"/>' +
    '<path d="M566 353 l9 10 l20 -22" stroke="#FFFFFF" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>'
  );

  /* ============================================================
     s25 · Entrega — celular + documento
     ============================================================ */
  st.s25 = escena(
    style('.is25-s{animation:is25s 2s ease-in-out infinite}@keyframes is25s{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}' +
          '.is25-a{animation:is25a 1.6s ease-in-out infinite}@keyframes is25a{0%{transform:translateX(0);opacity:.3}50%{opacity:1}100%{transform:translateX(36px);opacity:.3}}' +
          '.is25-c{animation:is25c 1.8s ease-in-out infinite}@keyframes is25c{0%,100%{opacity:.5}50%{opacity:1}}') +
    piso(390) + pared(252) +
    chip(60,32,124,'ENTREGA',VERDE) +
    /* celular grande con el documento en pantalla */
    '<g transform="translate(110 56)">' +
    '<ellipse cx="112" cy="330" rx="94" ry="14" fill="#1E293B" opacity="0.14"/>' +
    '<g class="is25-s">' +
    '<polygon points="200,0 214,8 214,338 200,330" fill="#3A4A63"/>' +
    '<polygon points="0,0 200,0 214,8 14,8" fill="#8FA6C8"/>' +
    '<rect x="0" y="0" width="200" height="330" rx="20" fill="#56739E"/>' +
    '<rect x="12" y="12" width="176" height="306" rx="12" fill="#0F172A"/>' +
    '<rect x="20" y="20" width="160" height="290" rx="8" fill="#EAF3FF"/>' +
    '<rect x="44" y="62" width="112" height="186" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2.5"/>' +
    '<rect x="44" y="62" width="112" height="30" rx="8" fill="'+TEAL+'"/>' +
    '<rect x="44" y="78" width="112" height="14" fill="'+TEAL+'"/>' +
    '<text x="100" y="83" text-anchor="middle" font-family="Arial" font-size="14" font-weight="bold" fill="#FFFFFF">INFORME</text>' +
    '<line x1="58" y1="118" x2="142" y2="118" stroke="#CBD5E1" stroke-width="6" stroke-linecap="round"/>' +
    '<line x1="58" y1="140" x2="142" y2="140" stroke="#CBD5E1" stroke-width="6" stroke-linecap="round"/>' +
    '<line x1="58" y1="162" x2="126" y2="162" stroke="#CBD5E1" stroke-width="6" stroke-linecap="round"/>' +
    '<line x1="58" y1="184" x2="142" y2="184" stroke="#CBD5E1" stroke-width="6" stroke-linecap="round"/>' +
    '<circle cx="136" cy="222" r="14" fill="'+VERDE+'"/>' +
    '<path d="M130 222 l4.5 5 l9 -10" stroke="#FFFFFF" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</g></g>' +
    /* flecha de envío */
    '<g class="is25-a"><line x1="356" y1="225" x2="446" y2="225" stroke="'+TEAL+'" stroke-width="7" stroke-linecap="round"/>' +
    '<polygon points="468,225 444,213 444,237" fill="'+TEAL+'"/></g>' +
    /* documento entregado */
    '<g transform="translate(508 118)">' +
    '<ellipse cx="95" cy="250" rx="88" ry="12" fill="#1E293B" opacity="0.12"/>' +
    '<rect x="0" y="0" width="190" height="238" rx="12" fill="#FFFFFF" stroke="'+AZUL+'" stroke-width="3.5"/>' +
    '<rect x="0" y="0" width="190" height="44" rx="12" fill="'+AZUL+'"/>' +
    '<rect x="0" y="26" width="190" height="18" fill="'+AZUL+'"/>' +
    '<text x="95" y="31" text-anchor="middle" font-family="Arial" font-size="17" font-weight="bold" fill="#FFFFFF">ENTREGA</text>' +
    '<line x1="26" y1="78" x2="164" y2="78" stroke="#CBD5E1" stroke-width="7" stroke-linecap="round"/>' +
    '<line x1="26" y1="106" x2="164" y2="106" stroke="#CBD5E1" stroke-width="7" stroke-linecap="round"/>' +
    '<line x1="26" y1="134" x2="128" y2="134" stroke="#CBD5E1" stroke-width="7" stroke-linecap="round"/>' +
    '<line x1="26" y1="162" x2="164" y2="162" stroke="#CBD5E1" stroke-width="7" stroke-linecap="round"/>' +
    '<g class="is25-c"><circle cx="95" cy="204" r="26" fill="'+VERDE+'" stroke="#FFFFFF" stroke-width="4"/>' +
    '<path d="M83 205 l8 9 l17 -19" stroke="#FFFFFF" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' +
    '</g>'
  );

  return st;
})();
