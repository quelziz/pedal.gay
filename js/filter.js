(function () {
  var box = document.getElementById("guestbooks___guestbook-messages-container");
  var list = window.BADWORDS;
  if (!box || !list) return;

  var SWAP = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s", "!": "i", "ł": "l" };

  function plain(text) {
    return text.split("").map(function (c) {
      var low = c.toLowerCase();
      if (SWAP[low]) return SWAP[low];
      var base = low.normalize("NFD").charAt(0);
      return base || c;
    }).join("");
  }

  function squash(word) {
    return word.replace(/(.)\1+/g, "$1");
  }

  function hide(word) {
    return word.charAt(0) + "*".repeat(Math.max(word.length - 1, 2));
  }

  var words = new Set(), phrases = [];
  list.words.forEach(function (w) {
    var p = plain(w);
    if (/^[a-z]+$/.test(p)) words.add(p);
    else phrases.push(p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+"));
  });
  var phrase = new RegExp("(^|[^a-z])(" + phrases.join("|") + ")(?![a-z])", "g");

  function bad(word) {
    var p = plain(word), s = squash(p);
    if (words.has(p) || (s !== p && s.length > 3 && words.has(s))) return true;
    return list.stems.some(function (stem) { return p.indexOf(stem) !== -1 || s.indexOf(squash(stem)) !== -1; });
  }

  function clean(text) {
    text = text.replace(/(https?:\/\/|www\.)\S+|\S+\.(com|net|org|xxx|tv|pl|ru)\b\S*/gi, function (link) {
      return link.split(/[^\p{L}\p{N}@$!]+/u).some(bad) ? "[link removed]" : link;
    });
    var chars = text.split("");
    plain(text).replace(phrase, function (all, before, hit, at) {
      for (var i = at + before.length + 1; i < at + all.length; i++) if (/\S/.test(chars[i])) chars[i] = "*";
      return all;
    });
    return chars.join("").replace(/[\p{L}\p{N}@$!]+/gu, function (word) {
      return bad(word) ? hide(word) : word;
    });
  }

  function run() {
    box.querySelectorAll(".guestbook-message").forEach(function (msg) {
      if (msg.dataset.clean) return;
      msg.dataset.clean = "1";
      var name = msg.querySelector("b a") || msg.querySelector("b");
      var text = msg.querySelector("blockquote");
      if (name) name.textContent = clean(name.textContent);
      if (text) text.replaceChildren(window.guestbookHtml(text.textContent, clean));
      var link = msg.querySelector("b a");
      if (link && clean(link.href) !== link.href) link.removeAttribute("href");
    });
  }

  window.cleanGuestbookText = clean;
  new MutationObserver(run).observe(box, { childList: true, subtree: true });
  run();
})();
