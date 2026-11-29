/* =====================================================================
   art.js
   Drawn stand-ins for the photos of Elena. Once you add real photos in
   content.js (elena.quotes[n].image), these are not shown any more.
   ===================================================================== */
(function () {
  "use strict";

  var SKIN = "#E7B896", SKIN_D = "#D49C79", HAIR = "#E2E7E4", HAIR_D = "#C5CEC8";
  var PINE = "#1F4E3D", DEEP = "#143328", TERRA = "#C86D51", MIST = "#F3F6F4";

  function face() {
    return (
      /* neck + body */
      '<rect x="172" y="330" width="56" height="60" rx="20" fill="' + SKIN_D + '"/>' +
      '<path d="M56 500 C58 420 118 372 200 372 C282 372 342 420 344 500 Z" fill="' + PINE + '"/>' +
      '<path d="M166 374 L200 424 L234 374 Z" fill="' + MIST + '"/>' +
      '<path d="M150 380 C170 410 230 410 250 380 L262 392 C236 436 164 436 138 392 Z" fill="' + TERRA + '"/>' +
      /* ears + hair back + bun */
      '<circle cx="124" cy="270" r="14" fill="' + SKIN_D + '"/><circle cx="276" cy="270" r="14" fill="' + SKIN_D + '"/>' +
      '<circle cx="200" cy="134" r="38" fill="' + HAIR + '"/><circle cx="214" cy="126" r="22" fill="' + HAIR_D + '" opacity=".55"/>' +
      /* head */
      '<ellipse cx="200" cy="262" rx="78" ry="92" fill="' + SKIN + '"/>' +
      /* hair front */
      '<path d="M120 262 C112 168 160 148 200 148 C246 148 290 170 280 262 C270 218 238 198 200 198 C162 198 132 218 120 262 Z" fill="' + HAIR + '"/>' +
      '<path d="M150 190 C170 176 200 172 232 182" stroke="' + HAIR_D + '" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>' +
      /* eyebrows, eyes, glasses */
      '<path d="M146 238 Q166 228 186 238 M214 238 Q234 228 254 238" stroke="' + HAIR_D + '" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="166" cy="262" rx="7" ry="8" fill="#2B2B2B"/><ellipse cx="234" cy="262" rx="7" ry="8" fill="#2B2B2B"/>' +
      '<circle cx="166" cy="262" r="26" fill="none" stroke="' + DEEP + '" stroke-width="4"/>' +
      '<circle cx="234" cy="262" r="26" fill="none" stroke="' + DEEP + '" stroke-width="4"/>' +
      '<path d="M192 260 Q200 254 208 260" stroke="' + DEEP + '" stroke-width="4" fill="none"/>' +
      /* cheeks, nose, smile */
      '<circle cx="146" cy="300" r="14" fill="' + TERRA + '" opacity=".28"/><circle cx="254" cy="300" r="14" fill="' + TERRA + '" opacity=".28"/>' +
      '<path d="M200 270 Q194 292 204 296" stroke="' + SKIN_D + '" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M168 312 Q200 342 232 312" stroke="#8A4A3A" stroke-width="6" fill="none" stroke-linecap="round"/>'
    );
  }

  var scenes = [
    /* 0: church arch + warm sky */
    function () {
      return (
        '<rect width="400" height="500" fill="#EBC3B3"/>' +
        '<circle cx="82" cy="96" r="42" fill="#F6DDD2"/>' +
        '<path d="M252 330 V120 a56 56 0 0 1 112 0 V330 Z" fill="#F6DDD2"/>' +
        '<path d="M276 330 V124 a32 32 0 0 1 64 0 V330 Z" fill="#DFA793"/>' +
        '<path d="M308 40 V74 M294 56 H322" stroke="' + TERRA + '" stroke-width="7" stroke-linecap="round"/>' +
        '<rect y="440" width="400" height="60" fill="#D9A894"/>' +
        face()
      );
    },
    /* 1: hands on the walker grips */
    function () {
      return (
        '<rect width="400" height="500" fill="#CFE0D6"/>' +
        '<path d="M0 360 H400 V500 H0 Z" fill="#B9D0C3"/>' +
        face() +
        '<path d="M112 420 L104 462 M288 420 L296 462" stroke="' + PINE + '" stroke-width="52" stroke-linecap="round"/>' +
        '<rect x="34" y="452" width="150" height="30" rx="15" fill="' + TERRA + '"/>' +
        '<rect x="216" y="452" width="150" height="30" rx="15" fill="' + TERRA + '"/>' +
        '<ellipse cx="102" cy="458" rx="26" ry="20" fill="' + SKIN + '"/><ellipse cx="298" cy="458" rx="26" ry="20" fill="' + SKIN + '"/>'
      );
    },
    /* 2: a call with family */
    function () {
      return (
        '<rect width="400" height="500" fill="' + PINE + '"/>' +
        '<circle cx="320" cy="90" r="64" fill="#2B6551"/>' +
        '<circle cx="64" cy="420" r="90" fill="#2B6551"/>' +
        face() +
        '<rect x="262" y="320" width="84" height="150" rx="18" fill="' + DEEP + '" stroke="' + MIST + '" stroke-width="6"/>' +
        '<rect x="276" y="340" width="56" height="30" rx="10" fill="' + MIST + '"/>' +
        '<rect x="276" y="378" width="40" height="22" rx="8" fill="' + TERRA + '"/>' +
        '<path d="M304 424 c-8 -8 -16 -14 -16 -22 a8 8 0 0 1 16 -3 a8 8 0 0 1 16 3 c0 8 -8 14 -16 22 z" fill="' + TERRA + '"/>' +
        '<ellipse cx="258" cy="440" rx="24" ry="19" fill="' + SKIN + '"/>'
      );
    }
  ];

  function elena(i) {
    var s = scenes[i % scenes.length]();
    return '<svg viewBox="0 0 400 500" role="img" aria-hidden="true" focusable="false">' + s + '</svg>';
  }

  window.Art = { elena: elena };
})();
