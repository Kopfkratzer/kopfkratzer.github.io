/* Kopfkratzer – neuer Look (Entwurf): Einblenden, Scroll-Effekte, Zähler, Bildvergrößerung, Newsletter. Keine Cookies. */
(function () {
  "use strict";
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!still) document.documentElement.classList.add("js");

  // Sanftes Einblenden
  var rv = document.querySelectorAll(".rv");
  if (still || !("IntersectionObserver" in window)) {
    rv.forEach(function (e) { e.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    rv.forEach(function (e) {
      var s = e.parentElement ? Array.prototype.indexOf.call(e.parentElement.children, e) : 0;
      e.style.transitionDelay = Math.min(s, 4) * 80 + "ms";
      io.observe(e);
    });
  }

  // Scroll-Fortschritt (--p) für Cover-Effekte
  var movers = document.querySelectorAll("[data-scroll]");
  if (!still && movers.length) {
    var tick = false;
    var upd = function () {
      tick = false;
      movers.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var p = Math.min(1, Math.max(0, 1 - r.top / innerHeight));
        el.style.setProperty("--p", p.toFixed(3));
      });
    };
    addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  // Zahlen hochzählen
  if (!still && "IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        co.unobserve(e.target);
        var el = e.target, end = +el.getAttribute("data-count"), t0 = performance.now();
        (function step(now) {
          var q = Math.min(1, (now - t0) / 1400);
          el.textContent = Math.round(end * (1 - Math.pow(1 - q, 3)));
          if (q < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.6 });
    document.querySelectorAll("[data-count]").forEach(function (e) { if (isNaN(+e.getAttribute("data-count"))) return; e.textContent = "0"; co.observe(e); });
  }

  // Bildvergrößerung für Innenseiten
  var shots = document.querySelectorAll("[data-zoom]");
  if (shots.length) {
    var box = document.createElement("div");
    box.className = "lightbox"; box.hidden = true; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Vergrößerte Seite");
    box.innerHTML = '<img alt="">';
    document.body.appendChild(box);
    var big = box.querySelector("img");
    var close = function () { box.hidden = true; };
    shots.forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        big.src = a.getAttribute("href"); big.alt = a.querySelector("img").alt;
        box.hidden = false;
      });
    });
    box.addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }

  // Newsletter (Brevo, Double-Opt-in) – gleiche Logik wie site.js
  var f = document.querySelector("[data-nl-form]");
  if (f) {
    var wrap = f.closest(".nl-box"), ok = wrap.querySelector(".nl-ok"), status = f.querySelector(".nl-status"),
        email = f.querySelector('input[name="EMAIL"]'), btn = f.querySelector("button"),
        boxes = f.querySelectorAll('input[name="lists_25[]"]');
    var say = function (m) { status.textContent = m; status.hidden = !m; };
    var pick = function (id) { boxes.forEach(function (b) { if (b.value === String(id)) b.checked = true; }); };
    if (f.getAttribute("data-preselect")) pick(f.getAttribute("data-preselect"));
    document.querySelectorAll("[data-nl]").forEach(function (a) { a.addEventListener("click", function () { pick(a.getAttribute("data-nl")); }); });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var any = Array.prototype.some.call(boxes, function (b) { return b.checked; });
      if (!any) { say("Bitte wähle mindestens ein Thema aus."); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) { say("Bitte gib eine gültige E-Mail-Adresse ein."); email.focus(); return; }
      if (f.querySelector('input[name="email_address_check"]').value) return;
      say(""); btn.disabled = true;
      var done = function () { f.hidden = true; ok.hidden = false; ok.focus(); };
      fetch(f.action + (f.action.indexOf("?") > -1 ? "&" : "?") + "isAjax=1", { method: "POST", body: new FormData(f) })
        .then(function (r) { return r.json().catch(function () { return { success: r.ok }; }); })
        .then(function (d) { if (d && d.success !== false) done(); else say("Das hat leider nicht geklappt. Bitte versuche es noch einmal."); })
        .catch(done)
        .then(function () { btn.disabled = false; });
    });
  }

  // Daumen-Abstimmung (Zähldienst Abacus, ohne Cookies) – wie site.js
  var API = "https://abacus.jasoncameron.dev/", NS = "kopfkratzer.de/";
  document.querySelectorAll("[data-vote]").forEach(function (box) {
    var id = box.getAttribute("data-vote"), btns = box.querySelectorAll(".vote-btn"), note = box.querySelector(".vote-note"), mine = null;
    try { mine = localStorage.getItem("kk-vote-" + id); } catch (e) {}
    function show(dir, n) { var el = box.querySelector('[data-count="' + dir + '"]'); if (el && typeof n === "number") el.textContent = n; }
    function lock(dir) {
      box.classList.add("has-voted");
      btns.forEach(function (b) { b.disabled = true; b.setAttribute("aria-pressed", b.getAttribute("data-dir") === dir ? "true" : "false"); });
    }
    ["ja", "nein"].forEach(function (dir) {
      fetch(API + "get/" + NS + id + "-" + dir).then(function (r) { return r.ok ? r.json() : { value: 0 }; })
        .then(function (d) { show(dir, d.value || 0); }).catch(function () {});
    });
    if (mine) { lock(mine); note.textContent = "Danke, du hast schon abgestimmt!"; note.hidden = false; }
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var dir = b.getAttribute("data-dir");
        lock(dir);
        try { localStorage.setItem("kk-vote-" + id, dir); } catch (e) {}
        var el = box.querySelector('[data-count="' + dir + '"]'), cur = parseInt(el.textContent, 10);
        if (!isNaN(cur)) el.textContent = cur + 1;
        note.textContent = "Danke für deine Stimme!"; note.hidden = false;
        fetch(API + "hit/" + NS + id + "-" + dir).then(function (r) { return r.json(); }).then(function (d) { show(dir, d.value); }).catch(function () {});
      });
    });
  });

  // Kontaktformular (Web3Forms) – gleiche Logik wie site.js
  var form = document.getElementById("kontaktformular");
  if (form) (function (form) {
    var card = form.closest(".form-card") || form.parentNode, success = card.querySelector(".form-success"), status = form.querySelector(".form-status"),
        sbtn = form.querySelector(".btn-send"), sbtnLabel = sbtn.querySelector(".btn-label"),
        msg = form.querySelector("#kf-nachricht"), count = form.querySelector("#kf-count"),
        max = parseInt(msg.getAttribute("maxlength"), 10) || 4000;
    try {
      var q = new URLSearchParams(window.location.search), buch = q.get("buch"), thema = q.get("thema");
      if (buch) {
        var sel = form.querySelector("#kf-buch");
        Array.prototype.some.call(sel.options, function (o) { if (o.text.indexOf(buch) === 0) { sel.value = o.value || o.text; return true; } return false; });
      }
      if (thema) {
        Array.prototype.some.call(form.querySelectorAll('input[name="anliegen"]'), function (r) {
          if (r.value.toLowerCase().indexOf(thema.toLowerCase()) === 0) { r.checked = true; return true; } return false;
        });
      }
    } catch (err) {}
    var updateCount = function () { var n = msg.value.length; count.textContent = n + " / " + max; count.classList.toggle("warn", n > max * 0.9); };
    msg.addEventListener("input", updateCount); updateCount();
    var checks = [
      { el: form.querySelector("#kf-name"), err: "#kf-name-err", ok: function (el) { return el.value.trim().length > 0; } },
      { el: form.querySelector("#kf-email"), err: "#kf-email-err", ok: function (el) { var v = el.value.trim(); return v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); } },
      { el: msg, err: "#kf-msg-err", ok: function (el) { return el.value.trim().length >= 10; } },
      { el: form.querySelector("#kf-dsgvo"), err: "#kf-dsgvo-err", ok: function (el) { return el.checked; } }
    ];
    var validate = function (c, showIt) {
      var good = c.ok(c.el), errEl = form.querySelector(c.err);
      if (showIt || good) {
        errEl.hidden = good; c.el.setAttribute("aria-invalid", good ? "false" : "true");
        var w = c.el.closest(".field"); if (w) w.classList.toggle("has-error", !good);
      }
      return good;
    };
    checks.forEach(function (c) {
      c.el.addEventListener(c.el.type === "checkbox" ? "change" : "blur", function () { if (c.el.type === "checkbox" || c.el.value) validate(c, true); });
      c.el.addEventListener("input", function () { if (c.el.getAttribute("aria-invalid") === "true") validate(c, true); });
    });
    var setStatus = function (text, kind) { status.hidden = !text; status.className = "form-status" + (kind ? " is-" + kind : ""); status.innerHTML = text || ""; };
    var setBusy = function (b) { sbtn.disabled = b; sbtnLabel.textContent = b ? "Wird gesendet …" : "Nachricht senden"; };
    var showSuccess = function (text) {
      form.hidden = true; if (text) success.querySelector("p").textContent = text;
      success.hidden = false; success.focus(); card.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
    };
    card.querySelector(".form-again").addEventListener("click", function () {
      form.reset(); updateCount(); setStatus(""); success.hidden = true; form.hidden = false; form.querySelector("#kf-name").focus();
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault(); setStatus("");
      var firstBad = null;
      checks.forEach(function (c) { if (!validate(c, true) && !firstBad) firstBad = c.el; });
      if (firstBad) { setStatus("Bitte prüfe die markierten Felder.", "error"); firstBad.focus(); return; }
      if (form.querySelector('[name="botcheck"]').checked) return;
      var anliegen = (form.querySelector('input[name="anliegen"]:checked') || {}).value || "Nachricht", buchWert = form.querySelector("#kf-buch").value;
      var data = { name: form.querySelector("#kf-name").value.trim(), email: form.querySelector("#kf-email").value.trim(), anliegen: anliegen, buch: buchWert || "–", message: msg.value.trim() };
      var subject = "Kopfkratzer: " + anliegen + (buchWert ? " – " + buchWert : ""), key = (form.getAttribute("data-access-key") || "").trim(), to = form.getAttribute("data-mailto");
      if (!key) {
        var body = "Anliegen: " + data.anliegen + "\nBuch: " + data.buch + "\n\n" + data.message + "\n\n--\n" + data.name + (data.email ? "\n" + data.email : "");
        window.location.href = "mailto:" + to + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        setStatus('Dein E-Mail-Programm öffnet sich mit der fertigen Nachricht. Klappt das nicht? Schreib direkt an <a href="mailto:' + to + '">' + to + "</a>.", "info");
        return;
      }
      setBusy(true);
      var payload = { access_key: key, subject: subject, from_name: "Kopfkratzer Kontaktformular", name: data.name, Anliegen: data.anliegen, Buch: data.buch, message: data.message, botcheck: false };
      if (data.email) { payload.email = data.email; payload.replyto = data.email; } else { payload["E-Mail"] = "keine angegeben (Absender möchte keine Antwort)"; }
      fetch(form.action, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, json: j }; }); })
        .then(function (res) {
          setBusy(false);
          if (res.ok && res.json.success !== false) {
            var vorname = data.name.split(" ")[0];
            showSuccess(data.email ? "Danke, " + vorname + "! Ich melde mich so bald wie möglich bei dir unter " + data.email + "." : "Danke, " + vorname + "! Deine Nachricht ist bei mir angekommen. Ich lese sie persönlich.");
          } else { throw new Error("Fehler"); }
        })
        .catch(function () { setBusy(false); setStatus('Das hat leider nicht geklappt. Bitte versuche es gleich noch einmal oder schreib direkt an <a href="mailto:' + to + '">' + to + "</a>.", "error"); });
    });
  })(form);
})();

/* Max & Lumi: eigener YouTube-Kinderkanal (20.12.2026) – Leiste oben + YouTube-Links umstellen */
(function () {
  "use strict";
  var K = "https://www.youtube.com/@maxundlumi", A = "https://www.youtube.com/@Kopfkratzer-l7b";
  function neuerLink(href, text) {
    var a = document.createElement("a");
    a.href = href; a.target = "_blank"; a.rel = "noopener"; a.textContent = text;
    return a;
  }
  function los() {
    if (!document.querySelector(".mlbar")) {
      var bar = neuerLink(K, "");
      bar.className = "wabar mlbar"; bar.style.background = "#c4001f";
      bar.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z"/></svg>' +
        '<span><b>Neu:</b> Max &amp; Lumi haben jetzt einen eigenen YouTube-Kanal<span class="wa-lang"> – alle Buchvideos und Kinder-Shorts</span></span><span class="wa-go">Zum Kanal ›</span>';
      var wa = document.querySelector(".wabar");
      if (wa) wa.parentNode.insertBefore(bar, wa); else document.body.insertBefore(bar, document.body.firstChild);
    }
    document.querySelectorAll('a[href="' + A + '"]').forEach(function (l) {
      var t = l.textContent.trim(), box = l.closest(".b-yt");
      if (t === "Videos") { l.href = K; }
      else if (t === "YouTube") {
        l.href = K; l.textContent = "YouTube Max & Lumi";
        l.parentNode.insertBefore(neuerLink(A, "YouTube Wissenschaft"), l.nextSibling);
      } else if (box) {
        l.href = K; l.textContent = "Zum Kanal Max & Lumi";
        var h = box.querySelector("h3"), p = box.querySelector("p"), w = box.querySelector(".when");
        if (h) h.textContent = "Max & Lumi haben jetzt ihren eigenen Kanal.";
        if (p) p.textContent = "Alle Buchvideos und jeden Tag um 19 Uhr ein neuer Kinder-Short.";
        if (w) w.textContent = "19:00";
      }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", los); else los();
})();