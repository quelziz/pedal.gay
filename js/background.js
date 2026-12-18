(function () {
  if (window.matchMedia("(pointer: coarse)").matches) return;
  var TILE = 320;

  function fit() {
    document.documentElement.style.setProperty("--bg-size", TILE / window.devicePixelRatio + "px");
  }

  fit();
  window.addEventListener("resize", fit);
})();
