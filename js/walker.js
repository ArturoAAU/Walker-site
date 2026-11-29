/* =====================================================================
   walker.js
   Draws the stand-in walker (side view, facing right) and works out how it
   sits on uneven ground. Everything is in "local" units where the floor is
   at y = 400 and the rear wheel centre is at (130, 360).
   When the final render is ready, set walker.image in content.js.
   ===================================================================== */
(function () {
  "use strict";

  var G = {
    rear:   { x: 130, y: 360, r: 40 },
    front:  { x: 336, y: 368, r: 32 },
    sensor: { x: 336, y: 241 },
    grip:   { x: 92,  y: 156 },
    depth:  { x: 22,  y: -12 }          // offset of the far side frame
  };
  G.span = G.front.x - G.rear.x;
  G.rest = Math.atan2(G.front.y - G.rear.y, G.span);

  function spokes(len) {
    var s = "";
    for (var i = 0; i < 5; i++) {
      s += '<path d="M0 0 L0 ' + (-len) + '" transform="rotate(' + (i * 72) + ')"/>';
    }
    return s;
  }

  function wheel(cx, cy, R, tire, rim, hub, spinClass) {
    return (
      '<g transform="translate(' + cx + ' ' + cy + ')">' +
        '<circle class="tire" r="' + (R - tire / 2) + '" stroke-width="' + tire + '"/>' +
        '<circle class="rim" r="' + rim + '"/>' +
        '<g class="spin ' + spinClass + '"><g class="spokes">' + spokes(rim - 2) + '</g>' +
        '<circle class="hub" r="' + hub + '"/></g>' +
      '</g>'
    );
  }

  var FRAME =
    '<path class="frame" d="M134 352 L124 160 L300 205 L314 328"/>' +
    '<path class="frame" d="M131 318 L309 302"/>' +
    '<path class="frame" d="M124 160 L84 154"/>' +
    '<path class="frame fork" d="M314 322 C312 346 328 354 338 366"/>';

  function markup() {
    var d = G.depth;
    var far =
      '<g class="far" transform="translate(' + d.x + ' ' + d.y + ')">' +
        FRAME +
        wheel(G.rear.x, G.rear.y, G.rear.r, 12, 27, 8, "spin-rf") +
        wheel(G.front.x, G.front.y, G.front.r, 10, 20, 6, "spin-ff") +
      '</g>';

    var cross =
      '<g class="cross">' +
        '<path d="M124 160 L' + (124 + d.x) + ' ' + (160 + d.y) + '"/>' +
        '<path d="M300 205 L' + (300 + d.x) + ' ' + (205 + d.y) + '"/>' +
        '<path d="M131 318 L' + (131 + d.x) + ' ' + (318 + d.y) + '"/>' +
        '<path d="M309 302 L' + (309 + d.x) + ' ' + (302 + d.y) + '"/>' +
      '</g>' +
      '<path class="grip far-grip" d="M' + (84 + d.x) + ' ' + (154 + d.y) + ' L' + (110 + d.x) + ' ' + (158 + d.y) + '"/>';

    var near =
      '<g class="near">' +
        FRAME +
        '<rect class="batt" x="168" y="312" width="88" height="34" rx="9"/>' +
        '<circle class="led" cx="182" cy="329" r="4.5"/>' +
        '<rect class="batt-line" x="196" y="326" width="48" height="6" rx="3"/>' +
        '<rect class="sensor" x="304" y="232" width="32" height="18" rx="5"/>' +
        '<circle class="lens" cx="314" cy="241" r="3.4"/><circle class="lens" cx="326" cy="241" r="3.4"/>' +
        wheel(G.rear.x, G.rear.y, G.rear.r, 12, 27, 9, "spin-rr") +
        wheel(G.front.x, G.front.y, G.front.r, 10, 20, 7, "spin-fr") +
        '<path class="grip" d="M78 153 L112 159"/>' +
        '<path class="grip-band" d="M86 154.5 L104 157.7"/>' +
      '</g>';

    var fx =
      '<g class="fx fx-fork"><path class="hl" d="M314 322 C312 346 328 354 338 366"/>' +
        '<circle class="ring" cx="338" cy="366" r="40"/></g>' +

      '<g class="fx fx-sensor"><circle class="pulse" cx="' + G.sensor.x + '" cy="' + G.sensor.y + '" r="10"/>' +
        '<circle class="pulse p2" cx="' + G.sensor.x + '" cy="' + G.sensor.y + '" r="10"/></g>' +

      '<g class="fx fx-vib">' +
        '<circle class="ripple" cx="' + G.grip.x + '" cy="' + G.grip.y + '" r="26"/>' +
        '<circle class="ripple r2" cx="' + G.grip.x + '" cy="' + G.grip.y + '" r="26"/>' +
        '<circle class="ripple r3" cx="' + G.grip.x + '" cy="' + G.grip.y + '" r="26"/>' +
      '</g>' +

      '<g class="fx fx-motor">' +
        '<circle class="glow" cx="' + G.rear.x + '" cy="' + G.rear.y + '" r="31"/>' +
        '<circle class="ring" cx="' + G.rear.x + '" cy="' + G.rear.y + '" r="46"/>' +
        '<circle class="glow g2" cx="' + (G.rear.x + d.x) + '" cy="' + (G.rear.y + d.y) + '" r="31"/>' +
      '</g>' +

      '<g class="fx fx-brake">' +
        '<circle class="lock" cx="' + G.rear.x + '" cy="' + G.rear.y + '" r="46"/>' +
        '<circle class="lock" cx="' + G.front.x + '" cy="' + G.front.y + '" r="38"/>' +
        '<g class="impact-g"><circle class="impact" cx="' + G.grip.x + '" cy="' + G.grip.y + '" r="14"/>' +
        '<circle class="impact i2" cx="' + G.grip.x + '" cy="' + G.grip.y + '" r="14"/></g>' +
      '</g>' +

      '<g class="fx fx-signal">' +
        '<path class="arc a1" d="M186 158 A36 36 0 0 1 238 158"/>' +
        '<path class="arc a2" d="M170 150 A64 64 0 0 1 254 150"/>' +
        '<path class="arc a3" d="M154 142 A92 92 0 0 1 270 142"/>' +
      '</g>' +

      '<g class="fx fx-load-near"><circle class="glow" cx="' + G.grip.x + '" cy="' + G.grip.y + '" r="30"/></g>' +
      '<g class="fx fx-load-far"><circle class="glow" cx="' + (G.grip.x + d.x + 6) + '" cy="' + (G.grip.y + d.y + 2) + '" r="24"/></g>';

    return far + cross + near + fx;
  }

  /* Height of the wheel centre when a wheel of radius R rolls over the ground
     (gy maps a world x to the ground's y in SVG units, y down). */
  function wheelY(cx, R, gy) {
    var best = Infinity;
    for (var dx = -R; dx <= R; dx += 3) {
      var y = gy(cx + dx) - Math.sqrt(Math.max(0, R * R - dx * dx));
      if (y < best) best = y;
    }
    return best;
  }

  /* Pose of the walker with its rear wheel centre at world x = X. */
  function pose(X, gy) {
    var xr = X, xf = X + G.span;
    var yr = wheelY(xr, G.rear.r, gy);
    var yf = wheelY(xf, G.front.r, gy);
    var ang = Math.atan2(yf - yr, xf - xr) - G.rest;
    var deg = ang * 180 / Math.PI;
    var c = Math.cos(ang), s = Math.sin(ang);
    var sx = G.sensor.x - G.rear.x, sy = G.sensor.y - G.rear.y;
    return {
      x: xr, y: yr, deg: deg,
      transform: "translate(" + xr.toFixed(2) + " " + yr.toFixed(2) + ") rotate(" + deg.toFixed(3) + ") translate(" + (-G.rear.x) + " " + (-G.rear.y) + ")",
      sensor: { x: xr + sx * c - sy * s, y: yr + sx * s + sy * c },
      spinRear: (X / G.rear.r) * 57.2958,
      spinFront: ((X + G.span) / G.front.r) * 57.2958
    };
  }

  window.Walker = { G: G, markup: markup, pose: pose, wheelY: wheelY };

  /* ===================================================================
     The real walker (3D model). Same idea as the stand-in above, but the
     numbers come from the CAD file. Lengths are in metres, measured from
     the rear axle centre (x forward, y up); K turns metres into the units
     of the animation stage.
     =================================================================== */
  var K = 300;
  var M = {
    r: 0.1016,                                    // rear and front wheel radius
    front: { open: { x: 0.410, y: 0.0000 }, curb: { x: 0.358, y: 0.0056 }, r: 0.1016 },
    guide: { open: { x: 0.532, y: 0.0880 }, curb: { x: 0.503, y: 0.0466 }, r: 0.0475 },
    liftMax: 0.046                                // how far the front wheel rises in the curb pose
  };
  function mix(a, b, t) { return a + (b - a) * t; }

  /* Pose of the real walker with its rear axle at world x = X (stage units, y down).
     Returns the pitch in degrees (nose up is positive), the rear axle height,
     how far the curb rocker has swung (0 to 1) and the wheel spin. */
  function pose3(X, gy) {
    var rr = M.r * K, yr = wheelY(X, rr, gy);
    function wheels(c) {
      return [
        { x: mix(M.front.open.x, M.front.curb.x, c) * K, y: mix(M.front.open.y, M.front.curb.y, c) * K, r: M.front.r * K },
        { x: mix(M.guide.open.x, M.guide.curb.x, c) * K, y: mix(M.guide.open.y, M.guide.curb.y, c) * K, r: M.guide.r * K }
      ];
    }
    function place(w, th) {
      var cs = Math.cos(th), sn = Math.sin(th);
      return { x: X + w.x * cs - w.y * sn, y: yr - (w.x * sn + w.y * cs) };
    }
    function solve(c) {
      var W = wheels(c), lo = -0.5, hi = 0.9;
      for (var i = 0; i < 18; i++) {
        var mid = (lo + hi) / 2, worst = -Infinity;
        for (var j = 0; j < W.length; j++) {
          var p = place(W[j], mid), d = p.y - wheelY(p.x, W[j].r, gy);
          if (d > worst) worst = d;
        }
        if (worst > 0) lo = mid; else hi = mid;
      }
      var p0 = place(W[0], hi);
      return { th: hi, clear: wheelY(p0.x, W[0].r, gy) - p0.y };
    }
    /* the curb rocker swings while a step is under the front wheel */
    var xf = X + M.front.open.x * K, rf = M.front.r * K;
    var rise = gy(xf - 2 * rf) - gy(xf + rf);
    var t = Math.min(1, Math.max(0, (rise - 14) / 20)), c = t * t * (3 - 2 * t);
    var b = solve(c);
    return {
      x: X, y: yr, deg: b.th * 57.29578, curb: c,
      spinRear: X / rr, spinFront: (X + M.front.open.x * K) / (M.front.r * K)
    };
  }

  window.Walker.K = K;
  window.Walker.M3 = M;
  window.Walker.pose3 = pose3;
})();
