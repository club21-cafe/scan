(() => {
  const intro = document.querySelector("dialog.rm-fireworks");
  if (!intro || !intro.showModal || intro.open || getComputedStyle(intro).position !== "fixed") return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let frame, timer;
  function stop() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    window.removeEventListener("resize", resize);
    window.removeEventListener("pagehide", stop);
    if (intro.open) intro.close();
  }
  function decorateMenu() {
    if (reduced.matches || document.querySelector(".rm-gold-sky")) return;
    const sky = document.createElement("div");
    sky.className = "rm-gold-sky";
    sky.setAttribute("aria-hidden", "true");
    const compact = window.innerWidth < 768;
    const count = compact ? 18 : 34;
    const random = (min, max) => min + Math.random() * (max - min);
    for (let i = 0; i < count + (compact ? 10 : 18); i++) {
      const star = i >= count;
      const edge = star || i % 3 !== 0;
      const x = edge ? (i % 2 ? random(1, 12) : random(86, 97)) : random(13, 85);
      const piece = document.createElement("i");
      if (star) piece.className = "rm-gold-star";
      const period = star ? random(2.4, 5) : random(8, 15);
      piece.style.cssText = `--x:${x}%;--y:${random(2,96)}%;
        --size:${star ? random(9,18) : random(3,6)}px;
        --alpha:${edge ? .78 : .35};--drift:${random(-22,22)}px;
        --period:${period}s;--offset:${-Math.random()*period}s`;
      sky.appendChild(piece);
    }
    document.body.appendChild(sky);
  }
  intro.addEventListener("close", () => {
    stop();
    decorateMenu();
  }, { once: true });
  intro.addEventListener("click", stop);
  window.addEventListener("pagehide", stop);
  intro.showModal();
  timer = setTimeout(stop, reduced.matches ? 1100 : 5000);
  if (reduced.matches) return;

  const canvas = intro.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  let w, h;
  function resize() {
    const scale = Math.min(devicePixelRatio || 1, 2);
    w = intro.clientWidth;
    h = intro.clientHeight;
    canvas.width = w * scale;
    canvas.height = h * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);
  const gold = "#ffcf75", rose = "#ff7898", ivory = "#fff1bd";
  // Burst times in seconds, with centers expressed as fractions of the viewport.
  const bursts = [
    [0.04,.18,.19,gold], [.36,.83,.25,rose], [.82,.74,.76,gold],
    [1.24,.35,.13,ivory], [1.62,.1,.69,rose], [2.05,.91,.38,gold],
    [2.5,.68,.14,rose], [2.86,.25,.79,ivory], [3.36,.14,.22,gold],
    [3.55,.84,.19,ivory], [3.88,.53,.1,gold]
  ].map(([time,x,y,color]) => ({
    time,x,y,color,
    sparks:Array.from({length:w < 600 ? 64 : 108}, (_,i) => {
      const angle = i * 2.39996;
      const speed = .34 + Math.random() * .74;
      return [Math.cos(angle)*speed,Math.sin(angle)*speed,1+Math.random()*.6];
    })
  }));
  const stars = Array.from({length:150},()=>[Math.random(),Math.random(),Math.random()]);
  const start = performance.now();
  function draw(now) {
    if (reduced.matches) return stop();
    const t = (now-start)/1000;
    const radius = Math.min(w*.31,h*.26,270);
    ctx.clearRect(0,0,w,h);
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = ivory;
    for (const [x,y,b] of stars) {
      ctx.globalAlpha = .25 + .2*Math.sin(t*3+b*40);
      ctx.fillRect(x*w,y*h,1+b,1+b);
    }
    ctx.lineCap = "round";
    for (const {time,x,y,color,sparks} of bursts) {
      const age = t-time;
      if (age < -.43 || age > 1.6) continue;
      const cx = x*w, cy = y*h;
      if (age < 0) {
        const py = cy + age*age*radius*5;
        ctx.globalAlpha = .8;
        ctx.fillStyle = color;
        ctx.fillRect(cx,py,2,12);
        continue;
      }
      const distance = a => radius*(1-Math.exp(-2.6*a));
      const tail = Math.max(0,age-.075);
      const r = distance(age), r0 = distance(tail);
      for (const [vx,vy,life] of sparks) {
        if (age >= life) continue;
        const px = cx+vx*r, py = cy+vy*r+radius*.22*age*age;
        ctx.globalAlpha = (1-age/life)**1.35;
        ctx.strokeStyle = color;
        ctx.lineWidth = life;
        ctx.beginPath();
        ctx.moveTo(cx+vx*r0,cy+vy*r0+radius*.22*tail*tail);
        ctx.lineTo(px,py);
        ctx.stroke();
        ctx.fillStyle = ivory;
        ctx.fillRect(px-1,py-1,2,2);
      }
    }
    if (t < 5) frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);
})();
