(function () {
  var start = document.getElementById("start");
  var reveal = document.getElementById("reveal");
  var openBtn = document.getElementById("openBtn");
  var replayBtn = document.getElementById("replayBtn");
  var sparkles = document.getElementById("sparkles");
  var canvas = document.getElementById("snow");
  var ctx = canvas.getContext("2d");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var opening = false;
  var flakes = [];
  var rafId = 0;
  var timers = [];

  function later(fn, ms) {
    var id = window.setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function clearTimers() {
    timers.forEach(function (id) {
      window.clearTimeout(id);
    });
    timers = [];
  }

  function resizeCanvas() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeFlakes() {
    var count = window.innerWidth < 700 ? 36 : 54;
    flakes = [];
    for (var i = 0; i < count; i += 1) {
      flakes.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: 1.3 + Math.random() * 2.4,
        s: 0.35 + Math.random() * 0.7,
        w: Math.random() * Math.PI * 2,
        a: 0.45 + Math.random() * 0.45
      });
    }
  }

  function drawSnow() {
    if (reduceMotion.matches) {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      return;
    }
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (var i = 0; i < flakes.length; i += 1) {
      var f = flakes[i];
      f.w += 0.01;
      f.y += f.s;
      f.x += Math.sin(f.w) * 0.35;
      if (f.y > window.innerHeight + 4) {
        f.y = -4;
        f.x = Math.random() * window.innerWidth;
      }
      ctx.beginPath();
      ctx.fillStyle = "rgba(255,255,255," + f.a + ")";
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    rafId = window.requestAnimationFrame(drawSnow);
  }

  function startSnow() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    resizeCanvas();
    makeFlakes();
    if (!reduceMotion.matches) {
      drawSnow();
    } else {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  function burstSparkles() {
    if (reduceMotion.matches) {
      return;
    }
    sparkles.innerHTML = "";
    var rect = openBtn.getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2 - 10;
    for (var i = 0; i < 28; i += 1) {
      var spark = document.createElement("span");
      var angle = (Math.PI * 2 * i) / 28 + Math.random() * 0.3;
      var dist = 80 + Math.random() * 130;
      spark.className = "spark";
      spark.style.left = cx + "px";
      spark.style.top = cy + "px";
      spark.style.setProperty("--dx", Math.cos(angle) * dist + "px");
      spark.style.setProperty("--dy", Math.sin(angle) * dist - 20 + "px");
      sparkles.appendChild(spark);
    }
    later(function () {
      sparkles.innerHTML = "";
    }, 1300);
  }

  function showCertificate() {
    document.body.classList.remove("is-opening");
    document.body.classList.add("is-revealed");
    reveal.hidden = false;
    start.setAttribute("aria-hidden", "true");
    replayBtn.focus({ preventScroll: true });
  }

  function openGift() {
    if (opening || document.body.classList.contains("is-revealed")) {
      return;
    }
    opening = true;
    reveal.hidden = false;
    document.body.classList.add("is-opening");
    if (reduceMotion.matches) {
      document.body.classList.add("reduced");
      later(showCertificate, 360);
      return;
    }
    later(burstSparkles, 520);
    later(showCertificate, 2300);
  }

  function replay() {
    clearTimers();
    sparkles.innerHTML = "";
    opening = false;
    document.body.classList.remove("is-opening", "is-revealed", "reduced");
    reveal.hidden = true;
    start.removeAttribute("aria-hidden");
    openBtn.focus({ preventScroll: true });
  }

  start.addEventListener("click", openGift);
  openBtn.addEventListener("click", function (event) {
    event.stopPropagation();
    openGift();
  });
  replayBtn.addEventListener("click", replay);

  window.addEventListener("resize", function () {
    startSnow();
  });

  if (typeof reduceMotion.addEventListener === "function") {
    reduceMotion.addEventListener("change", startSnow);
  }

  startSnow();
})();
