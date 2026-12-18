(function () {
  var track = document.querySelector(".btn-track");
  if (!track) return;
  Array.from(track.children).forEach(function (button) {
    var copy = button.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    copy.tabIndex = -1;
    track.appendChild(copy);
  });
})();
