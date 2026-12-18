(function () {
  var ARROW = [
    "X...........", "XX..........", "XoX.........", "XooX........", "XoooX.......",
    "XooooX......", "XoooooX.....", "XooooooX....", "XoooooooX...", "XooooooooX..",
    "XoooooXXXXX.", "XooXooX.....", "XoX.XooX....", "XX..XooX....", "X....XooX...",
    ".....XooX...", "......XX...."
  ];
  var FLOWER = [".aa.aa.", "abbabba", "abbcbba", ".acdca.", "abbcbba", "abbabba", ".aa.aa."];
  var PETAL = [".ab", "abb", "bc."];
  var GOLD = { a: "#d9922f", b: "#fbd06a", c: "#e9a93c", d: "#7a3a10" };

  function sprite(rows, colors) {
    var c = document.createElement("canvas");
    c.width = rows[0].length;
    c.height = rows.length;
    var g = c.getContext("2d");
    rows.forEach(function (row, y) {
      row.split("").forEach(function (k, x) {
        if (!colors[k]) return;
        g.fillStyle = colors[k];
        g.fillRect(x, y, 1, 1);
      });
    });
    return c;
  }

  var arrow = sprite(ARROW, { X: "#2a1404", o: "#fff" });
  var flower = sprite(FLOWER, GOLD);
  var petal = sprite(PETAL, GOLD);

  var style = document.createElement("style");
  style.textContent = "html, body { cursor: url(" + arrow.toDataURL() + ") 0 0, default; }";
  document.head.appendChild(style);

  var canvas = document.createElement("canvas");
  canvas.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:9999";
  document.body.appendChild(canvas);
  var g = canvas.getContext("2d");
  var bits = [];
  var running = false;

  function size() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  size();
  window.addEventListener("resize", size);

  function add(img, x, y, vx, vy, fall, life, scale) {
    bits.push({ img: img, x: x, y: y, vx: vx, vy: vy, fall: fall, life: life, scale: scale, born: performance.now() });
  }

  window.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse") return;
    add(flower, e.clientX, e.clientY, 0, 0, 0, 450, 3);
    for (var i = 0; i < 7; i++) {
      var a = i / 7 * Math.PI * 2 + Math.random() * 0.4;
      add(petal, e.clientX, e.clientY, Math.cos(a) * 90, Math.sin(a) * 90 - 40, 130, 750, 2);
    }
    if (!running) {
      running = true;
      requestAnimationFrame(frame);
    }
  });

  function frame(now) {
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.imageSmoothingEnabled = false;
    bits = bits.filter(function (b) { return now - b.born < b.life; });
    bits.forEach(function (b) {
      var s = Math.max(0, now - b.born) / 1000;
      var w = b.img.width * b.scale, h = b.img.height * b.scale;
      g.globalAlpha = s * 1000 > b.life * 0.75 ? 0.5 : 1;
      g.drawImage(b.img, Math.round(b.x + b.vx * s - w / 2), Math.round(b.y + b.vy * s + b.fall * s * s - h / 2), w, h);
    });
    g.globalAlpha = 1;
    running = bits.length > 0;
    if (running) requestAnimationFrame(frame);
  }
})();
