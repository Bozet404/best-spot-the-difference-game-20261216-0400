"use strict";
/* The Night Market Lanterns: four hand-drawn SVG scenes.
   Each scene builder takes side "A" (original) or "B" (altered).
   The altered side flips exactly the seven details listed in diffs,
   at the same coordinates the click checker uses. */

function seededStars(seed, count, maxY) {
  var out = "";
  var n = seed;
  for (var i = 0; i < count; i++) {
    n = (n * 1103515245 + 12345) % 2147483648;
    var x = 8 + (n % 384);
    n = (n * 1103515245 + 12345) % 2147483648;
    var y = 6 + (n % maxY);
    var r = (i % 5 === 0) ? 2.1 : 1.2;
    out += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#ffeec2" opacity="0.85"/>';
  }
  return out;
}

function sky(top, bottom) {
  return '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="' + top + '"/>' +
    '<stop offset="1" stop-color="' + bottom + '"/></linearGradient>' +
    '<radialGradient id="glow"><stop offset="0" stop-color="#ffd97a" stop-opacity="0.85"/>' +
    '<stop offset="1" stop-color="#ffd97a" stop-opacity="0"/></radialGradient></defs>' +
    '<rect width="400" height="300" fill="url(#sky)"/>';
}

function moon(x, y, crescent) {
  var s = '<circle cx="' + x + '" cy="' + y + '" r="34" fill="url(#glow)"/>' +
    '<circle cx="' + x + '" cy="' + y + '" r="19" fill="#fff3c4"/>';
  if (crescent) {
    s += '<circle cx="' + (x + 10) + '" cy="' + (y - 5) + '" r="16" fill="#2c1c55"/>';
  } else {
    s += '<circle cx="' + (x - 6) + '" cy="' + (y - 4) + '" r="3.4" fill="#ecd9a0"/>' +
      '<circle cx="' + (x + 7) + '" cy="' + (y + 7) + '" r="2.6" fill="#ecd9a0"/>';
  }
  return s;
}

function lantern(x, y, r, color, dark) {
  var s = '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 2.1) + '" fill="url(#glow)"/>';
  s += '<line x1="' + x + '" y1="' + (y - r - 14) + '" x2="' + x + '" y2="' + (y - r) + '" stroke="#0f0a24" stroke-width="2"/>';
  s += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + r + '" ry="' + (r * 1.18) + '" fill="' + color + '"/>';
  s += '<path d="M ' + (x - r * 0.55) + ' ' + (y - r * 1.05) + ' Q ' + x + ' ' + y + ' ' + (x - r * 0.55) + ' ' + (y + r * 1.05) + '" fill="none" stroke="' + dark + '" stroke-width="1.6" opacity="0.55"/>';
  s += '<path d="M ' + (x + r * 0.55) + ' ' + (y - r * 1.05) + ' Q ' + x + ' ' + y + ' ' + (x + r * 0.55) + ' ' + (y + r * 1.05) + '" fill="none" stroke="' + dark + '" stroke-width="1.6" opacity="0.55"/>';
  s += '<rect x="' + (x - r * 0.42) + '" y="' + (y - r * 1.32) + '" width="' + (r * 0.84) + '" height="5" rx="2" fill="#8a5a1e"/>';
  s += '<rect x="' + (x - r * 0.42) + '" y="' + (y + r * 1.18) + '" width="' + (r * 0.84) + '" height="5" rx="2" fill="#8a5a1e"/>';
  s += '<line x1="' + x + '" y1="' + (y + r * 1.32) + '" x2="' + x + '" y2="' + (y + r * 1.32 + 11) + '" stroke="#ffb340" stroke-width="2.4"/>';
  return s;
}

function rooftops(color) {
  return '<path d="M0 118 L34 92 L68 118 L96 100 L132 118 L168 88 L206 118 L238 98 L274 118 L308 90 L344 118 L372 100 L400 118 L400 300 L0 300 Z" fill="' + color + '"/>';
}

function cobbles(y, color) {
  var s = '<rect x="0" y="' + y + '" width="400" height="' + (300 - y) + '" fill="' + color + '"/>';
  for (var row = 0; row < 3; row++) {
    for (var i = 0; i < 9; i++) {
      var cx = 24 + i * 44 + (row % 2) * 20;
      var cy = y + 14 + row * 16;
      s += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="17" ry="5.5" fill="none" stroke="#00000033" stroke-width="2"/>';
    }
  }
  return s;
}

function bunting(x1, y1, x2, y2, colors, flipIndex, flipColor) {
  var s = '<path d="M ' + x1 + ' ' + y1 + ' Q ' + ((x1 + x2) / 2) + ' ' + (Math.max(y1, y2) + 26) + ' ' + x2 + ' ' + y2 + '" fill="none" stroke="#0f0a24" stroke-width="2"/>';
  var count = 9;
  for (var i = 0; i < count; i++) {
    var t = (i + 0.5) / count;
    var px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    var py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + 26) + t * t * y2;
    var c = (i === flipIndex && flipColor) ? flipColor : colors[i % colors.length];
    s += '<path d="M ' + (px - 9) + ' ' + py + ' L ' + (px + 9) + ' ' + py + ' L ' + px + ' ' + (py + 17) + ' Z" fill="' + c + '"/>';
  }
  return s;
}

function cat(x, y, color) {
  return '<g>' +
    '<path d="M ' + (x + 16) + ' ' + (y + 8) + ' Q ' + (x + 34) + ' ' + (y - 2) + ' ' + (x + 28) + ' ' + (y - 18) + '" fill="none" stroke="' + color + '" stroke-width="6" stroke-linecap="round"/>' +
    '<ellipse cx="' + x + '" cy="' + y + '" rx="19" ry="13" fill="' + color + '"/>' +
    '<circle cx="' + (x - 14) + '" cy="' + (y - 11) + '" r="10.5" fill="' + color + '"/>' +
    '<path d="M ' + (x - 22) + ' ' + (y - 17) + ' L ' + (x - 20) + ' ' + (y - 27) + ' L ' + (x - 13) + ' ' + (y - 19) + ' Z" fill="' + color + '"/>' +
    '<path d="M ' + (x - 9) + ' ' + (y - 19) + ' L ' + (x - 4) + ' ' + (y - 28) + ' L ' + (x - 1) + ' ' + (y - 17) + ' Z" fill="' + color + '"/>' +
    '<circle cx="' + (x - 17) + '" cy="' + (y - 12) + '" r="1.7" fill="#ffeec2"/>' +
    '<circle cx="' + (x - 10) + '" cy="' + (y - 12) + '" r="1.7" fill="#ffeec2"/>' +
    '</g>';
}

function jar(x, y, color, lid) {
  return '<g><rect x="' + (x - 11) + '" y="' + (y - 4) + '" width="22" height="26" rx="6" fill="' + color + '"/>' +
    '<rect x="' + (x - 8) + '" y="' + (y - 11) + '" width="16" height="8" rx="3" fill="' + lid + '"/>' +
    '<rect x="' + (x - 7) + '" y="' + (y + 4) + '" width="14" height="10" rx="2" fill="#fff7e6" opacity="0.88"/></g>';
}

/* ---------- Scene 1: Lantern Stall ---------- */
function sceneLanternStall(alt) {
  var s = sky("#241457", "#4a2566");
  s += seededStars(12345, 46, 105);
  s += moon(336, 44, alt);
  s += rooftops("#1c123e");
  s += bunting(6, 66, 394, 58, ["#ff5d73", "#ffb340", "#53e0a0", "#4cc9f0"], alt ? 6 : -1, "#f72585");
  /* stall frame */
  s += '<rect x="52" y="118" width="9" height="128" fill="#5b3a1e"/>';
  s += '<rect x="339" y="118" width="9" height="128" fill="#5b3a1e"/>';
  /* striped awning */
  for (var i = 0; i < 10; i++) {
    var ax = 40 + i * 32;
    s += '<path d="M ' + ax + ' 96 L ' + (ax + 32) + ' 96 L ' + (ax + 38) + ' 124 L ' + (ax - 6) + ' 124 Z" fill="' + (i % 2 ? "#fff1d6" : "#d6455b") + '"/>';
  }
  s += '<rect x="34" y="90" width="332" height="9" rx="4" fill="#7a4a22"/>';
  /* back shelf with jars */
  s += '<rect x="66" y="176" width="268" height="8" fill="#6b4423"/>';
  s += jar(92, 152, "#4cc9f0", "#8a5a1e");
  s += jar(128, 152, "#ffb340", "#8a5a1e");
  s += jar(164, 152, alt ? "#53e0a0" : "#9b5de5", "#8a5a1e");
  s += jar(252, 152, "#ff5d73", "#8a5a1e");
  s += jar(288, 152, "#f1fa8c", "#8a5a1e");
  /* hanging sign: star vs heart */
  s += '<line x1="200" y1="124" x2="200" y2="136" stroke="#0f0a24" stroke-width="2"/>';
  s += '<rect x="176" y="136" width="48" height="40" rx="8" fill="#2b1650" stroke="#ffb340" stroke-width="2.5"/>';
  if (alt) {
    s += '<path d="M200 166 C186 154 188 142 196 142 C200 142 200 146 200 148 C200 146 200 142 204 142 C212 142 214 154 200 166 Z" fill="#ff5d73"/>';
  } else {
    s += '<path d="M200 141 L204.5 151.5 L216 152.5 L207 160 L210 171 L200 165 L190 171 L193 160 L184 152.5 L195.5 151.5 Z" fill="#ffb340"/>';
  }
  /* counter */
  s += '<rect x="46" y="222" width="308" height="14" rx="4" fill="#8a5a2b"/>';
  s += '<rect x="56" y="236" width="288" height="34" fill="#5b3a1e"/>';
  for (var p = 0; p < 6; p++) {
    s += '<rect x="' + (76 + p * 46) + '" y="242" width="30" height="22" rx="3" fill="#6f4725"/>';
  }
  /* small lanterns on the counter */
  s += lantern(96, 204, 11, "#ffb340", "#a86a10");
  s += lantern(140, 206, 9, "#ff8fab", "#b03a5b");
  s += lantern(238, 205, 10, "#4cc9f0", "#1d6f8f");
  /* the cat (missing on the altered side) */
  if (!alt) s += cat(302, 210, "#17102e");
  else s += '<ellipse cx="302" cy="218" rx="24" ry="5" fill="#00000030"/>';
  /* big hero lanterns */
  s += lantern(88, 150, 21, alt ? "#2ec4b6" : "#e63946", alt ? "#147d73" : "#8f1d2c");
  s += lantern(322, 148, 19, "#ffb340", "#a86a10");
  /* string of small lanterns; one vanishes on the altered side */
  s += '<path d="M40 84 Q 200 116 360 80" fill="none" stroke="#0f0a24" stroke-width="2"/>';
  var stringCols = ["#ff5d73", "#ffb340", "#53e0a0", "#4cc9f0", "#ff8fab"];
  var stringPts = [[84, 94], [140, 102], [200, 105], [262, 100], [318, 90]];
  for (var q = 0; q < stringPts.length; q++) {
    if (alt && q === 2) continue;
    s += lantern(stringPts[q][0], stringPts[q][1], 8, stringCols[q], "#33333355");
  }
  s += cobbles(270, "#2a1c4e");
  return s;
}

/* ---------- Scene 2: Noodle Cart ---------- */
function bowl(x, y, color, stripe) {
  return '<g><path d="M ' + (x - 22) + ' ' + y + ' A 22 15 0 0 0 ' + (x + 22) + ' ' + y + ' Z" fill="' + color + '"/>' +
    '<rect x="' + (x - 22) + '" y="' + (y - 4) + '" width="44" height="5" rx="2" fill="' + stripe + '"/>' +
    '<ellipse cx="' + x + '" cy="' + (y - 5) + '" rx="19" ry="4.5" fill="#f7d08a"/></g>';
}
function steamCurl(x, y, h) {
  return '<path d="M ' + x + ' ' + y + ' C ' + (x - 9) + ' ' + (y - h * 0.35) + ', ' + (x + 9) + ' ' + (y - h * 0.6) + ', ' + x + ' ' + (y - h) + '" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.75"/>';
}
function sceneNoodleCart(alt) {
  var s = sky("#1d2a5e", "#5e2a52");
  s += seededStars(777, 38, 92);
  s += moon(52, 42, false);
  s += rooftops("#181038");
  /* lit windows */
  var wins = [[28, 128], [92, 140], [330, 126], [362, 148], [300, 140]];
  for (var w = 0; w < wins.length; w++) {
    s += '<rect x="' + wins[w][0] + '" y="' + wins[w][1] + '" width="15" height="19" rx="2" fill="#ffd97a" opacity="0.9"/>';
  }
  s += bunting(4, 92, 396, 84, ["#ffb340", "#ff5d73", "#4cc9f0", "#53e0a0"], -1, null);
  /* canopy */
  for (var i = 0; i < 9; i++) {
    var ax = 74 + i * 30;
    s += '<path d="M ' + ax + ' 104 L ' + (ax + 30) + ' 104 L ' + (ax + 36) + ' 130 L ' + (ax - 6) + ' 130 Z" fill="' + (i % 2 ? "#ffe8c2" : "#2a9d8f") + '"/>';
  }
  s += '<rect x="82" y="130" width="8" height="104" fill="#5b3a1e"/>';
  s += '<rect x="318" y="130" width="8" height="104" fill="#5b3a1e"/>';
  /* hanging lamp changes colour */
  s += lantern(64, 150, 15, alt ? "#9b5de5" : "#ffb340", alt ? "#5e2b97" : "#a86a10");
  s += lantern(352, 146, 14, "#ff5d73", "#8f1d2c");
  /* menu board: noodle swirl vs fish */
  s += '<rect x="96" y="140" width="46" height="58" rx="6" fill="#fff7e6" stroke="#8a5a2b" stroke-width="3"/>';
  if (alt) {
    s += '<path d="M104 168 Q119 154 132 168 Q119 182 104 168 Z" fill="#4cc9f0"/><path d="M132 168 L140 160 L140 176 Z" fill="#1d6f8f"/><circle cx="112" cy="165" r="2.2" fill="#123"/>';
  } else {
    s += '<path d="M104 160 a15 9 0 1 0 30 0 a10 6 0 1 1 -20 0 a5 3 0 1 0 10 0" fill="none" stroke="#e07a2f" stroke-width="3.4"/>';
  }
  s += '<rect x="104" y="184" width="30" height="4" rx="2" fill="#b08968"/>';
  s += '<rect x="108" y="191" width="22" height="4" rx="2" fill="#b08968"/>';
  /* chef */
  s += '<circle cx="232" cy="152" r="17" fill="#f2c49b"/>';
  s += '<path d="M212 140 a20 15 0 0 1 40 0 l0 6 -40 0 Z" fill="#ffffff"/>';
  s += '<rect x="212" y="140" width="40" height="7" fill="' + (alt ? "#e63946" : "#2a9d8f") + '"/>';
  s += '<circle cx="226" cy="153" r="2" fill="#222"/><circle cx="238" cy="153" r="2" fill="#222"/>';
  s += '<path d="M226 161 Q232 165 238 161" fill="none" stroke="#222" stroke-width="2" stroke-linecap="round"/>';
  s += '<path d="M208 196 L214 170 L250 170 L256 196 Z" fill="#f4f1de"/>';
  s += '<path d="M214 170 L232 186 L250 170" fill="none" stroke="#e63946" stroke-width="4"/>';
  /* big steaming pot; one steam curl vanishes */
  s += '<rect x="160" y="196" width="72" height="38" rx="8" fill="#8d99ae"/>';
  s += '<rect x="154" y="188" width="84" height="11" rx="5" fill="#6c7a89"/>';
  s += '<ellipse cx="196" cy="190" rx="36" ry="6" fill="#f7d08a"/>';
  s += steamCurl(178, 182, 34);
  if (!alt) s += steamCurl(198, 182, 44);
  s += steamCurl(216, 182, 30);
  /* cart body + counter */
  s += '<rect x="76" y="232" width="256" height="13" rx="4" fill="#8a5a2b"/>';
  s += '<rect x="88" y="245" width="232" height="30" fill="#7a3b2e"/>';
  s += '<rect x="104" y="252" width="200" height="16" rx="4" fill="#8f4a38"/>';
  /* wheels */
  function wheel(x) {
    var t = '<circle cx="' + x + '" cy="282" r="15" fill="#3a2a1a"/><circle cx="' + x + '" cy="282" r="6" fill="#c9a227"/>';
    for (var k = 0; k < 4; k++) {
      var a = k * Math.PI / 4;
      t += '<line x1="' + (x - 13 * Math.cos(a)) + '" y1="' + (282 - 13 * Math.sin(a)) + '" x2="' + (x + 13 * Math.cos(a)) + '" y2="' + (282 + 13 * Math.sin(a)) + '" stroke="#c9a227" stroke-width="2.4"/>';
    }
    return t;
  }
  s += wheel(122) + wheel(292);
  /* stacked bowls; top bowl changes colour */
  s += bowl(286, 226, "#4cc9f0", "#ffffff");
  s += bowl(286, 212, "#ff8fab", "#ffffff");
  s += bowl(286, 198, alt ? "#53e0a0" : "#ffb340", "#ffffff");
  /* served bowl with chopsticks (chopsticks vanish) */
  s += bowl(330, 222, "#e63946", "#ffffff");
  if (!alt) {
    s += '<line x1="330" y1="212" x2="348" y2="188" stroke="#5b3a1e" stroke-width="3.4" stroke-linecap="round"/>';
    s += '<line x1="338" y1="214" x2="356" y2="192" stroke="#5b3a1e" stroke-width="3.4" stroke-linecap="round"/>';
  }
  /* stools; cushion colour flips */
  function stool(x, cushion) {
    return '<rect x="' + (x - 17) + '" y="248" width="34" height="9" rx="4" fill="' + cushion + '"/>' +
      '<rect x="' + (x - 13) + '" y="257" width="6" height="24" fill="#5b3a1e"/>' +
      '<rect x="' + (x + 7) + '" y="257" width="6" height="24" fill="#5b3a1e"/>';
  }
  s += stool(46, alt ? "#4cc9f0" : "#e63946");
  s += stool(362, "#ffb340");
  s += cobbles(284, "#241847");
  return s;
}

/* ---------- Scene 3: River Dock ---------- */
function duck(x, y, flip) {
  var d = flip ? -1 : 1;
  return '<g><ellipse cx="' + x + '" cy="' + y + '" rx="15" ry="9" fill="#f4f1de"/>' +
    '<circle cx="' + (x + 12 * d) + '" cy="' + (y - 9) + '" r="7" fill="#f4f1de"/>' +
    '<path d="M ' + (x + 18 * d) + ' ' + (y - 9) + ' l ' + (9 * d) + ' 3 l ' + (-9 * d) + ' 3 Z" fill="#ffb340"/>' +
    '<circle cx="' + (x + 14 * d) + '" cy="' + (y - 11) + '" r="1.6" fill="#222"/>' +
    '<path d="M ' + (x - 14 * d) + ' ' + y + ' l ' + (-8 * d) + ' -6 l ' + (3 * d) + ' 9 Z" fill="#e8dfc8"/></g>';
}
function sceneRiverDock(alt) {
  var s = sky("#14265e", "#3d2a6e");
  s += seededStars(4242, 52, 110);
  s += moon(356, 40, false);
  /* far shore + pagoda silhouette */
  s += '<path d="M0 132 L400 118 L400 168 L0 168 Z" fill="#1a1440"/>';
  s += '<g fill="#120c30"><rect x="36" y="96" width="34" height="44"/>' +
    '<path d="M26 98 L53 80 L80 98 Z"/><rect x="42" y="70" width="22" height="18"/>' +
    '<path d="M34 72 L53 56 L72 72 Z"/></g>';
  s += '<rect x="48" y="106" width="9" height="12" fill="#ffd97a"/>';
  s += '<rect x="48" y="76" width="9" height="10" fill="#ffd97a"/>';
  /* river */
  s += '<rect x="0" y="168" width="400" height="132" fill="#173a6e"/>';
  s += '<rect x="0" y="168" width="400" height="132" fill="#2a9d8f" opacity="0.16"/>';
  for (var r = 0; r < 5; r++) {
    for (var i = 0; i < 6; i++) {
      var wx = 26 + i * 66 + (r % 2) * 30;
      var wy = 186 + r * 23;
      s += '<path d="M ' + wx + ' ' + wy + ' q 10 -6 20 0 q 10 6 20 0" fill="none" stroke="#7fd8e8" stroke-width="2.4" opacity="0.5"/>';
    }
  }
  /* moon reflection */
  s += '<ellipse cx="356" cy="196" rx="20" ry="5" fill="#fff3c4" opacity="0.55"/>';
  s += '<ellipse cx="356" cy="214" rx="14" ry="4" fill="#fff3c4" opacity="0.4"/>';
  /* boat */
  s += '<path d="M96 224 L304 224 L276 258 L124 258 Z" fill="#7a3b2e"/>';
  s += '<rect x="96" y="216" width="208" height="10" rx="4" fill="#8a5a2b"/>';
  s += '<line x1="200" y1="216" x2="200" y2="104" stroke="#5b3a1e" stroke-width="6"/>';
  /* sail; stripe colour flips */
  s += '<path d="M206 112 L206 208 L272 208 Z" fill="#fff1d6"/>';
  s += '<path d="M206 150 L238 208 L206 208 Z" fill="' + (alt ? "#2a9d8f" : "#e63946") + '"/>';
  s += '<path d="M194 122 L194 208 L146 208 Z" fill="#ffe3ae"/>';
  /* mast flag flips colour */
  s += '<path d="M200 104 L232 112 L200 122 Z" fill="' + (alt ? "#ffb340" : "#ff5d73") + '"/>';
  /* lanterns on the boat; one reflection vanishes */
  s += lantern(118, 196, 12, "#ffb340", "#a86a10");
  s += lantern(286, 196, 12, "#ff5d73", "#8f1d2c");
  s += '<ellipse cx="118" cy="268" rx="16" ry="4.5" fill="#ffb340" opacity="0.5"/>';
  if (!alt) s += '<ellipse cx="286" cy="268" rx="16" ry="4.5" fill="#ff5d73" opacity="0.5"/>';
  /* crates on the dock; label symbol flips */
  s += '<rect x="18" y="238" width="52" height="42" rx="4" fill="#8a5a2b"/>';
  s += '<rect x="18" y="238" width="52" height="42" rx="4" fill="none" stroke="#5b3a1e" stroke-width="3"/>';
  s += '<line x1="18" y1="259" x2="70" y2="259" stroke="#5b3a1e" stroke-width="3"/>';
  if (alt) {
    s += '<circle cx="44" cy="259" r="9" fill="none" stroke="#fff1d6" stroke-width="3"/><path d="M38 259 l4 4 l8 -8" fill="none" stroke="#fff1d6" stroke-width="3"/>';
  } else {
    s += '<path d="M44 248 L47 255 L55 256 L49 261 L51 269 L44 264 L37 269 L39 261 L33 256 L41 255 Z" fill="#fff1d6"/>';
  }
  s += '<rect x="330" y="246" width="46" height="36" rx="4" fill="#6f4725"/>';
  s += '<line x1="330" y1="264" x2="376" y2="264" stroke="#4a2d12" stroke-width="3"/>';
  /* rope coil gains/loses its inner ring */
  s += '<circle cx="92" cy="272" r="15" fill="none" stroke="#c9a86a" stroke-width="5"/>';
  s += '<circle cx="92" cy="272" r="8" fill="none" stroke="#c9a86a" stroke-width="4"/>';
  if (!alt) s += '<circle cx="92" cy="272" r="2.6" fill="#c9a86a"/>';
  /* ducks: third duck vanishes */
  s += duck(52, 196, false);
  s += duck(322, 236, true);
  if (!alt) s += duck(238, 274, false);
  /* jumping fish appears only on the altered side */
  if (alt) {
    s += '<path d="M150 292 Q168 268 190 290 Q168 300 150 292 Z" fill="#4cc9f0"/>' +
      '<path d="M150 292 L138 282 L140 298 Z" fill="#1d6f8f"/>' +
      '<circle cx="180" cy="288" r="2.4" fill="#123"/>' +
      '<ellipse cx="168" cy="296" rx="24" ry="4" fill="#7fd8e8" opacity="0.6"/>';
  }
  /* dock planks in front */
  s += '<rect x="0" y="286" width="400" height="14" fill="#4a2d12"/>';
  for (var p = 0; p < 10; p++) {
    s += '<line x1="' + (p * 44) + '" y1="286" x2="' + (p * 44) + '" y2="300" stroke="#33200c" stroke-width="3"/>';
  }
  return s;
}

/* ---------- Scene 4: Festival Stage ---------- */
function performer(x, y, robe, fanColor, hatColor) {
  return '<g>' +
    '<path d="M ' + (x - 20) + ' ' + (y + 52) + ' L ' + (x - 9) + ' ' + (y + 4) + ' L ' + (x + 9) + ' ' + (y + 4) + ' L ' + (x + 20) + ' ' + (y + 52) + ' Z" fill="' + robe + '"/>' +
    '<rect x="' + (x - 12) + '" y="' + (y + 26) + '" width="24" height="7" fill="#ffb340"/>' +
    '<circle cx="' + x + '" cy="' + (y - 8) + '" r="12" fill="#f2c49b"/>' +
    '<path d="M ' + (x - 13) + ' ' + (y - 14) + ' A 13 11 0 0 1 ' + (x + 13) + ' ' + (y - 14) + ' Z" fill="' + hatColor + '"/>' +
    '<circle cx="' + (x - 4) + '" cy="' + (y - 8) + '" r="1.7" fill="#222"/>' +
    '<circle cx="' + (x + 4) + '" cy="' + (y - 8) + '" r="1.7" fill="#222"/>' +
    '<path d="M ' + (x - 4) + ' ' + (y - 2) + ' Q ' + x + ' ' + (y + 1) + ' ' + (x + 4) + ' ' + (y - 2) + '" fill="none" stroke="#222" stroke-width="1.8"/>' +
    '<line x1="' + (x + 9) + '" y1="' + (y + 12) + '" x2="' + (x + 30) + '" y2="' + (y - 6) + '" stroke="#f2c49b" stroke-width="6" stroke-linecap="round"/>' +
    '<path d="M ' + (x + 30) + ' ' + (y - 6) + ' L ' + (x + 18) + ' ' + (y - 30) + ' A 26 26 0 0 1 ' + (x + 48) + ' ' + (y - 22) + ' Z" fill="' + fanColor + '"/>' +
    '<line x1="' + (x - 9) + '" y1="' + (y + 12) + '" x2="' + (x - 28) + '" y2="' + (y + 26) + '" stroke="#f2c49b" stroke-width="6" stroke-linecap="round"/>' +
    '</g>';
}
function drum(x, y, symbol) {
  var s = '<g><ellipse cx="' + x + '" cy="' + (y - 16) + '" rx="27" ry="9" fill="#fff1d6"/>' +
    '<path d="M ' + (x - 27) + ' ' + (y - 16) + ' L ' + (x - 23) + ' ' + (y + 20) + ' A 23 8 0 0 0 ' + (x + 23) + ' ' + (y + 20) + ' L ' + (x + 27) + ' ' + (y - 16) + ' Z" fill="#c1272d"/>';
  if (symbol === "sun") {
    s += '<circle cx="' + x + '" cy="' + (y + 2) + '" r="8" fill="#ffb340"/>';
    for (var k = 0; k < 8; k++) {
      var a = k * Math.PI / 4;
      s += '<line x1="' + (x + 10 * Math.cos(a)) + '" y1="' + (y + 2 + 10 * Math.sin(a)) + '" x2="' + (x + 15 * Math.cos(a)) + '" y2="' + (y + 2 + 15 * Math.sin(a)) + '" stroke="#ffb340" stroke-width="2.6"/>';
    }
  } else {
    s += '<path d="M ' + (x + 6) + ' ' + (y - 8) + ' A 11 11 0 1 0 ' + (x + 6) + ' ' + (y + 12) + ' A 8.5 8.5 0 1 1 ' + (x + 6) + ' ' + (y - 8) + ' Z" fill="#ffeec2"/>';
  }
  s += '<line x1="' + (x - 18) + '" y1="' + (y + 24) + '" x2="' + (x - 24) + '" y2="' + (y + 38) + '" stroke="#5b3a1e" stroke-width="4"/>';
  s += '<line x1="' + (x + 18) + '" y1="' + (y + 24) + '" x2="' + (x + 24) + '" y2="' + (y + 38) + '" stroke="#5b3a1e" stroke-width="4"/>';
  return s + '</g>';
}
function sceneFestivalStage(alt) {
  var s = sky("#2b1055", "#6e1e4e");
  s += seededStars(999, 34, 80);
  /* spotlights; left beam colour flips */
  s += '<path d="M36 8 L150 236 L236 236 Z" fill="' + (alt ? "#4cc9f0" : "#ffd97a") + '" opacity="0.20"/>';
  s += '<path d="M364 8 L250 236 L164 236 Z" fill="#ff8fab" opacity="0.18"/>';
  s += '<circle cx="36" cy="10" r="9" fill="#fff3c4"/><circle cx="364" cy="10" r="9" fill="#fff3c4"/>';
  /* banner with stars; one star vanishes */
  s += '<rect x="96" y="26" width="208" height="40" rx="10" fill="#7a1030" stroke="#ffb340" stroke-width="3"/>';
  var starXs = [128, 168, 208, 248, 282];
  for (var i = 0; i < starXs.length; i++) {
    if (alt && i === 2) continue;
    var cx = starXs[i];
    s += '<path d="M ' + cx + ' 34 L ' + (cx + 4) + ' 43 L ' + (cx + 13) + ' 44 L ' + (cx + 6) + ' 50 L ' + (cx + 8) + ' 59 L ' + cx + ' 54 L ' + (cx - 8) + ' 59 L ' + (cx - 6) + ' 50 L ' + (cx - 13) + ' 44 L ' + (cx - 4) + ' 43 Z" fill="#ffb340"/>';
  }
  /* curtains */
  function curtain(x, flip) {
    var d = flip ? -1 : 1;
    var t = '<path d="M ' + x + ' 60 L ' + (x + 58 * d) + ' 60 L ' + (x + 40 * d) + ' 238 L ' + x + ' 238 Z" fill="#a4133c"/>';
    for (var k = 1; k < 4; k++) {
      t += '<path d="M ' + (x + k * 14 * d) + ' 62 L ' + (x + (k * 10) * d) + ' 236" stroke="#7a0c2c" stroke-width="5" fill="none"/>';
    }
    t += '<rect x="' + Math.min(x, x + 46 * d) + '" y="150" width="46" height="9" rx="4" fill="#ffb340"/>';
    return t;
  }
  s += curtain(0, false) + curtain(400, true);
  s += '<rect x="0" y="52" width="400" height="12" fill="#5e0a24"/>';
  /* stage floor */
  s += '<rect x="30" y="238" width="340" height="34" fill="#8a5a2b"/>';
  for (var p = 0; p < 8; p++) {
    s += '<line x1="' + (30 + p * 46) + '" y1="238" x2="' + (30 + p * 46) + '" y2="272" stroke="#6f4725" stroke-width="3"/>';
  }
  s += '<rect x="18" y="272" width="364" height="28" fill="#3a1c5e"/>';
  /* footlights; one bulb darkens */
  for (var f = 0; f < 7; f++) {
    var fx = 58 + f * 48;
    var lit = !(alt && f === 5);
    if (lit) s += '<circle cx="' + fx + '" cy="282" r="15" fill="url(#glow)"/>';
    s += '<circle cx="' + fx + '" cy="282" r="6.5" fill="' + (lit ? "#ffd97a" : "#4a3a5e") + '"/>';
  }
  /* performers; centre fan colour flips, right hat flips */
  s += performer(112, 176, "#2a9d8f", "#4cc9f0", "#264653");
  s += performer(200, 168, "#e63946", alt ? "#53e0a0" : "#ffb340", "#7a1030");
  s += performer(288, 176, "#9b5de5", "#ff8fab", alt ? "#ffb340" : "#264653");
  /* drums; left drum symbol flips */
  s += drum(66, 206, alt ? "moon" : "sun");
  s += drum(340, 206, "sun");
  /* lantern row; one lantern vanishes */
  s += '<path d="M52 84 Q 200 108 348 84" fill="none" stroke="#0f0a24" stroke-width="2"/>';
  var rowPts = [[86, 92], [140, 99], [200, 102], [262, 99], [316, 92]];
  var rowCols = ["#ff5d73", "#ffb340", "#53e0a0", "#4cc9f0", "#ff8fab"];
  for (var q = 0; q < rowPts.length; q++) {
    if (alt && q === 3) continue;
    s += lantern(rowPts[q][0], rowPts[q][1], 8.5, rowCols[q], "#33333355");
  }
  /* confetti dots; a cluster changes colour */
  var conf = [[70, 130], [330, 128], [160, 120], [248, 116], [104, 222], [306, 224]];
  for (var c = 0; c < conf.length; c++) {
    var col = c % 2 ? "#ff8fab" : "#ffd97a";
    s += '<rect x="' + conf[c][0] + '" y="' + conf[c][1] + '" width="9" height="5" rx="2" fill="' + col + '" transform="rotate(28 ' + conf[c][0] + ' ' + conf[c][1] + ')"/>';
  }
  return s;
}

/* ---------- Scene catalogue ---------- */
var SCENES = [
  {
    name: "Lantern Stall",
    build: sceneLanternStall,
    diffs: [
      { x: 336, y: 44, r: 30, label: "The moon turned into a crescent" },
      { x: 268, y: 80, r: 30, label: "A bunting flag changed colour" },
      { x: 88, y: 150, r: 34, label: "The big lantern changed colour" },
      { x: 200, y: 105, r: 28, label: "A small string lantern vanished" },
      { x: 200, y: 156, r: 32, label: "The sign's star became a heart" },
      { x: 164, y: 158, r: 28, label: "A jar on the shelf changed colour" },
      { x: 302, y: 208, r: 34, label: "The counter cat slipped away" }
    ]
  },
  {
    name: "Noodle Cart",
    build: sceneNoodleCart,
    diffs: [
      { x: 64, y: 150, r: 30, label: "The hanging lamp changed colour" },
      { x: 119, y: 166, r: 34, label: "The menu picture changed" },
      { x: 232, y: 140, r: 30, label: "The chef's hat band changed colour" },
      { x: 198, y: 158, r: 34, label: "A steam curl vanished" },
      { x: 286, y: 198, r: 30, label: "The top bowl changed colour" },
      { x: 342, y: 202, r: 34, label: "The chopsticks vanished" },
      { x: 46, y: 252, r: 30, label: "The stool cushion changed colour" }
    ]
  },
  {
    name: "River Dock",
    build: sceneRiverDock,
    diffs: [
      { x: 216, y: 112, r: 32, label: "The mast flag changed colour" },
      { x: 222, y: 182, r: 38, label: "The sail stripe changed colour" },
      { x: 44, y: 259, r: 34, label: "The crate label changed" },
      { x: 286, y: 268, r: 30, label: "A lantern reflection vanished" },
      { x: 92, y: 272, r: 28, label: "The rope coil lost its centre" },
      { x: 238, y: 272, r: 32, label: "A duck swam away" },
      { x: 168, y: 288, r: 34, label: "A fish leapt out of the river" }
    ]
  },
  {
    name: "Festival Stage",
    build: sceneFestivalStage,
    diffs: [
      { x: 96, y: 158, r: 40, label: "The left spotlight changed colour" },
      { x: 208, y: 46, r: 30, label: "A banner star vanished" },
      { x: 262, y: 99, r: 28, label: "A row lantern vanished" },
      { x: 232, y: 142, r: 36, label: "The centre dancer's fan changed colour" },
      { x: 288, y: 158, r: 30, label: "A dancer's hat changed colour" },
      { x: 66, y: 208, r: 36, label: "The drum emblem changed" },
      { x: 298, y: 282, r: 30, label: "A footlight went dark" }
    ]
  }
];

function sceneSvg(sceneIndex, altered) {
  var scene = SCENES[sceneIndex];
  return '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
    scene.build(altered) + "</svg>";
}
