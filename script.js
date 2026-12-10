/* Priyanshu Jharia portfolio — renders content.js, video player, edit panel, timeline toy. */
(function () {
  "use strict";
  var STORE_KEY = "pc-portfolio-draft";
  var DEFAULT = JSON.parse(JSON.stringify(window.SITE));
  var site = loadDraft() || JSON.parse(JSON.stringify(DEFAULT));
  var localFiles = {}; // filename -> blob URL (files picked this session)

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
  function pad(n, l) { return String(n).padStart(l || 2, "0"); }
  function loadDraft() { try { var d = localStorage.getItem(STORE_KEY); return d ? JSON.parse(d) : null; } catch (e) { return null; } }
  function saveDraft() { try { localStorage.setItem(STORE_KEY, JSON.stringify(site)); } catch (e) {} }

  /* ---------- video link parsing ---------- */
  function parseSrc(src) {
    src = (src || "").trim();
    if (!src) return null;
    var m;
    if ((m = src.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/|live\/))([\w-]{6,})/)))
      return { kind: "youtube", embed: "https://www.youtube.com/embed/" + m[1] + "?autoplay=1&rel=0", thumb: "https://i.ytimg.com/vi/" + m[1] + "/hqdefault.jpg" };
    if ((m = src.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([\w-]+)/)))
      return { kind: "drive", embed: "https://drive.google.com/file/d/" + m[1] + "/preview", thumb: "https://lh3.googleusercontent.com/d/" + m[1] + "=w1000" };
    if ((m = src.match(/instagram\.com\/(?:reel|reels|p|tv)\/([\w-]+)/)))
      return { kind: "instagram", embed: "https://www.instagram.com/reel/" + m[1] + "/embed" };
    if ((m = src.match(/vimeo\.com\/(?:video\/)?(\d+)/)))
      return { kind: "vimeo", embed: "https://player.vimeo.com/video/" + m[1] + "?autoplay=1" };
    var name = src.split("/").pop();
    return { kind: "file", file: localFiles[name] || src };
  }

  /* ---------- render ---------- */
  function renderAll() {
    document.title = site.name.first + " " + site.name.last.replace(/\.$/, "") + " — Video Editor";
    $("firstName").textContent = site.name.first;
    $("lastName").textContent = site.name.last;
    $("disciplines").innerHTML = site.disciplines.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("");
    $("tagline").innerHTML = site.tagline;
    $("toolkit").innerHTML = site.toolkit.map(function (t) { return "<li><b>" + esc(t.short) + "</b>" + esc(t.name) + "</li>"; }).join("");
    $("aboutCopy").innerHTML = site.about.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
    $("stats").innerHTML = site.stats.map(function (s) { return "<div><strong>" + esc(s.value) + "</strong><span>" + esc(s.label) + "</span></div>"; }).join("");
    $("skills").innerHTML = site.skills.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("");
    $("emailText").textContent = site.email;
    $("connectBtn").href = "mailto:" + site.email;
    $("socials").innerHTML = site.socials.map(function (s) { return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.label) + " ↗</a>"; }).join("") +
      (site.phone ? "<span>" + esc(site.phone) + "</span>" : "");
    $("copyright").textContent = "© " + new Date().getFullYear() + " " + site.name.first + " " + site.name.last.replace(/\.$/, "");
    $("aboutPhoto").innerHTML = site.aboutPhoto ? '<img src="' + esc(site.aboutPhoto) + '" alt="' + esc(site.name.first) + '">' : '<div class="noise"></div>';
    renderWork();
    renderAdmin();
  }

  function renderWork() {
    var letters = "ABCDEFGHIJ";
    var tabs = "", cats = "";
    site.categories.forEach(function (c, ci) {
      var vids = site.videos.filter(function (v) { return v.category === c.id; });
      var vertical = c.ratio === "9:16";
      tabs += '<button type="button" data-target="' + esc(c.id) + '"' + (ci === 0 ? ' class="active"' : "") + '><span class="folder"></span>' +
        letters[ci] + " · " + esc(c.title) + " <sup>" + pad(vids.length) + "</sup></button>";
      cats += '<div class="cat" id="' + esc(c.id) + '"><div class="cat-head"><span class="letter">' + letters[ci] + '</span><span class="mono">' + esc(c.title) +
        '</span><span class="bar"></span><span class="mono meta">' + esc(c.ratio) + " · " + pad(vids.length) + ' files</span></div><div class="cards' + (vertical ? " vertical" : "") + '">';
      vids.forEach(function (v, vi) {
        var p = parseSrc(v.src), code = letters[ci] + "-" + pad(vi + 1);
        var thumb = v.thumb || (p && p.thumb) || "";
        var media = thumb ? '<div class="noise"></div><img src="' + esc(thumb) + '" alt="" loading="lazy" onerror="this.remove()">'
          : (p && p.kind === "file") ? '<video src="' + esc(p.file) + '#t=0.5" muted preload="metadata" playsinline></video>'
          : '<div class="noise"></div>' + (p ? "" : '<span class="mono empty-note">Add video in ✎ Edit</span>');
        var idx = site.videos.indexOf(v);
        // Hosts that block embedded players (window.LINK_OUT) open YouTube/Drive/Instagram videos in a new tab instead.
        var out = window.LINK_OUT && p && p.kind !== "file";
        cats += (out ? '<a class="card" href="' + esc(v.src) + '" target="_blank" rel="noopener"' : '<article class="card" tabindex="0"') + ' data-idx="' + idx + '"><div class="thumb">' + media +
          '<span class="corners"><i></i><i></i><i></i><i></i></span><span class="mono tag">' + code + '</span><span class="mono tag tag-r">' + esc(c.ratio) +
          '</span><span class="play">▶</span></div><div class="card-info"><div><h3>' + esc(v.title) + "</h3><p>" + esc(v.subtitle) +
          (out ? " · Opens on " + (p.kind === "youtube" ? "YouTube" : p.kind === "drive" ? "Drive" : p.kind === "instagram" ? "Instagram" : "Vimeo") : "") +
          '</p></div><span class="arrow">↗</span></div>' + (out ? "</a>" : "</article>");
      });
      cats += "</div></div>";
    });
    $("tabs").innerHTML = tabs;
    $("categories").innerHTML = cats;
  }

  /* ---------- tabs + cards ---------- */
  $("tabs").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var t = $(b.dataset.target); if (t) t.scrollIntoView({ behavior: "smooth" });
  });
  function openCard(card) {
    var v = site.videos[+card.dataset.idx], p = v && parseSrc(v.src);
    if (!p) { openAdmin(); return; }
    var cat = site.categories.filter(function (c) { return c.id === v.category; })[0];
    var inner = $("modalInner");
    inner.className = "modal-inner" + ((cat && cat.ratio === "9:16") || p.kind === "instagram" ? " vertical" : "");
    inner.innerHTML = p.kind === "file"
      ? '<video src="' + esc(p.file) + '" controls autoplay playsinline></video>'
      : '<iframe src="' + esc(p.embed) + '" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>';
    $("modal").hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeModal() { $("modal").hidden = true; $("modalInner").innerHTML = ""; document.body.style.overflow = ""; }
  $("categories").addEventListener("click", function (e) { var c = e.target.closest(".card"); if (c && c.tagName !== "A") openCard(c); });
  $("categories").addEventListener("keydown", function (e) { var c = e.target.closest(".card"); if (c && c.tagName !== "A" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openCard(c); } });
  // Edit panel only on your own computer (or add #edit to the address).
  var onMyComputer = location.protocol === "file:" || /^(localhost|127.0.0.1)$/.test(location.hostname);
  if (window.LINK_OUT || window.PUBLIC_SITE || (!onMyComputer && location.hash !== "#edit")) $("editToggle").hidden = true;
  $("modalClose").addEventListener("click", closeModal);
  $("modal").addEventListener("click", function (e) { if (e.target === $("modal")) closeModal(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeModal(); $("admin").hidden = true; } });

  /* ---------- nav highlight + clocks ---------- */
  var navLinks = document.querySelectorAll("[data-nav]");
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) navLinks.forEach(function (a) { a.classList.toggle("active", a.dataset.nav === en.target.id); });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["home", "work", "about"].forEach(function (id) { obs.observe($(id)); });

  function tick() {
    var ist = new Date(Date.now() + (new Date().getTimezoneOffset() + 330) * 60000);
    $("clock").textContent = "IST " + pad(ist.getHours()) + ":" + pad(ist.getMinutes()) + ":" + pad(ist.getSeconds());
  }
  tick(); setInterval(tick, 1000);
  var recStart = performance.now();
  (function rec() {
    var t = (performance.now() - recStart) / 1000;
    $("recTime").textContent = pad(Math.floor(t / 3600)) + ":" + pad(Math.floor(t / 60) % 60) + ":" + pad(Math.floor(t) % 60) + ":" + pad(Math.floor(t * 25) % 25);
    requestAnimationFrame(rec);
  })();

  $("copyBtn").addEventListener("click", function () {
    var b = this;
    (navigator.clipboard ? navigator.clipboard.writeText(site.email) : Promise.reject()).then(function () { b.textContent = "Copied"; }, function () { b.textContent = "Select & copy"; });
    setTimeout(function () { b.textContent = "Copy"; }, 1600);
  });

  /* ---------- edit / upload panel ---------- */
  function openAdmin() { $("admin").hidden = false; }
  $("editToggle").addEventListener("click", function () { $("admin").hidden = !$("admin").hidden; });
  $("adminClose").addEventListener("click", function () { $("admin").hidden = true; });

  function renderAdmin() {
    $("catSelect").innerHTML = site.categories.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.title) + " (" + esc(c.ratio) + ")</option>"; }).join("");
    var html = "";
    site.categories.forEach(function (c) {
      html += "<h4>" + esc(c.title) + "</h4>";
      site.videos.forEach(function (v, i) {
        if (v.category !== c.id) return;
        var warn = !v.src ? "No video yet — click ✎ to add a link" : "";
        html += '<div class="admin-item" data-i="' + i + '"><div class="t"><b>' + esc(v.title) + "</b><small" + (warn ? ' class="warn"' : "") + ">" + esc(warn || v.src) +
          '</small></div><button type="button" data-act="up" title="Move up">↑</button><button type="button" data-act="edit" title="Edit">✎</button><button type="button" data-act="del" title="Remove">✕</button></div>';
      });
    });
    $("adminList").innerHTML = html;
  }

  var editing = -1;
  var form = $("addForm");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = form.elements;
    var item = { category: f.category.value, title: f.title.value.trim(), subtitle: f.subtitle.value.trim(), src: f.src.value.trim(), thumb: f.thumb.value.trim() };
    if (editing > -1) site.videos[editing] = item; else site.videos.push(item);
    editing = -1;
    form.querySelector("[type=submit]").textContent = "+ Add video";
    form.reset(); $("filePick").value = "";
    saveDraft(); renderWork(); renderAdmin();
  });
  $("filePick").addEventListener("change", function () {
    var file = this.files[0]; if (!file) return;
    var clean = file.name.replace(/\s+/g, "-");
    localFiles[clean] = URL.createObjectURL(file);
    form.elements.src.value = "videos/" + clean;
    if (!form.elements.title.value) form.elements.title.value = file.name.replace(/\.[^.]+$/, "");
    alert('Remember to copy "' + file.name + '" into your site\'s videos folder' + (clean !== file.name ? ' and rename it to "' + clean + '"' : "") + " so it shows online.");
  });
  $("adminList").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var i = +b.closest(".admin-item").dataset.i, v = site.videos[i];
    if (b.dataset.act === "del") {
      if (!confirm('Remove "' + v.title + '"?')) return;
      site.videos.splice(i, 1);
    } else if (b.dataset.act === "up") {
      for (var j = i - 1; j >= 0; j--) if (site.videos[j].category === v.category) { site.videos.splice(i, 1); site.videos.splice(j, 0, v); break; }
    } else if (b.dataset.act === "edit") {
      editing = i;
      ["category", "title", "subtitle", "src", "thumb"].forEach(function (k) { form.elements[k].value = v[k] || ""; });
      form.querySelector("[type=submit]").textContent = "Save changes";
      form.elements.title.focus();
      return;
    }
    saveDraft(); renderWork(); renderAdmin();
  });
  $("exportBtn").addEventListener("click", function () {
    var header = "/* PRIYANSHU JHARIA — PORTFOLIO CONTENT. Edit text/videos here, or use the ✎ EDIT button on the site and re-download. */\n\n";
    var blob = new Blob([header + "window.SITE = " + JSON.stringify(site, null, 2) + ";\n"], { type: "text/javascript" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "content.js";
    document.body.appendChild(a); a.click(); a.remove();
  });
  $("resetBtn").addEventListener("click", function () {
    if (!confirm("Discard all changes made in this browser and go back to content.js?")) return;
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
    site = JSON.parse(JSON.stringify(DEFAULT));
    renderAll();
  });

  /* ---------- timeline toy ---------- */
  var DUR = 30, FPS = 25, playT = 0, playing = false, lastTs = 0;
  var tracks = [
    { id: "V3", clips: [{ s: 1, d: 4, n: "Hook" }, { s: 19, d: 4.5, n: "B-Roll" }] },
    { id: "V2", clips: [{ s: 4.5, d: 6, n: "Captions" }, { s: 23, d: 5.5, n: "CTA" }] },
    { id: "V1", clips: [{ s: 10, d: 7, n: "Main Cut" }] },
    { id: "A1", audio: true, clips: [{ s: 0, d: 13.5, n: "" }, { s: 14, d: 16, n: "" }] },
    { id: "A2", audio: true, clips: [{ s: 14.3, d: 6, n: "" }] },
    { id: "A3", audio: true, clips: [{ s: 2.5, d: 27, n: "" }] }
  ];
  var body = document.querySelector(".tl-body");
  function lblW() { return window.innerWidth <= 600 ? 44 : 70; }
  function laneW() { return body.clientWidth - lblW(); }
  function buildTimeline() {
    var r = "";
    for (var s = 0; s <= DUR; s += 5) r += '<span style="left:' + (s / DUR * 100) + '%">00:00:' + pad(s) + ":00</span>";
    for (var k = 0; k <= DUR; k++) r += '<i style="left:' + (k / DUR * 100) + '%;height:' + (k % 5 ? 4 : 8) + 'px"></i>';
    $("tlRuler").innerHTML = r;
    $("tlTracks").innerHTML = tracks.map(function (t, ti) {
      return '<div class="tl-track"><span class="lbl">' + t.id + "</span>" + t.clips.map(function (c, ci) {
        return '<div class="clip' + (t.audio ? " audio" : "") + '" data-t="' + ti + '" data-c="' + ci + '" style="left:' + (c.s / DUR * 100) + "%;width:" + (c.d / DUR * 100) + '%">' +
          (t.audio ? "<canvas></canvas>" : esc(c.n)) + "</div>";
      }).join("") + "</div>";
    }).join("");
    document.querySelectorAll(".clip.audio canvas").forEach(drawWave);
  }
  function drawWave(cv) {
    var w = cv.clientWidth || 200, h = cv.clientHeight || 24, dpr = window.devicePixelRatio || 1;
    cv.width = w * dpr; cv.height = h * dpr;
    var g = cv.getContext("2d"); g.scale(dpr, dpr); g.fillStyle = "rgba(236,235,230,.7)";
    for (var x = 0; x < w; x += 2) { var a = (Math.sin(x * .13) * .5 + .5) * (Math.random() * .7 + .3) * (h / 2 - 2); g.fillRect(x, h / 2 - a, 1, a * 2); }
  }
  function setPlay(t) {
    playT = Math.max(0, Math.min(DUR, t));
    $("playhead").style.left = (lblW() + playT / DUR * laneW()) + "px";
    var f = Math.floor(playT * FPS);
    $("tcNow").textContent = "00:00:" + pad(Math.floor(f / FPS)) + ":" + pad(f % FPS);
  }
  function loop(ts) {
    if (!playing) return;
    if (lastTs) setPlay(playT + (ts - lastTs) / 1000);
    lastTs = ts;
    if (playT >= DUR) { playing = false; $("tlPlay").textContent = "▶"; return; }
    requestAnimationFrame(loop);
  }
  $("tlPlay").addEventListener("click", function () {
    playing = !playing; this.textContent = playing ? "❚❚" : "▶";
    if (playing) { if (playT >= DUR) setPlay(0); lastTs = 0; requestAnimationFrame(loop); }
  });
  $("tlStart").addEventListener("click", function () { setPlay(0); });
  $("tlEnd").addEventListener("click", function () { setPlay(DUR); });

  var drag = null;
  body.addEventListener("pointerdown", function (e) {
    var rect = body.getBoundingClientRect();
    var clip = e.target.closest(".clip");
    if (clip) {
      var c = tracks[+clip.dataset.t].clips[+clip.dataset.c];
      drag = { clip: clip, c: c, x0: e.clientX, s0: c.s };
    } else if (e.target.closest(".tl-ruler") || e.target.closest(".tl-track")) {
      drag = { head: true }; setPlay((e.clientX - rect.left - lblW()) / laneW() * DUR);
    } else return;
    body.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  body.addEventListener("pointermove", function (e) {
    if (!drag) return;
    if (drag.head) { setPlay((e.clientX - body.getBoundingClientRect().left - lblW()) / laneW() * DUR); return; }
    var ns = drag.s0 + (e.clientX - drag.x0) / laneW() * DUR;
    drag.c.s = Math.max(0, Math.min(DUR - drag.c.d, ns));
    drag.clip.style.left = (drag.c.s / DUR * 100) + "%";
  });
  ["pointerup", "pointercancel"].forEach(function (ev) { body.addEventListener(ev, function () { drag = null; }); });
  window.addEventListener("resize", function () { setPlay(playT); });

  /* ---------- go ---------- */
  renderAll();
  buildTimeline();
  setPlay(0);
})();
