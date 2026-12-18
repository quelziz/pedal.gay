(function () {
  var win = document.querySelector(".main-window");
  var bar = win && win.querySelector(":scope > .title-bar");
  if (!bar) return;

  var x = 0, y = 0, drag = null;
  var KEEP = 80;

  function place(nx, ny) {
    var r = win.getBoundingClientRect();
    var baseLeft = r.left - x;
    var baseTop = r.top - y + window.scrollY;
    var vw = document.documentElement.clientWidth;
    x = Math.min(Math.max(nx, KEEP - r.width - baseLeft), vw - KEEP - baseLeft);
    y = Math.min(Math.max(ny, -baseTop), window.scrollY + window.innerHeight - bar.offsetHeight - baseTop);
    win.style.transform = x || y ? "translate(" + x + "px," + y + "px)" : "";
  }

  bar.addEventListener("pointerdown", function (e) {
    if (e.button !== 0 || e.target.closest("button")) return;
    drag = { px: e.clientX, py: e.clientY, x: x, y: y };
    bar.setPointerCapture(e.pointerId);
    win.classList.add("dragging");
  });

  bar.addEventListener("pointermove", function (e) {
    if (!drag) return;
    place(drag.x + e.clientX - drag.px, drag.y + e.clientY - drag.py);
  });

  function stop() {
    drag = null;
    win.classList.remove("dragging");
  }
  bar.addEventListener("pointerup", stop);
  bar.addEventListener("pointercancel", stop);

  bar.addEventListener("dblclick", function (e) {
    if (e.target.closest("button")) return;
    x = 0;
    y = 0;
    win.style.transform = "";
  });

  window.addEventListener("resize", function () {
    if (x || y) place(x, y);
  });
})();
