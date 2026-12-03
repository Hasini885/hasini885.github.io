// Glass effect for the intro screen: the pane shakes and cracks from the point
// you hit, then breaks into shards that tremble briefly and fall away.
// script.js calls window.shatter(splash, x, y, done) instead of sliding it up.
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; // keep the plain slide

  const rand = (a, b) => a + Math.random() * (b - a);

  window.shatter = function (splash, hx, hy, done) {
    const W = innerWidth, H = innerHeight;
    if (hx == null) { hx = W / 2; hy = H / 2; }
    const far = Math.hypot(W, H) * 1.2;

    // --- crack pattern: rays out from the hit point, crossed by uneven rings ---
    const RAYS = 8;                       // fewer, bigger pieces
    const angles = [];
    for (let i = 0; i < RAYS; i++) angles.push((i + rand(-0.35, 0.35)) * (Math.PI * 2 / RAYS));
    const rings = [0, rand(140, 200), rand(380, 520), far];
    // one jittered point per (ray, ring) so neighbouring shards share edges
    const pt = angles.map(a => rings.map((r, j) => {
      const rr = j === 0 || j === rings.length - 1 ? r : r * rand(0.82, 1.18);
      return [hx + Math.cos(a) * rr, hy + Math.sin(a) * rr];
    }));

    // --- 1) shake the pane, flash where it was hit, and draw the cracks ---
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "glass-cracks");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    let d = "";
    pt.forEach(ray => { d += `M${ray[0][0]},${ray[0][1]}` + ray.slice(1, 3).map(p => `L${p[0]},${p[1]}`).join(""); });
    for (let j = 1; j < 3; j++) {
      d += `M${pt[0][j][0]},${pt[0][j][1]}`;
      for (let i = 1; i <= RAYS; i++) { const p = pt[i % RAYS][j]; if (Math.random() > 0.2 || j === 1) d += `L${p[0]},${p[1]}`; else d += `M${p[0]},${p[1]}`; }
    }
    const path = document.createElementNS(svgNS, "path");
    path.setAttribute("d", d);
    path.setAttribute("pathLength", "1");
    svg.appendChild(path);
    const flash = document.createElement("div");
    flash.className = "glass-flash";
    flash.style.setProperty("--hx", hx + "px");
    flash.style.setProperty("--hy", hy + "px");
    const ripple = document.createElement("div");
    ripple.className = "glass-ripple";
    ripple.style.left = hx + "px";
    ripple.style.top = hy + "px";
    splash.append(svg, flash, ripple);
    // tilt away from the side that was hit
    splash.style.setProperty("--tilt", (((hx / W) - 0.5) * 2 * 0.5).toFixed(2) + "deg");
    splash.classList.add("glass-shake");

    // --- 2) once it settles, swap the intro for shard copies and drop them ---
    setTimeout(() => {
      splash.classList.remove("glass-shake");
      ripple.remove();
      const layer = document.createElement("div");
      layer.className = "glass-layer";
      const shards = [];
      for (let i = 0; i < RAYS; i++) {
        for (let j = 0; j < rings.length - 1; j++) {
          const a = pt[i][j], b = pt[(i + 1) % RAYS][j], c = pt[(i + 1) % RAYS][j + 1], e = pt[i][j + 1];
          const poly = [a, b, c, e];
          const cx = poly.reduce((s, p) => s + p[0], 0) / 4, cy = poly.reduce((s, p) => s + p[1], 0) / 4;
          const shard = splash.cloneNode(true);
          shard.removeAttribute("id");
          shard.classList.add("glass-shard");
          shard.setAttribute("aria-hidden", "true");
          shard.style.clipPath = `polygon(${poly.map(p => `${p[0]}px ${p[1]}px`).join(",")})`;
          shard.style.transformOrigin = `${cx}px ${cy}px`;
          layer.appendChild(shard);
          shards.push({ el: shard, cx, cy });
        }
      }
      document.body.appendChild(layer);
      setTimeout(() => layer.remove(), 3500);   // safety net: never leave pieces over the page
      splash.style.visibility = "hidden";

      let left = shards.length;
      shards.forEach(({ el, cx, cy }) => {
        const dx = cx - hx, dy = cy - hy, dist = Math.hypot(dx, dy) || 1;
        const ux = dx / dist, uy = dy / dist;
        const push = rand(20, 70);
        const wob = rand(0.6, 1.4) * (Math.random() < 0.5 ? -1 : 1);
        el.animate([
          { transform: "none", opacity: 1 },
          // a little tremble before it lets go
          { transform: `translate(${ux * 3}px, ${uy * 3}px) rotate(${wob}deg)`, offset: 0.08 },
          { transform: `translate(${ux * 1}px, ${uy * 1}px) rotate(${-wob * 0.7}deg)`, offset: 0.16 },
          { transform: `translate(${ux * 4}px, ${uy * 4}px) rotate(${wob * 0.4}deg)`, opacity: 1, offset: 0.24 },
          { transform: `translate(${ux * push}px, ${uy * push * 0.4 + H * rand(0.5, 0.75)}px) rotate(${rand(-18, 18)}deg) scale(.96)`, opacity: 0 },
        ], {
          duration: rand(1700, 2200),
          delay: Math.min(dist * 0.25, 220) + rand(0, 80),
          easing: "cubic-bezier(.4,0,.7,.6)",            // gentle drift down, fading out
          fill: "forwards",
        }).finished.then(() => { if (--left === 0) layer.remove(); });
      });
      if (done) done();
    }, 480);
  };
})();
