/* =====================================================================
   main.js
   Builds the page from content.js and runs the scroll animations.
   You should not need to edit this file to change words, prices or links.
   ===================================================================== */
(function () {
  "use strict";

  const S = window.SITE, Walker = window.Walker, Art = window.Art;
  const reduce = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const WALKER_IMG = S.walker && S.walker.image;
  const MODEL_DIR = S.walker && S.walker.model;
  const WANT_3D = !!(MODEL_DIR && !WALKER_IMG);
  const now = () => performance.now() / 1000;
  const three = { on: false, model: null };     // filled in once the 3D walker has loaded
  const root = document.documentElement;
  const SCENES = ["curb", "sensors", "haptics", "hill", "fall", "rehab"];

  /* ---------------------------------------------------------------- *
   *  Small helpers
   * ---------------------------------------------------------------- */
  function appButton(cls, label) {
    const url = S.app && S.app.url;
    const attrs = url ? `href="${esc(url)}" target="_blank" rel="noopener"` : `href="#app"`;
    return `<a class="btn ${cls}" ${attrs}>${esc(label || S.app.buttonLabel)}</a>`;
  }

  function walkerMarkup() {
    if (WALKER_IMG) {
      return `<image class="walker-img" href="${esc(WALKER_IMG)}" x="60" y="100" width="340" height="300" preserveAspectRatio="xMinYMax meet"></image>`;
    }
    return Walker.markup();
  }

  function rig(g) {
    g.innerHTML = `<g class="walker">${walkerMarkup()}</g>`;
    const rear = $$(".spin-rr,.spin-rf", g), front = $$(".spin-fr,.spin-ff", g);
    return {
      g,
      set(pose, outer) {
        g.setAttribute("transform", (outer ? outer + " " : "") + pose.transform);
        const a = `rotate(${pose.spinRear.toFixed(1)})`, b = `rotate(${pose.spinFront.toFixed(1)})`;
        rear.forEach(e => e.setAttribute("transform", a));
        front.forEach(e => e.setAttribute("transform", b));
      }
    };
  }

  /* ---------------------------------------------------------------- *
   *  Rendering
   * ---------------------------------------------------------------- */
  function renderNav() {
    const links = (S.nav || []).map(n => `<li><a href="${esc(n.href)}">${esc(n.label)}</a></li>`).join("");
    return `
      <a class="brand" href="#top">${esc(S.brand.name)}</a>
      <nav aria-label="Main"><ul>${links}</ul></nav>
      ${appButton("btn-solid btn-sm")}`;
  }

  const shadowDef = id => '<radialGradient id="' + id + '"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".6" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>';

  function renderHero() {
    return `
    <section class="hero" id="top" data-hero>
      <div class="hero-pin">
        <div class="hero-copy">
          <h1>${esc(S.brand.headline)}</h1>
          <div class="hero-side">
            <p class="lead">${esc(S.hero.lead)}</p>
            <div class="actions">${appButton("btn-solid")}<a class="btn btn-ghost" href="#features">${esc(S.hero.secondaryButton)}</a></div>
          </div>
        </div>
        <div class="hero-stage">
          <svg class="hero-svg" aria-hidden="true" focusable="false"><defs>${shadowDef("shH")}</defs><g class="hero-ground"></g><g class="hero-walker"></g></svg>
          <canvas class="hero-3d" aria-hidden="true"></canvas>
        </div>
        <p class="hero-foot"><span>${esc(S.hero.challenge)}</span><span>${esc(S.hero.school)}</span></p>
      </div>
    </section>`;
  }

  function renderNeed() {
    const words = String(S.need).split(/\s+/).map(w => `<span class="w">${esc(w)}</span>`).join(" ");
    return `
    <section class="need" id="need" data-need>
      <div class="need-pin"><p class="need-text">${words}</p></div>
    </section>`;
  }

  const meter = (label, key, tone) =>
    `<div class="meter" data-meter="${key}"><span class="m-label">${esc(label)}</span><span class="track"><span class="fill ${tone || ""}"></span></span></div>`;

  function hudHTML(f) {
    const h = f.hud || [];
    const chip = t => (t ? `<span class="chip"><i></i>${esc(t)}</span>` : "");
    const note = t => (t ? `<p class="hud-note">${esc(t)}</p>` : "");
    switch (f.scene) {
      case "sensors": return `<div class="chips">${h.map(chip).join("")}</div>${note(f.hudNote)}`;
      case "haptics": return `<div class="chips">${h.map(chip).join("")}</div>${meter("Speed", "speed", "terra")}${note(f.hudSpeed)}`;
      case "hill":    return meter(h[0] || "Your effort", "effort", "mist") + meter(h[1] || "Motor assist", "assist", "terra");
      case "fall":
        return `<ol class="seq-list">${h.map((t, i) => `<li class="seq" data-at="${[0.12, 0.38, 0.62][i] || 0.9}"><i></i>${esc(t)}</li>`).join("")}</ol>` +
               (f.alert ? `<p class="bubble">${esc(f.alert)}</p>` : "");
      case "rehab":   return meter(h[0] || "Left handle", "left", "terra") + meter(h[1] || "Right handle", "right", "terra") + note(f.hudNote);
      default:        return `<div class="chips">${h.map(chip).join("")}</div>${note(f.hudNote)}`;
    }
  }

  function renderFeatures() {
    const feats = (S.features || []).map(f => Object.assign({}, f, { scene: SCENES.indexOf(f.scene) >= 0 ? f.scene : "curb" }));
    const steps = feats.map((f, i) => `
      <article class="step" data-scene="${f.scene}" data-i="${i}">
        <h3>${esc(f.title)}</h3>
        <p>${esc(f.text)}</p>
      </article>`).join("");
    const bar = feats.map((f, i) => `<button type="button" class="seg" data-i="${i}" aria-label="${esc(f.title)}"></button>`).join("");
    const huds = feats.map((f, i) => `<div class="hud-pane" data-i="${i}" data-scene="${f.scene}">${hudHTML(f)}</div>`).join("");
    const rays = Array.from({ length: 8 }, () => `<line class="ray"/>`).join("");

    return `
    <section class="features" id="features" data-features>
      <div class="wrap features-head"><h2 class="sec-title on-dark">${esc(S.featuresTitle)}</h2></div>
      <div class="features-grid wrap">
        <div class="steps">
          <div class="features-intro"><h2 class="sec-title on-dark" aria-hidden="true">${esc(S.featuresTitle)}</h2></div>
          ${steps}
        </div>
        <div class="stage-col">
          <div class="stage">
            <div class="stage-bar" role="group" aria-label="Features">${bar}</div>
            <div class="stage-view">
              <svg class="stage-svg" viewBox="0 66 800 384" preserveAspectRatio="xMidYMax meet" focusable="false" role="img" aria-label="Animation of the walker for the feature being described">
                <defs>
                  <linearGradient id="fanGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stop-color="#C86D51" stop-opacity=".5"/><stop offset="1" stop-color="#C86D51" stop-opacity=".05"/>
                  </linearGradient>
                  ${shadowDef("shS")}
                </defs>
                <path class="ground-fill" d=""/>
                <path class="ground-line" d=""/>
                <ellipse class="contact c1" fill="url(#shS)" rx="34" ry="6"/><ellipse class="contact c2" fill="url(#shS)" rx="34" ry="6"/>
                <g class="beams"><polygon class="fan" points=""/>${rays}</g>
                <g class="hazards">
                  <g class="obstacle"><rect x="590" y="338" width="48" height="62" rx="8"/><rect class="lid" x="584" y="330" width="60" height="14" rx="6"/></g>
                  <g class="brackets">
                    <rect x="418" y="372" width="94" height="62" rx="14"/>
                    <rect x="574" y="318" width="80" height="90" rx="14"/>
                    <rect x="662" y="352" width="132" height="96" rx="14"/>
                  </g>
                </g>
              </svg>
              <canvas class="stage-3d" aria-hidden="true"></canvas>
              <svg class="stage-fx" viewBox="0 66 800 384" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false"><g class="walker-rig"></g></svg>
            </div>
            <div class="hud">${huds}</div>
          </div>
        </div>
      </div>
    </section>`;
  }

  function renderSpecs() {
    const viz = {
      fold: `<div class="viz fold-wrap"><canvas class="fold-3d" aria-hidden="true"></canvas><svg class="viz-fold" viewBox="0 0 240 130" aria-hidden="true" focusable="false">
               <rect class="trunk" x="62" y="36" width="160" height="58" rx="12"/>
               <g class="fold-g" stroke-linecap="round">
                 <line class="r1" x1="88" x2="206" stroke-width="8"/><line class="r2" x1="88" x2="206" stroke-width="8"/>
                 <line class="c1" x1="104" x2="104" stroke-width="7"/><line class="c2" x1="190" x2="190" stroke-width="7"/>
                 <circle class="h1" cx="84" r="8"/><circle class="h2" cx="84" r="8"/>
               </g></svg></div>`,
      battery: `<div class="viz viz-batt" aria-hidden="true"><div class="batt-body"><div class="batt-fill"></div></div><div class="batt-tip"></div></div>`,
      offline: `<svg class="viz viz-off" viewBox="0 0 120 100" aria-hidden="true" focusable="false">
                  <g fill="none" stroke-linecap="round" stroke-width="8">
                    <path d="M16 38 A62 62 0 0 1 104 38"/><path d="M33 56 A38 38 0 0 1 87 56"/><path d="M49 73 A14 14 0 0 1 71 73"/>
                  </g><circle cx="60" cy="88" r="6"/>
                  <path class="slash" d="M20 8 L102 94" stroke-width="9" stroke-linecap="round" fill="none"/></svg>`,
      weight: ""
    };
    const items = (S.specs || []).map(s => `
      <div class="spec" data-kind="${esc(s.kind)}">
        <div class="spec-main">
          <p class="big"><span class="pre">${esc(s.prefix || "")}</span><span class="num" data-final="${esc(s.big)}">${esc(s.big)}</span>${s.unit ? `<span class="unit">${esc(s.unit)}</span>` : ""}</p>
          ${viz[s.kind] || ""}
        </div>
        <p class="spec-text">${esc(s.text)}</p>
      </div>`).join("");
    return `
    <section class="specs" id="specs">
      <div class="wrap">
        <h2 class="sec-title">${esc(S.specsTitle)}</h2>
        <div class="spec-grid">${items}</div>
      </div>
    </section>`;
  }

  function renderInside() {
    const I = S.inside;
    if (!I || !(I.steps || []).length) return "";
    const steps = I.steps.map((t, i) => `
      <article class="step" data-i="${i}" data-parts="${esc(t.parts)}">
        <h3>${esc(t.title)}</h3>
        <p>${esc(t.text)}</p>
      </article>`).join("");
    const bar = I.steps.map((t, i) => `<button type="button" class="seg" data-i="${i}" aria-label="${esc(t.label)}"></button>`).join("");
    return `
    <section class="inside" id="inside" data-inside>
      <div class="wrap"><h2 class="sec-title on-dark">${esc(I.title)}</h2><p class="inside-lead">${esc(I.lead)}</p></div>
      <div class="inside-grid wrap">
        <div class="steps">${steps}</div>
        <div class="inside-col">
          <div class="stage">
            <div class="stage-bar" role="group" aria-label="Parts of the walker">${bar}</div>
            <div class="inside-view">
              <canvas class="inside-3d" role="img" aria-label="${esc(I.alt || "3D view inside the walker")}"></canvas>
              <p class="callout" aria-hidden="true"><i></i><b></b></p>
            </div>
          </div>
        </div>
      </div>
    </section>`;
  }

  function renderElena() {
    const E = S.elena;
    const li = a => (a || []).map(t => `<li>${esc(t)}</li>`).join("");
    const quotes = (E.quotes || []).map((q, i) => {
      const pic = q.image
        ? `<img src="${esc(q.image)}" alt="${esc(q.imageAlt || "")}" loading="lazy">`
        : `<div class="art" role="img" aria-label="${esc(q.imageAlt || "Illustration of Elena")}">${Art.elena(i)}</div>`;
      return `
      <figure class="quote ${i % 2 ? "flip" : ""}">
        <div class="pic">${pic}</div>
        <div class="say"><blockquote><p>“${esc(q.text)}”</p></blockquote><figcaption>${esc(q.who)}</figcaption></div>
      </figure>`;
    }).join("");
    return `
    <section class="elena" id="elena">
      <div class="wrap">
        <h2 class="sec-title">${esc(E.title)}</h2>
        <div class="ba" data-state="before">
          <div class="ba-ctl" role="group" aria-label="Elena’s story">
            <button type="button" data-ba="before" aria-pressed="true">${esc(E.beforeLabel)}</button>
            <button type="button" data-ba="after" aria-pressed="false">${esc(E.afterLabel)}</button>
          </div>
          <ul class="ba-list" data-list="before">${li(E.before)}</ul>
          <ul class="ba-list" data-list="after">${li(E.after)}</ul>
        </div>
        <div class="quotes">${quotes}</div>
        <p class="persona">${esc(E.persona)}</p>
      </div>
    </section>`;
  }

  function renderApp() {
    const A = S.app;
    const splash = `
        <div class="mock splash">
          <div class="mock-top"><strong>Elena\u2019s Rollator</strong></div>
          <div class="mock-body"><p class="mock-title">${esc(A.title)}</p></div>
          ${appButton("btn-solid", A.buttonLabel)}
        </div>`;
    const screen = A.url
      ? (A.embed !== false ? `<iframe src="${esc(A.url)}" title="${esc(A.title)}" loading="lazy" allow="clipboard-write"></iframe>` : splash)
      : `
        <div class="mock" data-state="ok">
          <div class="mock-top"><strong>Elena’s Rollator</strong><span class="mock-batt">Battery good</span></div>
          <div class="mock-body">
            <p class="mock-title" data-mt>Out for a walk</p>
            <p class="mock-sub" data-ms>Church Walk, 1.8 km so far</p>
            <p class="mock-banner" data-mb>All clear. Walking at an easy pace.</p>
          </div>
          <div class="mock-actions">
            <button type="button" data-act="hazard">Simulate a hazard</button>
            <button type="button" data-act="fall">Simulate a fall</button>
            <button type="button" data-act="ok" class="quiet">Back to normal</button>
          </div>
          <button type="button" class="mock-love" data-act="love">Send encouragement</button>
        </div>`;
    return `
    <section class="appsec" id="app">
      <div class="wrap app-grid">
        <div class="app-copy">
          <h2 class="sec-title on-dark">${esc(A.title)}</h2>
          <p>${esc(A.text)}</p>
          ${A.url ? "" : `<p class="app-hint">${esc(A.hint)}</p>`}
          <div class="actions">${A.url ? appButton("btn-solid", A.fullScreenLabel) : ""}</div>
          ${A.url ? "" : `<p class="app-note">${esc(A.previewNote)}</p>`}
        </div>
        <div class="phone-wrap"><div class="phone"><div class="phone-screen">${screen}</div></div></div>
      </div>
    </section>`;
  }

  function renderPlans() {
    const P = S.plans;
    const mail = (P.contactEmail || "").trim();
    const cards = (P.items || []).map(p => `
      <article class="plan ${p.featured ? "featured" : ""}">
        <h3>${esc(p.name)}</h3>
        <p class="price">${esc(p.price)}</p>
        <p class="price-unit">${esc(p.unit)}</p>
        <p class="plan-text">${esc(p.text)}</p>
        ${mail ? `<a class="btn ${p.featured ? "btn-solid" : "btn-line"}" href="mailto:${esc(mail)}?subject=${encodeURIComponent(p.name + " - Adaptive Smart Rollator")}">${esc(P.ctaLabel)}</a>` : ""}
      </article>`).join("");
    const C = P.compare, max = C.axisMax;
    const rows = C.rows.map((r, i) => `
      <div class="crow ${i ? "ours" : "theirs"}">
        <p class="clabel">${esc(r.label)}</p>
        <div class="ctrack"><span class="cseg ${r.open ? "open" : ""}" style="left:${(r.from / max * 100).toFixed(2)}%;width:${((r.to - r.from) / max * 100).toFixed(2)}%"></span></div>
        <p class="cval">${esc(r.display)}</p>
      </div>`).join("");
    const ticks = [0, 1000, 2000, 3000, 4000, 5000].map(v => `<span style="left:${(v / max * 100)}%">${v === 0 ? "$0" : "$" + v.toLocaleString("en-US") + (v === max ? "+" : "")}</span>`).join("");
    return `
    <section class="plans" id="plans">
      <div class="wrap">
        <h2 class="sec-title">${esc(P.title)}</h2>
        <div class="plan-grid">${cards}</div>
        <div class="compare" data-compare>
          <h3>${esc(C.title)}</h3>
          <div class="cbars">${rows}<div class="caxis" aria-hidden="true">${ticks}</div></div>
        </div>
      </div>
    </section>`;
  }

  function renderFooter() {
    const F = S.footer;
    const logo = F.schoolLogo
      ? `<img class="school-logo" src="${esc(F.schoolLogo)}" alt="${esc(F.schoolLogoAlt)}">`
      : `<p class="school-mark"><strong>${esc(F.schoolName)}</strong><span>${esc(F.schoolPlace)}</span></p>`;
    return `
      <div class="wrap">
        <h2 class="closing">${esc(S.brand.closing)}</h2>
      </div>
      <div class="foot-stage">
        <svg class="foot-svg" aria-hidden="true" focusable="false"><defs>${shadowDef("shF")}</defs><g class="foot-ground"></g><g class="foot-walker"></g></svg>
        <canvas class="foot-3d" aria-hidden="true"></canvas>
      </div>
      <div class="wrap foot-grid">
        <div class="school">
          ${logo}
          <address>${esc(F.address)}<br><a href="${esc(F.schoolUrl)}" target="_blank" rel="noopener">${esc(F.schoolUrlLabel)}</a></address>
        </div>
        <div class="team">
          <p><strong>${esc(F.team)}</strong></p>
          <p>${esc(F.challenge)}</p>
          ${F.email ? `<p><a href="mailto:${esc(F.email)}">${esc(F.email)}</a></p>` : ""}
        </div>
      </div>
      <p class="wrap note">${esc(F.note)}</p>`;
  }

  function build() {
    document.title = S.meta.title;
    const md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", S.meta.description);
    $("#nav").innerHTML = renderNav();
    $("#main").innerHTML = renderHero() + renderNeed() + renderFeatures() + renderSpecs() + renderInside() + renderElena() + renderApp() + renderPlans();
    $("#contact").innerHTML = renderFooter();
  }

  /* ---------------------------------------------------------------- *
   *  Scroll scenes
   * ---------------------------------------------------------------- */
  const flat = () => 400;
  const M_AXLE = 0.1016;                          // height of the wheel axles above the floor, in metres
  let vw = innerWidth, vh = innerHeight;

  /* ----- Hero: walker rolls along the pavement as you scroll ----- */
  const hero = { el: null };
  function heroInit() {
    hero.el = $("[data-hero]");
    hero.svg = $(".hero-svg", hero.el);
    hero.cv = $(".hero-3d", hero.el);
    hero.copy = $(".hero-copy", hero.el);
    heroMeasure();
  }
  function heroMeasure() {
    const b = hero.svg.getBoundingClientRect();
    hero.w = b.width; hero.h = b.height;
    hero.svg.setAttribute("viewBox", `0 0 ${hero.w} ${hero.h}`);
    const fh = $(".hero-foot", hero.el).offsetHeight || 40;
    hero.gy = hero.h - fh;
    const narrow = hero.w < 700;
    hero.s = Math.max(0.3, Math.min(hero.w * (narrow ? 0.64 : 0.4) / 330, (hero.gy - 14) / 262));
    hero.ppm = Math.max(140, Math.min((hero.gy - 30) / 0.892, hero.w * (narrow ? 0.72 : 0.52) / 0.95));
    $(".hero-ground", hero.el).innerHTML =
      `<rect x="0" y="${hero.gy}" width="${hero.w}" height="${hero.h - hero.gy}" fill="rgba(243,246,244,.08)"/>` +
      `<line x1="0" x2="${hero.w}" y1="${hero.gy}" y2="${hero.gy}" stroke="#F3F6F4" stroke-width="3"/>` +
      `<ellipse class="hero-shadow" fill="url(#shH)" cx="-999" cy="${hero.gy}" rx="${(0.5 * hero.ppm).toFixed(1)}" ry="${(0.07 * hero.ppm).toFixed(1)}"/>`;
    hero.shadow = $(".hero-shadow", hero.el);
    if (hero.st3) { hero.st3.measure(); hero.st3.fitPersp(hero.ppm, hero.gy, 0, 0.3); }
  }
  function heroUpdate() {
    const r = hero.el.getBoundingClientRect();
    const total = Math.max(1, r.height - vh);
    const p = reduce ? 0.55 : clamp(-r.top / total);
    if (three.on) {
      if (r.bottom > -50 && r.top < vh + 50) hero3d(p);
    } else if (hero.rig) {
      const s = hero.s;
      const xStart = hero.w < 700 ? 34 : -80;
      const xEnd = Math.max(xStart + 40, hero.w / s - 300);
      const X = lerp(xStart, xEnd, p);
      const pose = Walker.pose(X, flat);
      hero.rig.set(pose, `translate(0 ${(hero.gy - 400 * s).toFixed(1)}) scale(${s.toFixed(4)})`);
    }
    const fade = smooth(0.7, 0.98, p);
    hero.copy.style.opacity = (1 - fade).toFixed(3);
    hero.copy.style.transform = `translateY(${(-p * 36).toFixed(1)}px)`;
  }
  /* the real walker: it rolls across while it turns from three-quarter view to side view */
  function hero3d(p) {
    const w = hero.w, narrow = w < 700, ppm = hero.ppm, rig = hero.rig3;
    const px = lerp(narrow ? w * 0.46 : -w * 0.03, narrow ? w * 0.66 : w * 0.72, p);
    const x0 = narrow ? w * 0.46 : -w * 0.03;
    const dist = (px - x0) / ppm;
    const e = 1 - Math.pow(1 - p, 2);
    rig.root.position.set((px - w / 2) / ppm - 0.25, M_AXLE, 0);
    rig.root.rotation.set(0, -lerp(40, 7, e) * Math.PI / 180, 0);
    rig.spin.rear = rig.spin.front = -dist / 0.1016; rig.spin.guide = -dist / 0.0475;
    rig.apply(now());
    hero.st3.draw();
    if (hero.shadow) hero.shadow.setAttribute("cx", px.toFixed(1));
  }

  /* ----- Need: words light up one by one ----- */
  const need = {};
  function needInit() {
    need.el = $("[data-need]");
    need.words = $$(".w", need.el);
  }
  function needUpdate() {
    const r = need.el.getBoundingClientRect();
    const total = Math.max(1, r.height - vh);
    const p = reduce ? 1 : clamp(-r.top / total);
    const n = need.words.length;
    need.words.forEach((w, i) => {
      const o = clamp((p / 0.82 * (n + 4) - i) / 4, 0, 1);
      w.style.opacity = (0.16 + 0.84 * o).toFixed(3);
    });
  }

  /* ----- Features: the pinned stage ----- */
  const Hf = {
    curb:    x => 46 * smooth(405, 431, x),
    sensors: x => -22 * (smooth(428, 438, x) - smooth(492, 502, x)) - 20 * smooth(676, 682, x) - 20 * smooth(728, 734, x),
    haptics: () => 0,
    hill:    x => 8 * Math.log(1 + Math.exp((x - 215) / 40)),
    fall:    () => 0,
    rehab:   () => 0
  };
  const Xf = {
    curb:    p => lerp(40, 480, clamp((p - 0.08) / 0.84)),
    sensors: p => lerp(90, 150, p),
    haptics: p => { const q = clamp((p - 0.05) / 0.85); return 70 + 170 * (1 - (1 - q) * (1 - q)); },
    hill:    p => lerp(60, 330, clamp((p - 0.05) / 0.9)),
    fall:    () => 300,
    rehab:   p => lerp(300, 330, p)
  };

  const st = { w: { curb: 1, sensors: 0, haptics: 0, hill: 0, fall: 0, rehab: 0 }, X: 40, active: -1, scene: "curb", p: 0 };
  const stage = {};

  function stageInit() {
    stage.el = $("[data-features]");
    stage.steps = $$(".step", stage.el);
    stage.segs = $$(".seg", stage.el);
    stage.panes = $$(".hud-pane", stage.el);
    stage.col = $(".stage-col", stage.el);
    stage.view = $(".stage-view", stage.el);
    stage.svg = $(".stage-svg", stage.el);
    stage.cv = $(".stage-3d", stage.el);
    stage.fxsvg = $(".stage-fx", stage.el);
    stage.groundFill = $(".ground-fill", stage.svg);
    stage.groundLine = $(".ground-line", stage.svg);
    stage.beams = $(".beams", stage.svg);
    stage.fan = $(".fan", stage.svg);
    stage.rays = $$(".ray", stage.svg);
    stage.obstacle = $(".obstacle", stage.svg);
    stage.brackets = $(".brackets", stage.svg);
    stage.contacts = $$(".contact", stage.svg);
    stage.fx = {}; stage.locks = []; stage.impacts = []; stage.anc = [];
    stage.segs.forEach(b => b.addEventListener("click", () => {
      const t = stage.steps[+b.dataset.i];
      if (t) t.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    }));
  }
  function stageBindFx() {
    const q = c => $(c, stage.view);
    stage.fx = {
      fork: q(".fx-fork"), sensor: q(".fx-sensor"), vib: q(".fx-vib"), motor: q(".fx-motor"),
      brake: q(".fx-brake"), signal: q(".fx-signal"), loadNear: q(".fx-load-near"), loadFar: q(".fx-load-far")
    };
    stage.locks = $$(".lock", stage.view);
    stage.impacts = $$(".impact-g", stage.view);
    stage.anc = $$(".anc", stage.view);
  }
  function stageMeasure() {
    if (stage.st3) { stage.st3.measure(); stage.st3.fitSVG(0, 66, 800, 384); }
  }

  /* fx for the real walker: every effect is pinned to a part of the 3D model */
  function fxMarkup3() {
    const K = Walker.K, A = (a, inner) => `<g class="anc" data-a="${a}">${inner}</g>`, r = m => (m * K).toFixed(1);
    return (
      `<g class="fx fx-fork">${A("fork", `<circle class="ring" r="${r(0.17)}"/>`)}</g>` +
      `<g class="fx fx-sensor">${A("sensor", '<circle class="pulse" r="10"/><circle class="pulse p2" r="10"/>')}</g>` +
      `<g class="fx fx-vib">${A("gripN", '<circle class="ripple" r="26"/><circle class="ripple r2" r="26"/><circle class="ripple r3" r="26"/>')}</g>` +
      `<g class="fx fx-motor">${A("rearN", `<circle class="glow" r="${r(0.08)}"/><circle class="ring" r="${r(0.125)}"/>`)}${A("rearF", `<circle class="glow g2" r="${r(0.08)}"/>`)}</g>` +
      `<g class="fx fx-brake">${A("rearN", `<circle class="lock" r="${r(0.13)}"/>`)}${A("frontN", `<circle class="lock" r="${r(0.125)}"/>`)}` +
        `${A("gripN", '<g class="impact-g"><circle class="impact" r="14"/><circle class="impact i2" r="14"/></g>')}</g>` +
      `<g class="fx fx-signal">${A("board", '<g transform="translate(0 -92)"><path class="arc a1" d="M-30 -2 A42 42 0 0 1 30 -2"/><path class="arc a2" d="M-50 -10 A68 68 0 0 1 50 -10"/><path class="arc a3" d="M-70 -18 A94 94 0 0 1 70 -18"/></g>')}</g>` +
      `<g class="fx fx-load-near">${A("gripN", '<circle class="glow" r="28"/>')}</g>` +
      `<g class="fx fx-load-far">${A("gripF", '<circle class="glow" r="24"/>')}</g>`
    );
  }
  const ANCH = {
    sensor: ["Sensor_ToF_Carcasa", "near"], gripN: ["Puno_Carcasa", "near"], gripF: ["Puno_Carcasa", "far"],
    rearN: ["Motor_Carcasa", "near"], rearF: ["Motor_Carcasa", "far"], frontN: ["Rueda_Delantera", "near"],
    guideN: ["Rueda_Guia", "near"], board: ["brain", null]
  };
  function stage3d(gy) {
    const rig = stage.rig3, K = Walker.K;
    const pose = Walker.pose3(st.X, gy);
    const turn = st.w.haptics + st.w.fall + st.w.rehab;          // on flat ground the walker may turn a little
    rig.curb = pose.curb;
    rig.spin.rear = -pose.spinRear; rig.spin.front = -pose.spinFront; rig.spin.guide = -pose.spinFront * (0.1016 / 0.0475);
    rig.root.position.set(pose.x, -pose.y, 0);
    rig.root.rotation.set(0, -17 * turn * Math.PI / 180, pose.deg * Math.PI / 180);
    rig.root.scale.setScalar(K);
    rig.apply(now());
    const at = {};
    Object.keys(ANCH).forEach(k => { const v = rig.point(ANCH[k][0], ANCH[k][1]); if (v) at[k] = { x: v.x, y: -v.y }; });
    if (at.frontN && at.guideN) at.fork = { x: (at.frontN.x + at.guideN.x) / 2, y: (at.frontN.y + at.guideN.y) / 2 };
    stage.anc.forEach(g => { const a = at[g.dataset.a]; if (a) g.setAttribute("transform", `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)})`); });
    [at.rearN, at.frontN].forEach((a, i) => {
      const c = stage.contacts[i]; if (!c || !a) return;
      c.setAttribute("cx", a.x.toFixed(1)); c.setAttribute("cy", (gy(a.x) + 1).toFixed(1));
    });
    stage.st3.draw();
    pose.sensor = at.sensor || { x: pose.x, y: pose.y };
    return pose;
  }

  const op = (el, v) => { if (el) el.style.opacity = clamp(v).toFixed(3); };

  function stageLine() {
    const narrow = vw < 900;
    if (!narrow) return vh * 0.5;
    const b = stage.col.getBoundingClientRect().bottom;
    return b + (vh - b) * 0.3;
  }

  /* returns true while values are still easing toward their targets */
  function stageUpdate() {
    const r = stage.el.getBoundingClientRect();
    if (r.bottom < -200 || r.top > vh + 200) return false;

    /* which step is at the reading line, and how far through it are we */
    const line = stageLine();
    let idx = 0, p = 0;
    const n = stage.steps.length;
    for (let i = 0; i < n; i++) {
      const b = stage.steps[i].getBoundingClientRect();
      if (line >= b.top) { idx = i; p = clamp((line - b.top) / Math.max(1, b.height)); }
    }
    if (n === 0) return false;
    const scene = stage.steps[idx].dataset.scene;
    st.p = p;
    if (idx !== st.active) {
      st.active = idx; st.scene = scene;
      stage.steps.forEach((s, i) => s.classList.toggle("is-on", i === idx));
      stage.segs.forEach((s, i) => { s.classList.toggle("is-on", i === idx); if (i === idx) s.setAttribute("aria-current", "true"); else s.removeAttribute("aria-current"); });
      stage.panes.forEach((s, i) => { s.classList.toggle("is-on", i === idx); s.setAttribute("aria-hidden", String(i !== idx)); });
    }

    /* ease the scene weights and the walker position */
    const k = reduce ? 1 : 0.12, kx = reduce ? 1 : 0.17;
    let moving = false;
    SCENES.forEach(name => {
      const t = name === scene ? 1 : 0, d = t - st.w[name];
      if (Math.abs(d) > 0.003) { st.w[name] += d * k; moving = true; } else st.w[name] = t;
    });
    const tx = Xf[scene](p), dx = tx - st.X;
    if (Math.abs(dx) > 0.25) { st.X += dx * kx; moving = true; } else st.X = tx;

    const H = x => { let h = 0; for (let i = 0; i < SCENES.length; i++) { const w = st.w[SCENES[i]]; if (w > 0.002) h += w * Hf[SCENES[i]](x); } return h; };
    const gy = x => 400 - H(x);

    /* ground */
    let d = "";
    for (let x = -20; x <= 820; x += 4) d += (x === -20 ? "M" : "L") + x + " " + gy(x).toFixed(1) + " ";
    stage.groundLine.setAttribute("d", d);
    stage.groundFill.setAttribute("d", d + "L820 460 L-20 460 Z");

    /* walker */
    const w = st.w;
    let pose = null;
    if (three.on) pose = stage3d(gy);
    else if (stage.rig) { pose = Walker.pose(st.X, gy); stage.rig.set(pose); }

    /* effects */
    op(stage.fx.fork, w.curb);
    op(stage.fx.sensor, w.sensors + 0.7 * w.haptics);
    op(stage.fx.vib, w.haptics * smooth(0.12, 0.3, p));
    op(stage.fx.motor, w.hill * smooth(0.08, 0.2, p));
    op(stage.fx.brake, w.fall);
    stage.locks.forEach(e => op(e, smooth(0.28, 0.42, p)));
    stage.impacts.forEach(e => op(e, 1 - smooth(0.3, 0.45, p)));
    op(stage.fx.signal, w.fall * smooth(0.55, 0.7, p));
    op(stage.fx.loadNear, w.rehab * lerp(0.95, 0.35, p));
    op(stage.fx.loadFar, w.rehab * lerp(0.2, 0.75, p));
    op(stage.obstacle, w.sensors + w.haptics);
    op(stage.brackets, w.sensors);

    /* depth sensor beams follow the ground, so they dip into the pothole */
    const bw = WALKER_IMG ? 0 : clamp(w.sensors + 0.8 * w.haptics);
    op(stage.beams, bw);
    if (bw > 0.01 && pose) {
      const s0 = pose.sensor, pts = [s0.x.toFixed(1) + "," + s0.y.toFixed(1)];
      stage.rays.forEach((ray, i) => {
        const x = s0.x + 60 + i * 64, y = gy(x);
        ray.setAttribute("x1", s0.x.toFixed(1)); ray.setAttribute("y1", s0.y.toFixed(1));
        ray.setAttribute("x2", x.toFixed(1));    ray.setAttribute("y2", y.toFixed(1));
        pts.push(x.toFixed(1) + "," + y.toFixed(1));
      });
      stage.fan.setAttribute("points", pts.join(" "));
    }

    hudUpdate(scene, p);
    return moving;
  }

  function setMeter(pane, key, pct) {
    const f = $(`[data-meter="${key}"] .fill`, pane);
    if (f) f.style.width = clamp(pct, 0, 100).toFixed(1) + "%";
  }
  function hudUpdate(scene, p) {
    const pane = stage.panes[st.active];
    if (!pane) return;
    if (scene === "haptics") setMeter(pane, "speed", 5 + 95 * (1 - clamp((p - 0.05) / 0.85)));
    if (scene === "hill") { setMeter(pane, "effort", 84); setMeter(pane, "assist", lerp(10, 28, p)); }
    if (scene === "rehab") { setMeter(pane, "left", lerp(82, 52, p)); setMeter(pane, "right", lerp(18, 48, p)); }
    if (scene === "fall") {
      $$(".seq", pane).forEach(li => li.classList.toggle("on", p >= parseFloat(li.dataset.at)));
      const b = $(".bubble", pane); if (b) b.classList.toggle("on", p >= 0.72);
    }
  }

  /* ----- Specs ----- */
  const specs = [];
  function specsInit() {
    $$(".spec").forEach(el => {
      const kind = el.dataset.kind;
      specs.push({
        el, kind,
        num: $(".num", el),
        fold: kind === "fold" ? { r1: $(".r1", el), r2: $(".r2", el), c1: $(".c1", el), c2: $(".c2", el), h1: $(".h1", el), h2: $(".h2", el), g: $(".fold-g", el), cv: $(".fold-3d", el) } : null,
        fill: $(".batt-fill", el),
        slash: $(".slash", el)
      });
    });
  }
  function specsUpdate() {
    specs.forEach(s => {
      const r = s.el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const p = reduce ? 1 : clamp((vh * 0.92 - r.top) / (vh * 0.42));
      const e = p * p * (3 - 2 * p);
      if (s.kind === "weight") {
        const final = parseFloat(s.num.dataset.final);
        s.num.textContent = lerp(34, final, e).toFixed(1);
      }
      if (s.fold && three.on && s.fold.rig) {
        const pf = reduce ? 1 : clamp((vh * 0.98 - r.top) / (vh * 0.78)), f = smooth(0.1, 0.86, pf), rig = s.fold.rig;
        rig.fold = f;
        rig.root.position.set(0, M_AXLE, 0);
        rig.apply(now());
        s.fold.st.orbit(new R3D.THREE.Vector3(0.25, 0.4, 0), 3.15, lerp(34, 64, f), 12);
        s.fold.st.draw();
      } else if (s.fold) {
        const d = lerp(52, 8, e), c = 65, f = s.fold;
        f.r1.setAttribute("y1", c - d); f.r1.setAttribute("y2", c - d);
        f.r2.setAttribute("y1", c + d); f.r2.setAttribute("y2", c + d);
        f.c1.setAttribute("y1", c - d); f.c1.setAttribute("y2", c + d);
        f.c2.setAttribute("y1", c - d); f.c2.setAttribute("y2", c + d);
        f.h1.setAttribute("cy", c - d); f.h2.setAttribute("cy", c + d);
      }
      if (s.fill) s.fill.style.width = (e * 100).toFixed(1) + "%";
      if (s.slash) { s.slash.style.strokeDasharray = "110"; s.slash.style.strokeDashoffset = ((1 - e) * 110).toFixed(1); }
    });
  }

  /* ----- Inside the walker: an X-ray view, one system at a time ----- */
  const inside = { cur: { az: 30, el: 12, dist: 3.4, x: 0.25, y: 0.4, z: 0, ghost: 0, glow: 0, curb: 0 }, active: -2 };
  const IN_LABEL = {
    sensing: ["Sensor_ToF_Carcasa", "near"], drive: ["Motor_Interior", "near"], fork: ["Balancin", "near"],
    handles: ["LRA_Haptico", "near"], brain: ["Paquete_Baterias", null]
  };
  const IN_VIEW = {
    sensing: { az: 58, el: 9, dist: 2.35 }, drive: { az: -40, el: 10, dist: 2.3 }, fork: { az: 46, el: 9, dist: 1.75 },
    handles: { az: -26, el: 12, dist: 1.2 }, brain: { az: 24, el: 12, dist: 2.0 }
  };
  function insideInit() {
    inside.el = $("[data-inside]");
    if (!inside.el) return;
    inside.steps = $$(".step", inside.el);
    inside.segs = $$(".seg", inside.el);
    inside.col = $(".inside-col", inside.el);
    inside.cv = $(".inside-3d", inside.el);
    inside.tag = $(".callout", inside.el);
    inside.tagText = $("b", inside.tag);
    inside.segs.forEach(b => b.addEventListener("click", () => {
      const t = inside.steps[+b.dataset.i];
      if (t) t.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    }));
  }
  function insideUpdate() {
    if (!three.on || !inside.el || !inside.rig) return false;
    const r = inside.el.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) return false;
    const narrow = vw < 900;
    let line = vh * 0.5;
    if (narrow) { const b = inside.col.getBoundingClientRect().bottom; line = b + (vh - b) * 0.3; }
    let idx = -1, p = 0;
    inside.steps.forEach((el, i) => { const b = el.getBoundingClientRect(); if (line >= b.top) { idx = i; p = clamp((line - b.top) / Math.max(1, b.height)); } });
    if (idx !== inside.active) {
      inside.active = idx;
      inside.steps.forEach((el, i) => el.classList.toggle("is-on", i === idx));
      inside.segs.forEach((el, i) => { el.classList.toggle("is-on", i === idx); if (i === idx) el.setAttribute("aria-current", "true"); else el.removeAttribute("aria-current"); });
    }
    const rig = inside.rig, c = inside.cur, key = idx >= 0 ? inside.steps[idx].dataset.parts : null;
    const view = key && IN_VIEW[key] ? IN_VIEW[key] : { az: 30, el: 12, dist: 3.4 };
    const tp = key ? rig.point(key) : null;
    const target = tp || { x: 0.25, y: 0.4, z: 0 };
    const t = now(), k = reduce ? 1 : 0.075;
    const wob = reduce || !key ? (reduce ? 0 : 14 * Math.sin(t * 0.35)) : 3 * Math.sin(t * 0.5);
    const goal = { az: view.az + wob, el: view.el, dist: view.dist, x: target.x, y: target.y, z: target.z, ghost: key ? 0.93 : 0, glow: key ? 1 : 0, curb: key === "fork" ? smooth(0.12, 0.8, p) : 0 };
    Object.keys(goal).forEach(n => { c[n] += (goal[n] - c[n]) * (n === "curb" ? Math.min(1, k * 1.6) : k); });
    rig.curb = c.curb;
    rig.look({ ghost: c.ghost, glow: c.glow, parts: key });
    rig.root.position.set(0, M_AXLE, 0);
    rig.apply(t);
    const st3 = inside.st3;
    st3.orbit(new R3D.THREE.Vector3(c.x, c.y, c.z), c.dist, c.az, c.el);
    st3.draw();
    /* the label follows the part it names */
    const lab = key && IN_LABEL[key] ? rig.point(IN_LABEL[key][0], IN_LABEL[key][1]) : null;
    if (lab) {
      const px = st3.toPixels(lab), W = st3.cssW, flip = px.x + (inside.tag.offsetWidth || 160) + 18 > W;
      inside.tag.classList.toggle("flip", flip);
      inside.tag.style.transform = `translate(${px.x.toFixed(0)}px, ${px.y.toFixed(0)}px)`;
      inside.tagText.textContent = S.inside.steps[idx].label;
      inside.tag.style.opacity = "1";
    } else inside.tag.style.opacity = "0";
    return !reduce;      // the glow pulses, so keep drawing while this section is on screen
  }

  /* ----- Footer walker rolls away ----- */
  const foot = {};
  function footInit() {
    foot.el = $("#contact");
    foot.svg = $(".foot-svg", foot.el);
    foot.cv = $(".foot-3d", foot.el);
    footMeasure();
  }
  function footMeasure() {
    const b = foot.svg.getBoundingClientRect();
    foot.w = b.width; foot.h = b.height;
    foot.svg.setAttribute("viewBox", `0 0 ${foot.w} ${foot.h}`);
    foot.gy = foot.h - 22;
    foot.s = Math.max(0.3, Math.min(0.62, (foot.gy - 8) / 262));
    foot.ppm = Math.max(90, Math.min((foot.gy - 10) / 0.892, 230));
    $(".foot-ground", foot.el).innerHTML =
      `<line x1="0" x2="${foot.w}" y1="${foot.gy}" y2="${foot.gy}" stroke="#F3F6F4" stroke-opacity=".55" stroke-width="3"/>` +
      `<ellipse class="foot-shadow" fill="url(#shF)" cx="-999" cy="${foot.gy}" rx="${(0.5 * foot.ppm).toFixed(1)}" ry="${(0.07 * foot.ppm).toFixed(1)}"/>`;
    foot.shadow = $(".foot-shadow", foot.el);
    if (foot.st3) { foot.st3.measure(); foot.st3.fitPersp(foot.ppm, foot.gy, 0, 0.3); }
  }
  function footUpdate() {
    const r = foot.el.getBoundingClientRect();
    if (r.top > vh + 50) return;
    const p = reduce ? 0.2 : clamp((vh - r.top - vh * 0.12) / (vh * 0.7));
    if (three.on) {
      const w = foot.w, ppm = foot.ppm, rig = foot.rig3;
      const px = lerp(-w * 0.12, w * 0.6, p), dist = (px + w * 0.12) / ppm;
      rig.root.position.set((px - w / 2) / ppm - 0.25, M_AXLE, 0);
      rig.root.rotation.set(0, -6 * Math.PI / 180, 0);
      rig.spin.rear = rig.spin.front = -dist / 0.1016; rig.spin.guide = -dist / 0.0475;
      rig.apply(now());
      foot.st3.draw();
      if (foot.shadow) foot.shadow.setAttribute("cx", px.toFixed(1));
    } else if (foot.rig) {
      const s = foot.s, xMax = foot.w / s * 0.6;
      const pose = Walker.pose(lerp(-330, xMax, p), flat);
      foot.rig.set(pose, `translate(0 ${(foot.gy - 400 * s).toFixed(1)}) scale(${s.toFixed(4)})`);
    }
  }

  /* ----- Plans: comparison bars grow once ----- */
  function plansUpdate() {
    const c = $("[data-compare]");
    if (!c || c.classList.contains("in")) return;
    if (reduce || c.getBoundingClientRect().top < vh * 0.82) c.classList.add("in");
  }

  /* ----- Nav ----- */
  const nav = { el: null };
  function navUpdate() { nav.el.classList.toggle("is-solid", scrollY > 24); }

  /* ---------------------------------------------------------------- *
   *  Small interactions
   * ---------------------------------------------------------------- */
  function bindBeforeAfter() {
    const ba = $(".ba");
    if (!ba) return;
    $$("button[data-ba]", ba).forEach(b => b.addEventListener("click", () => {
      ba.dataset.state = b.dataset.ba;
      $$("button[data-ba]", ba).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    }));
  }

  const MOCK = {
    ok:     { t: "Out for a walk",   s: "Church Walk, 1.8 km so far", b: "All clear. Walking at an easy pace." },
    hazard: { t: "Hazard on the left", s: "Pothole ahead", b: "Left handle is vibrating and the walker is slowing down gently." },
    fall:   { t: "Fall detected",    s: "Brakes locked", b: "Near Neighborhood Church, 3 blocks from home. Family has been alerted." }
  };
  function bindMock() {
    const m = $(".mock");
    if (!m) return;
    const set = k => {
      m.dataset.state = k;
      $("[data-mt]", m).textContent = MOCK[k].t;
      $("[data-ms]", m).textContent = MOCK[k].s;
      $("[data-mb]", m).textContent = MOCK[k].b;
    };
    $$("button[data-act]", m).forEach(b => b.addEventListener("click", () => {
      const a = b.dataset.act;
      if (a === "love") { b.textContent = "Sent. Elena will see it on her walker."; setTimeout(() => (b.textContent = "Send encouragement"), 2600); return; }
      set(a);
    }));
  }

  /* ---------------------------------------------------------------- *
   *  Which walker do we draw? The real 3D one, or the drawn stand-in
   * ---------------------------------------------------------------- */
  function setup2D() {
    root.classList.remove("w3d-wait"); root.classList.add("no3d");
    hero.rig = rig($(".hero-walker", hero.el));
    foot.rig = rig($(".foot-walker", foot.el));
    $(".walker-rig", stage.fxsvg).innerHTML = "";
    stage.rig = rig($(".walker-rig", stage.fxsvg));
    stageBindFx();
    request();
  }
  function setup3D(model) {
    three.on = true; three.model = model;
    const make = (cv, opts, rigOpts) => {
      const r = new R3D.Rig(model, rigOpts || { shadow: false });
      r.root.rotation.order = "ZYX";
      return { rig: r, st: new R3D.Stage(cv, r, opts) };
    };
    let o = make(hero.cv, { fov: 18 }); hero.rig3 = o.rig; hero.st3 = o.st;
    hero.st3.onMeasure = () => hero.st3.fitPersp(hero.ppm, hero.gy, 0, 0.3); hero.st3.onMeasure();
    o = make(stage.cv, { ortho: true }); stage.rig3 = o.rig; stage.st3 = o.st;
    stage.st3.onMeasure = () => stage.st3.fitSVG(0, 66, 800, 384); stage.st3.onMeasure();
    $(".walker-rig", stage.fxsvg).innerHTML = fxMarkup3();
    stageBindFx();
    o = make(foot.cv, { fov: 18 }); foot.rig3 = o.rig; foot.st3 = o.st;
    foot.st3.onMeasure = () => foot.st3.fitPersp(foot.ppm, foot.gy, 0, 0.3); foot.st3.onMeasure();
    specs.forEach(sp => { if (sp.fold && sp.fold.cv) { o = make(sp.fold.cv, { fov: 20 }, { shadow: true }); sp.fold.rig = o.rig; sp.fold.st = o.st; } });
    if (inside.cv) { o = make(inside.cv, { fov: 22, key: 1.9 }); inside.rig = o.rig; inside.st3 = o.st; }
    root.classList.remove("w3d-wait"); root.classList.add("w3d-on");
    request();
  }
  function boot3D() {
    if (!WANT_3D) { setup2D(); return; }
    root.classList.add("w3d-wait");
    const fail = e => { if (e) console.warn("3D walker not available, using the drawn one.", e); setup2D(); };
    const go = () => {
      if (!window.R3D || !R3D.supported()) return fail();
      R3D.load(MODEL_DIR).then(setup3D).catch(fail);
    };
    if (window.R3D) return go();
    const sc = document.createElement("script");
    sc.src = "js/r3d.js"; sc.onload = go; sc.onerror = () => fail("script");
    document.head.appendChild(sc);
  }

  /* ---------------------------------------------------------------- *
   *  Loop
   * ---------------------------------------------------------------- */
  let queued = false;
  function request() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
  function frame() {
    queued = false;
    vw = innerWidth; vh = innerHeight;
    navUpdate(); heroUpdate(); needUpdate(); specsUpdate(); plansUpdate(); footUpdate();
    const a = stageUpdate(), b = insideUpdate();
    if (a || b) request();
  }

  function init() {
    build();
    nav.el = $("#nav");
    heroInit(); needInit(); stageInit(); specsInit(); insideInit(); footInit();
    bindBeforeAfter(); bindMock();
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", () => { vw = innerWidth; vh = innerHeight; heroMeasure(); footMeasure(); stageMeasure(); st.active = -1; inside.active = -2; request(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { heroMeasure(); footMeasure(); request(); });
    /* the stages can change size without a window resize (fonts load, text re-wraps), so measure them again when that happens */
    if (window.ResizeObserver) {
      const last = new Map();
      const ro = new ResizeObserver(entries => {
        let hit = false;
        entries.forEach(e => { const k = Math.round(e.contentRect.width) + "x" + Math.round(e.contentRect.height); if (last.get(e.target) !== k) { last.set(e.target, k); hit = true; } });
        if (hit) { heroMeasure(); footMeasure(); stageMeasure(); request(); }
      });
      [hero.svg, foot.svg, $(".stage-view", stage.el)].forEach(el => el && ro.observe(el));
    }
    frame();
    document.documentElement.classList.add("ready");
    boot3D();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
