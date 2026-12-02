/* Playnook SDK v1 — include in every game: <script src="/sdk/playnook-sdk.js"></script>
 * Talks to the portal over postMessage. Games run in an opaque-origin sandbox,
 * so saving goes through the portal instead of localStorage. */
(function () {
  var pending = {};
  var seq = 0;
  var inFrame = window.parent !== window;

  function send(type, payload) {
    var id = "m" + ++seq;
    var msg = { source: "playnook", id: id, type: type, payload: payload || null };
    if (!inFrame) {
      // Standalone (opened directly): resolve with sensible defaults.
      return Promise.resolve(type === "load" ? null : type === "rewarded-break" ? { rewarded: true } : {});
    }
    return new Promise(function (resolve) {
      pending[id] = resolve;
      window.parent.postMessage(msg, "*");
    });
  }

  window.addEventListener("message", function (e) {
    if (e.source !== window.parent) return;
    var m = e.data;
    if (!m || m.source !== "playnook-portal" || !pending[m.id]) return;
    var done = pending[m.id];
    delete pending[m.id];
    done(m.payload);
  });

  var playing = false;
  var settings = null;

  window.PlaynookSDK = {
    init: function () {
      // Handshake: re-send until the portal answers, in case it wasn't listening yet.
      var p = send("init");
      if (inFrame) {
        var id = "m" + seq, tries = 0;
        var t = setInterval(function () {
          if (!pending[id] || ++tries > 20) return clearInterval(t);
          window.parent.postMessage({ source: "playnook", id: id, type: "init", payload: null }, "*");
        }, 250);
      }
      return p.then(function (s) { settings = s || {}; return settings; });
    },
    getSettings: function () { return settings; },
    gameLoadingFinished: function () { send("loading-finished"); },
    gameplayStart: function () { if (!playing) { playing = true; send("gameplay-start"); } },
    gameplayStop: function () { if (playing) { playing = false; send("gameplay-stop"); } },
    /** Ad break between levels/rounds. Resolves when the game may continue. */
    commercialBreak: function () { return send("commercial-break"); },
    /** Optional ad for a reward. Resolves true if the reward should be given. */
    rewardedBreak: function () {
      return send("rewarded-break").then(function (r) { return !!(r && r.rewarded); });
    },
    save: function (data) { return send("save", data); },
    load: function () { return send("load"); },
    track: function (name, data) { send("event", { name: name, data: data || null }); },
  };
})();
