var DISCORD_ID = "1508110565485056152";
var REFRESH_MS = 30000;

(function () {
  var $ = function (id) { return document.getElementById(id); };
  var STATUS_TEXT = { online: "Online", idle: "Idle", dnd: "Do Not Disturb", offline: "Offline" };
  var TYPE_TEXT = ["Playing", "Streaming", "Listening to", "Watching", "", "Competing in"];

  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function assetUrl(act, key) {
    var a = act.assets && act.assets[key];
    if (!a) return "";
    if (a.indexOf("mp:external/") === 0) return "https://media.discordapp.net/external/" + a.slice(12);
    if (a.indexOf("spotify:") === 0) return "https://i.scdn.co/image/" + a.slice(8);
    if (act.application_id) return "https://cdn.discordapp.com/app-assets/" + act.application_id + "/" + a + ".png";
    return "";
  }

  function render(d) {
    var u = d.discord_user;
    $("dc-name").textContent = u.global_name || u.username;
    $("dc-username").textContent = "@" + u.username;
    $("dc-avatar").src = u.avatar
      ? "https://cdn.discordapp.com/avatars/" + u.id + "/" + u.avatar + ".png?size=80"
      : "https://cdn.discordapp.com/embed/avatars/0.png";
    $("dc-dot").className = "dc-dot " + d.discord_status;

    var custom = d.activities.filter(function (a) { return a.type === 4; })[0];
    $("dc-status").textContent = STATUS_TEXT[d.discord_status] +
      (custom && custom.state ? " · " + custom.state : "");

    var html = "";
    if (d.listening_to_spotify && d.spotify) {
      html += '<div class="dc-act">' +
        (d.spotify.album_art_url ? '<img src="' + esc(d.spotify.album_art_url) + '" alt="">' : "") +
        "<div><small>Listening to Spotify</small><br><b>" + esc(d.spotify.song) + "</b><br>" + esc(d.spotify.artist) + "</div></div>";
    }
    d.activities.forEach(function (a) {
      if (a.type === 4 || a.id === "spotify:1") return;
      var img = assetUrl(a, "large_image");
      html += '<div class="dc-act">' + (img ? '<img src="' + esc(img) + '" alt="">' : "") +
        "<div><small>" + esc(TYPE_TEXT[a.type] || "") + "</small><br><b>" + esc(a.name) + "</b>" +
        (a.details ? "<br>" + esc(a.details) : "") + (a.state ? "<br>" + esc(a.state) : "") + "</div></div>";
    });
    $("dc-activity").innerHTML = html;
  }

  function load() {
    if (!DISCORD_ID) { $("dc-status").textContent = "(no Discord ID set in js/discord.js)"; return; }
    fetch("https://api.lanyard.rest/v1/users/" + DISCORD_ID)
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j.success) render(j.data);
        else $("dc-status").textContent = "Lanyard: join discord.gg/lanyard";
      })
      .catch(function () { $("dc-status").textContent = "could not load status"; });
  }

  load();
  setInterval(load, REFRESH_MS);
})();
