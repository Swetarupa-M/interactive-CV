(() => {
  // ../app/src/kitty.ts
  var WAIT = 0.7;
  var OUT = 6.9;
  var HOP = 0.4;
  var BACK = 4.6;
  var HOME = OUT + HOP + BACK;
  var LEAFY = 60;
  var INK = "#0e0d0c";
  var CREAM = "#f1e6cf";
  var clamp = (v) => Math.max(0, Math.min(1, v));
  var ease = (v) => {
    const p = clamp(v);
    return p * p * (3 - 2 * p);
  };
  var mix = (a, b, p) => a + (b - a) * p;
  var hash = (n) => {
    const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
    return v - Math.floor(v);
  };
  var shape = (g2, points) => {
    g2.beginPath();
    for (let i = 0; i < points.length; i += 2) g2.lineTo(points[i], points[i + 1]);
    g2.closePath();
  };
  var strokes = (g2, lines, width) => {
    g2.strokeStyle = CREAM;
    g2.lineWidth = width;
    g2.beginPath();
    for (const [a, b, c, d] of lines) {
      g2.moveTo(a, b);
      g2.lineTo(c, d);
    }
    g2.stroke();
  };
  function solid(g2, edge) {
    if (edge) {
      g2.strokeStyle = CREAM;
      g2.lineWidth = 5;
      g2.stroke();
    }
    g2.fillStyle = INK;
    g2.fill();
  }
  function head(g2, x, y, tilt, edge, blink) {
    g2.save();
    g2.translate(x, y);
    g2.rotate(tilt);
    shape(g2, [-23, -6, -21, -50, -5, -24, 9, -25, 24, -51, 27, -5, 17, 13, 3, 19, -13, 13]);
    solid(g2, edge);
    strokes(g2, [[-17, -40, -13, -24], [21, -41, 17, -24]], 1.6);
    if (blink) strokes(g2, [[-14, -3, -3, -1], [9, -1, 20, -3]], 2.4);
    else {
      g2.fillStyle = CREAM;
      shape(g2, [-16, -8, -2, -3, -7, 3, -14, 1]);
      g2.fill();
      shape(g2, [22, -8, 8, -3, 13, 3, 20, 1]);
      g2.fill();
      g2.fillStyle = INK;
      g2.fillRect(-9, -6, 3, 8);
      g2.fillRect(14, -6, 3, 8);
    }
    strokes(g2, [[1, 7, 6, 7], [-12, 8, -31, 5], [-12, 11, -29, 14], [17, 8, 37, 4], [17, 11, 35, 14]], 1.5);
    g2.restore();
  }
  function walking(g2, step, t, edge) {
    const bob = Math.sin(step * Math.PI * 4) * 1.5;
    const leg = (hip, top, offset) => {
      const u = ((step + offset) % 1 + 1) % 1, down = u < 0.6;
      const foot = hip + (down ? 20 - u / 0.6 * 40 : -20 + (u - 0.6) / 0.4 * 40), lift = down ? 0 : Math.sin((u - 0.6) / 0.4 * Math.PI) * 11;
      g2.beginPath();
      g2.moveTo(hip, top + bob);
      g2.quadraticCurveTo(hip + (hip < 0 ? -9 : 6), top * 0.45, foot, -4 - lift);
      g2.lineTo(foot + 7, -4 - lift);
      g2.lineJoin = "round";
      g2.lineCap = "round";
      if (edge) {
        g2.strokeStyle = CREAM;
        g2.lineWidth = 15;
        g2.stroke();
      }
      g2.strokeStyle = INK;
      g2.lineWidth = 10.5;
      g2.stroke();
    };
    leg(-38, -34, 0.5);
    leg(26, -34, 0);
    g2.beginPath();
    g2.moveTo(-48, -52 + bob);
    g2.bezierCurveTo(-78, -58, -66 + Math.sin(t * 3) * 7, -92, -84 + Math.sin(t * 3) * 10, -104);
    if (edge) {
      g2.strokeStyle = CREAM;
      g2.lineWidth = 13;
      g2.stroke();
    }
    g2.strokeStyle = INK;
    g2.lineWidth = 8.5;
    g2.stroke();
    g2.save();
    g2.translate(0, bob);
    shape(g2, [-55, -50, -46, -69, -20, -66, 8, -62, 34, -70, 48, -52, 40, -28, 12, -24, -22, -23, -47, -27]);
    solid(g2, edge);
    strokes(g2, [[-40, -60, -30, -54], [-30, -61, -19, -55], [-14, -58, -3, -53], [2, -56, 13, -51], [-26, -47, -14, -43], [-6, -44, 6, -40], [-44, -45, -35, -39], [16, -47, 24, -40]], 1.7);
    g2.restore();
    leg(-32, -34, 0);
    leg(32, -34, 0.5);
    head(g2, 50, -58 + bob * 1.4, 0.12 + Math.sin(step * Math.PI * 2) * 0.05, edge, false);
  }
  function sitting(g2, t, edge) {
    const sway = Math.sin(t * 1.3);
    g2.lineCap = "round";
    g2.beginPath();
    g2.moveTo(-24, -8);
    g2.bezierCurveTo(-58, 0, -70, -18, -60 + sway * 4, -36 - sway * 6);
    if (edge) {
      g2.strokeStyle = CREAM;
      g2.lineWidth = 13;
      g2.stroke();
    }
    g2.strokeStyle = INK;
    g2.lineWidth = 8.5;
    g2.stroke();
    shape(g2, [-34, 0, -36, -22, -24, -48, -10, -66, 18, -66, 26, -40, 24, -18, 32, -5, 32, 0]);
    solid(g2, edge);
    strokes(g2, [[-24, -36, -17, -26], [-16, -48, -9, -38], [-26, -20, -18, -11], [-8, -32, -1, -21], [6, -46, 11, -35], [14, -28, 15, -10], [-6, -14, 1, -6]], 1.7);
    head(g2, 8, -79 + Math.sin(t * 1.7), 0.05 + sway * 0.03, edge, t % 5.3 < 0.16);
  }
  function kitty(f) {
    const { g: g2, w, h, s, t, css: css2 } = f, k = 0.31, line = h - 4, left = 20, start = 92, end = w - 22, seat = 54;
    const dark = document.documentElement.dataset.look === "warmDark";
    const walked = clamp((s - WAIT) / (OUT - WAIT)), p = mix(walked, ease(walked), 0.55);
    const ball = mix(start, end, p), R = mix(15, 0, p ** 1.7), turned = s - OUT - HOP, green = ease(turned / 2.5);
    const far = end - 24, back = clamp(turned / BACK), homeward = mix(far, seat, back);
    const twang = s > OUT - 0.3 ? Math.exp(-(s - OUT + 0.3) * 3) * Math.sin((s - OUT + 0.3) * 24) * 4 : 0;
    const at = (x) => {
      const mess = 6 * (1 - ease((ball - x - 28) / 62)) * (1 - ease((s - OUT + 0.7) / 0.6)), u = (x - left) / (end - left);
      const bend = Math.sin(u * 7 + t * 0.7) * 1.8 * green + twang * Math.sin(Math.PI * u);
      return [x + Math.sin(x * 0.52) * mess * 1.25, line - 1 - green * 1.5 + bend - mess * (0.75 + 0.75 * Math.cos(x * 0.43))];
    };
    g2.lineCap = "round";
    g2.lineJoin = "round";
    const stem = () => {
      g2.beginPath();
      for (let x = left; x <= ball; x += 1.5) g2.lineTo(...at(x));
      g2.stroke();
    };
    g2.lineWidth = 2.4;
    g2.strokeStyle = css2("--terracotta");
    g2.globalAlpha = 1 - green;
    stem();
    if (green) {
      g2.strokeStyle = css2("--vine");
      g2.globalAlpha = green;
      stem();
    }
    g2.globalAlpha = 1;
    if (turned > 0) {
      const from = seat + 30, n = Math.floor((end - from) / 13), colours = ["--vine", "--olive", "--vine", "--marigold", "--olive", "--terracotta"];
      for (let i = 0; i < n; i++) {
        const x0 = from + i * 13, passed = BACK * (far - x0 + 22) / (far - seat);
        const age = turned - Math.max(0.1, passed), open = age <= 0 ? 0 : 1 - Math.exp(-age * 4) * Math.cos(age * 7);
        if (open <= 0) continue;
        const [x, y] = at(x0), long = ((i % 2 ? 14 : 19) + hash(i) * 6) * open, wide = long * 0.24, lean = (i % 2 ? 1.02 : 0.2) + (hash(i + 30) - 0.5) * 0.3 + Math.sin(t * 1.1 + i) * 0.05;
        g2.save();
        g2.translate(x, y);
        g2.rotate(lean);
        g2.beginPath();
        g2.moveTo(0, 0);
        g2.bezierCurveTo(-wide * 1.5, -long * 0.35, -wide, -long * 0.8, 0, -long);
        g2.bezierCurveTo(wide, -long * 0.8, wide * 1.5, -long * 0.35, 0, 0);
        g2.fillStyle = css2(colours[Math.floor(hash(i + 7) * 6)]);
        g2.fill();
        g2.strokeStyle = css2("--bg");
        g2.lineWidth = 0.9;
        g2.beginPath();
        g2.moveTo(0, -3);
        g2.lineTo(0, -long * 0.74);
        g2.stroke();
        g2.restore();
      }
    }
    if (R > 1.5) {
      g2.save();
      g2.translate(ball, line - R);
      g2.rotate((ball - start) / Math.max(7, R));
      g2.fillStyle = css2("--bg");
      g2.beginPath();
      g2.arc(0, 0, R * 0.8, 0, 7);
      g2.fill();
      g2.strokeStyle = css2("--terracotta");
      g2.lineWidth = 1.7;
      g2.beginPath();
      for (let i = 0; i <= 190; i++) {
        const a = i * 0.21, r = R * (0.72 + 0.34 * Math.sin(a * 2.37) * Math.cos(a * 0.71));
        g2.lineTo(Math.cos(a + Math.sin(a * 0.63) * 1.7) * r, Math.sin(a * 1.13) * r);
      }
      g2.stroke();
      g2.restore();
    }
    const place = (x, y, flip, squash = 1) => {
      g2.translate(x, line - y);
      g2.scale(k * flip / squash, k * squash);
    };
    const jump = (since) => Math.sin(clamp(since / HOP) * Math.PI) * 9;
    g2.save();
    if (s < HOME + HOP / 2) {
      const home = s > OUT + HOP / 2, x = home ? homeward : Math.min(far, ball - R - 24);
      place(x, jump(s - OUT) + jump(s - HOME), home ? -1 : 1);
      walking(g2, (home ? far - x : x) / (67 * k), t, dark);
    } else {
      const land = s - HOME - HOP;
      place(seat, jump(s - HOME), 1, land > 0 ? 1 - Math.exp(-land * 7) * Math.cos(land * 16) * 0.12 : 1.05);
      sitting(g2, t, dark);
    }
    g2.restore();
  }

  // kitty.ts
  var canvas = document.querySelector("#kitty");
  var g = canvas.getContext("2d");
  var still = matchMedia("(prefers-reduced-motion: reduce)");
  var css = (name) => {
    canvas.style.color = `var(${name})`;
    return getComputedStyle(canvas).color;
  };
  var born = performance.now();
  var seen = true;
  var night = matchMedia("(prefers-color-scheme: dark)");
  var draw = (now) => {
    const theme = document.documentElement.dataset.theme;
    document.documentElement.dataset.look = (theme ? theme === "dark" : night.matches) ? "warmDark" : "";
    const w = canvas.clientWidth, h = canvas.clientHeight, scale = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.round(w * scale)) {
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
    }
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.clearRect(0, 0, w, h);
    kitty({ g, w, h, t: still.matches ? 20 : now / 1e3 + 20, s: still.matches ? LEAFY : (now - born) / 1e3, css });
  };
  var tick = (now) => {
    if (seen) draw(now);
    requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
  }).observe(canvas);
  requestAnimationFrame(tick);
})();
