(function () {
  var SIMPLE = ["H1", "H2", "H3", "B", "STRONG", "I", "EM", "U", "S", "SMALL", "P", "BR", "HR", "CENTER", "UL", "OL", "LI", "CODE", "SPAN"];
  var BLOCK = ["H1", "H2", "H3", "P", "BR", "HR", "CENTER", "LI", "IMG"];
  var DROP = ["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "TEMPLATE", "NOSCRIPT", "SVG", "MATH", "TEXTAREA", "SELECT", "TITLE", "AUDIO", "VIDEO", "CANVAS"];
  var MAX_NODES = 200, MAX_IMAGES = 2, MAX_DEPTH = 12;

  function color(node) {
    var value = (node.getAttribute("color") || "").trim();
    var style = /(?:^|;)\s*color\s*:\s*([^;]+)/i.exec(node.getAttribute("style") || "");
    if (style) value = style[1].trim();
    return /^(#[0-9a-f]{3,8}|[a-z]{3,25})$/i.test(value) && CSS.supports("color", value) ? value : "";
  }

  function address(value, clean) {
    try {
      var url = new URL((value || "").trim());
      if (url.protocol !== "https:" || url.username || url.password) return "";
      return clean(url.href) === url.href ? url.href : "";
    } catch (_) {
      return "";
    }
  }

  window.guestbookHtml = function (text, clean) {
    var source = new DOMParser().parseFromString("<body>" + text, "text/html").body;
    var out = document.createDocumentFragment();
    var nodes = 0, images = 0, raw = "", cleaned = "";

    function copy(from, to, depth) {
      Array.from(from.childNodes).forEach(function (node) {
        if (++nodes > MAX_NODES) return;
        if (node.nodeType === 3) {
          var safe = clean(node.data);
          raw += node.data;
          cleaned += safe;
          to.appendChild(document.createTextNode(safe));
          return;
        }
        if (node.nodeType !== 1) return;
        var tag = node.tagName.toUpperCase();
        if (DROP.indexOf(tag) !== -1) return;
        if (BLOCK.indexOf(tag) !== -1) {
          raw += "\n";
          cleaned += "\n";
        }
        var made = null;
        if (tag === "IMG") {
          var src = address(node.getAttribute("src"), clean);
          if (!src || ++images > MAX_IMAGES) return;
          made = document.createElement("img");
          made.loading = "lazy";
          made.referrerPolicy = "no-referrer";
          made.alt = clean(node.getAttribute("alt") || "");
          made.src = src;
          to.appendChild(made);
          return;
        }
        if (tag === "A") {
          var href = address(node.getAttribute("href"), clean);
          if (href) {
            made = document.createElement("a");
            made.href = href;
            made.target = "_blank";
            made.rel = "ugc nofollow noopener noreferrer";
          }
        } else if (tag === "FONT") {
          made = document.createElement("span");
        } else if (SIMPLE.indexOf(tag) !== -1) {
          made = document.createElement(tag.toLowerCase());
        }
        if (made && color(node)) made.style.color = color(node);
        if (made && depth < MAX_DEPTH) {
          to.appendChild(made);
          copy(node, made, depth + 1);
        } else {
          copy(node, to, depth);
        }
      });
    }

    copy(source, out, 0);
    if (clean(raw) !== cleaned) {
      out = document.createDocumentFragment();
      out.appendChild(document.createTextNode(clean(raw)));
    }
    if (!out.textContent.trim() && !out.querySelector("img")) {
      out = document.createDocumentFragment();
      out.appendChild(document.createTextNode("[removed]"));
    }
    return out;
  };
})();
