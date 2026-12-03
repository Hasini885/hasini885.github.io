// Flashlight mode: the hero goes dark and a soft light follows the cursor.
// Any element with data-flashlight gets a dark overlay with a moving hole.
(function () {
  const hosts = [...document.querySelectorAll("[data-flashlight]")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  hosts.forEach(host => {
    const shade = document.createElement("div");
    shade.className = "flashlight";
    shade.setAttribute("aria-hidden", "true");
    host.appendChild(shade);

    // start the light on the middle of the section
    let tx = 0.5, ty = 0.45, x = tx, y = ty, raf = 0;

    function draw() {
      // ease toward the pointer so the beam trails a little, like a real torch
      x += (tx - x) * (reduce ? 1 : 0.18);
      y += (ty - y) * (reduce ? 1 : 0.18);
      shade.style.setProperty("--fx", (x * 100).toFixed(2) + "%");
      shade.style.setProperty("--fy", (y * 100).toFixed(2) + "%");
      raf = (Math.abs(tx - x) + Math.abs(ty - y) > 0.0005) ? requestAnimationFrame(draw) : 0;
    }
    function aim(e) {
      const r = host.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width;
      ty = (e.clientY - r.top) / r.height;
      if (!raf) raf = requestAnimationFrame(draw);
    }
    host.addEventListener("pointermove", aim);
    host.addEventListener("pointerdown", aim);
    draw();
  });

  // 🔦 button in the top bar turns the mode on and off
  const btn = document.getElementById("flashToggle");
  function set(on) {
    document.body.classList.toggle("flash-on", on);
    if (btn) {
      btn.setAttribute("aria-pressed", on);
      btn.title = on ? "Turn the lights on" : "Flashlight mode";
    }
  }
  set(false);   // off by default; visitors can turn it on with the 🔦 button
  if (btn) btn.addEventListener("click", () => set(!document.body.classList.contains("flash-on")));
})();
