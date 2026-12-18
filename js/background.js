(function () {
  if (window.matchMedia("(pointer: coarse)").matches) return;
  var TILE = 320;

  function fit() {
    document.body.style.backgroundSize = TILE / window.devicePixelRatio + "px";
  }

  fit();
  window.addEventListener("resize", fit);
})();
