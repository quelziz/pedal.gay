(function () {
  window.addEventListener("wheel", function (e) {
    if (e.ctrlKey) e.preventDefault();
  }, { passive: false });

  window.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && ["+", "=", "-", "_"].indexOf(e.key) !== -1) e.preventDefault();
  });
})();
