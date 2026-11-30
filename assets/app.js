/* Review page logic. Business data comes from /businesses/<slug>.json. */
(function () {
  "use strict";

  var UI = {
    en: {
      badge: "Leave a Google review",
      howWas: "How was your visit?",
      tapStars: "Tap a star to start",
      pickHint: "Tap a star and what you liked. Your review appears below.",
      ready: "Your review is ready",
      stars: ["", "Poor", "Below average", "Okay", "Good", "Excellent"],
      shoppedFor: "What did you shop for?",
      optional: "(optional)",
      liked: "What stood out?",
      likedLow: "Anything that went well?",
      better: "What could be better?",
      anyImprove: "Anything we could do better?",
      writing: "Writing your review…",
      yourReview: "Your review",
      editFree: "It's yours: edit anything before you post",
      draft: "Draft",
      post: "Copy & open Google",
      posted: "Copied ✓ Paste it on Google",
      hint: "Tap the button, then paste the text into the Google review box and pick your stars there.",
      hintNoLink: "Copied. The Google review link for this business hasn't been set up yet.",
      srcAi: "Written from your choices with AI. Please check it.",
      srcTpl: "Written from your choices. Please check it.",
      words: " words",
      ownerText: "Sorry it wasn't great. You can post on Google, and you can also tell the owner directly.",
      ownerBtn: "Message the owner",
      empty: "The review is empty.",
      copyFail: "Couldn't copy. Select the text and copy it manually.",
      notFound: "This review page isn't set up yet.",
      saveContact: "Save contact",
      icWhatsapp: "WhatsApp", icCall: "Call us", icGoogle: "Google page", icInstagram: "Instagram",
      icFacebook: "Facebook", icWebsite: "Website", icEmail: "Email", openMaps: "Open in Maps"
    },
    hinglish: {
      badge: "Google review dein",
      howWas: "Aapka visit kaisa raha?",
      tapStars: "Shuru karne ke liye star tap karein",
      pickHint: "Star aur pasand ki cheez tap karein. Review neeche ban jayega.",
      ready: "Aapka review taiyaar hai",
      stars: ["", "Kharab", "Theek nahi", "Theek-thaak", "Achha", "Bahut badhiya"],
      shoppedFor: "Aapne kya dekha / kharida?",
      optional: "(optional)",
      liked: "Kya achha laga?",
      likedLow: "Kuch achha bhi laga?",
      better: "Kya behtar ho sakta hai?",
      anyImprove: "Kuch sudhaar ka suggestion?",
      writing: "Review likh rahe hain…",
      yourReview: "Aapka review",
      editFree: "Yeh aapka hai: post se pehle kuch bhi badal sakte hain",
      draft: "Draft",
      post: "Copy karein & Google kholein",
      posted: "Copy ho gaya ✓ Google pe paste karein",
      hint: "Button dabayein, phir Google review box mein paste karein aur wahan stars chunein.",
      hintNoLink: "Copy ho gaya. Is business ka Google review link abhi set nahi hai.",
      srcAi: "Aapke choices se AI ne likha hai. Ek baar padh lein.",
      srcTpl: "Aapke choices se likha hai. Ek baar padh lein.",
      words: " shabd",
      ownerText: "Maaf kijiye. Aap Google pe review de sakte hain, aur owner ko seedha bhi bata sakte hain.",
      ownerBtn: "Owner ko message karein",
      empty: "Review khaali hai.",
      copyFail: "Copy nahi hua. Text select karke copy karein.",
      notFound: "Yeh review page abhi set nahi hua hai.",
      saveContact: "Contact save karein",
      icWhatsapp: "WhatsApp", icCall: "Call karein", icGoogle: "Google page", icInstagram: "Instagram",
      icFacebook: "Facebook", icWebsite: "Website", icEmail: "Email", openMaps: "Maps mein kholein"
    }
  };
  UI.hi = UI.hinglish; // UI chrome stays in Hinglish when the review is in Devanagari.

  var ICONS = {
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 12.06C22 6.51 17.52 2 12 2S2 6.51 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.58v1.87h2.78l-.45 2.91h-2.33V22c4.78-.76 8.44-4.92 8.44-9.94z"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z"/><path d="M12 2a10 10 0 0 0-8.5 15.3L2 22l4.85-1.47A10 10 0 1 0 12 2zm0 18.15a8.1 8.1 0 0 1-4.15-1.14l-.3-.18-3.08.93.94-2.98-.2-.3A8.15 8.15 0 1 1 12 20.15z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    website: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    maps: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg>',
    google: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z"/></svg>',
    contact: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>'
  };
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 5.9 6.5.95-4.7 4.58 1.1 6.47L12 17.45 6.2 20.5l1.1-6.47L2.6 9.45l6.5-.95z"/></svg>';

  var $ = function (id) { return document.getElementById(id); };
  var biz, reviewUrl = "";
  var S = { rating: 0, cat: null, good: [], bad: [], lang: "en", variant: 0, ai: null, dirty: false, showBad: false };
  var typingRaf = null;

  // ---------- boot ----------
  // Business comes from ?b=<slug>, else #<slug>, else config.js.
  var slug = (new URLSearchParams(location.search).get("b") || location.hash.slice(1) || window.DEFAULT_BUSINESS || "").toLowerCase();
  if (!/^[a-z0-9-]{1,60}$/.test(slug)) return fatal(UI.en.notFound);

  fetch("businesses/" + slug + ".json")
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(start)
    .catch(function () { fatal(UI.en.notFound); });

  // Ask the server once whether AI drafting is switched on (it shows the हिंदी option).
  fetch("api/draft").then(function (r) { return r.json(); })
    .then(function (d) { S.ai = !!d.ai; if (S.ai && $("langHi")) $("langHi").classList.remove("hidden"); })
    .catch(function () { S.ai = false; });

  function fatal(msg) {
    var p = $("page"); p.innerHTML = ""; var d = document.createElement("div");
    d.className = "fatal"; d.textContent = msg; p.appendChild(d);
  }

  function start(data) {
    biz = data;
    document.documentElement.setAttribute("data-theme", biz.theme || "ivory");
    applyColors(biz.colors);
    document.title = biz.name + " · Leave a Review";

    var page = $("page");
    page.innerHTML = "";
    page.appendChild($("tpl").content.cloneNode(true));
    if (S.ai) $("langHi").classList.remove("hidden");

    if (biz.logo) { $("logo").src = biz.logo; $("logo").alt = biz.name; } else $("logo").remove();
    $("bizName").textContent = biz.name;
    if (biz.logo && biz.showName === false) $("bizName").classList.add("sr"); // logo already shows the name; keep it for screen readers
    $("bizTag").textContent = biz.tagline || "";

    reviewUrl = biz.reviewUrl || (biz.googlePlaceId ? "https://search.google.com/local/writereview?placeid=" + encodeURIComponent(biz.googlePlaceId) : "");
    $("post").href = reviewUrl || "#";
    if (!reviewUrl) {
      $("setup").classList.remove("hidden");
      $("setup").innerHTML = "<b>Setup needed:</b> add <code>googlePlaceId</code> or <code>reviewUrl</code> to <code>businesses/" + slug + ".json</code>. Until then, posting only copies the text.";
    }

    buildStars();
    buildCats();
    buildAspects();   // show what they shopped for / what stood out straight away, before any star is tapped
    updateWrite();
    buildFooter();
    bind();
    translate();
  }

  function applyColors(c) {
    if (!c) return;
    var map = { accent: "--accent", accent2: "--accent-2", bg: "--bg", bg2: "--bg-2", ink: "--ink" };
    Object.keys(map).forEach(function (k) { if (c[k]) document.documentElement.style.setProperty(map[k], c[k]); });
  }

  function t(key) { return (UI[S.lang] || UI.en)[key]; }

  function translate() {
    document.querySelectorAll("[data-t]").forEach(function (el) { el.textContent = t(el.getAttribute("data-t")); });
    $("starWord").textContent = t("stars")[S.rating] || "";
    $("goodLabel").firstElementChild.textContent = S.rating && S.rating <= 2 ? t("likedLow") : t("liked");
    document.documentElement.lang = S.lang === "en" ? "en" : "hi";
  }

  // ---------- stars ----------
  function buildStars() {
    var wrap = $("stars");
    for (var i = 1; i <= 5; i++) {
      var b = document.createElement("button");
      b.className = "star"; b.type = "button";
      b.setAttribute("role", "radio"); b.setAttribute("aria-checked", "false");
      b.setAttribute("aria-label", i + (i === 1 ? " star" : " stars"));
      b.dataset.v = i; b.innerHTML = STAR;
      wrap.appendChild(b);
    }
    wrap.addEventListener("click", function (e) {
      var b = e.target.closest(".star"); if (!b) return;
      setRating(+b.dataset.v);
    });
    wrap.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowUp") { setRating(Math.min(5, S.rating + 1)); e.preventDefault(); }
      if (e.key === "ArrowLeft" || e.key === "ArrowDown") { setRating(Math.max(1, S.rating - 1)); e.preventDefault(); }
    });
  }

  function setRating(v) {
    var first = !S.rating;
    S.rating = v;
    $("ratePanel").classList.add("rated");
    var wrap = $("stars");
    wrap.classList.remove("pop"); void wrap.offsetWidth; wrap.classList.add("pop");
    wrap.querySelectorAll(".star").forEach(function (s) {
      var on = +s.dataset.v <= v;
      s.classList.toggle("on", on);
      s.setAttribute("aria-checked", +s.dataset.v === v ? "true" : "false");
      s.tabIndex = +s.dataset.v === v ? 0 : -1;
    });
    if (v <= 3) S.showBad = true;
    buildAspects();
    translate();
    updateWrite();
    if (!$("draftPanel").classList.contains("hidden")) { $("owner").classList.toggle("hidden", !(S.rating <= 3 && biz.contact && biz.contact.whatsapp)); }
  }

  // ---------- chips ----------
  function chip(label, pressed, onToggle) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.textContent = label;
    b.setAttribute("aria-pressed", pressed ? "true" : "false");
    b.addEventListener("click", function () {
      var now = b.getAttribute("aria-pressed") !== "true";
      b.setAttribute("aria-pressed", now ? "true" : "false");
      onToggle(now);
    });
    return b;
  }

  function buildCats() {
    var cats = biz.categories || [];
    if (!cats.length) { $("catBlock").remove(); return; }
    var wrap = $("cats");
    cats.forEach(function (c) {
      var b = chip(c.label, false, function (on) {
        wrap.querySelectorAll(".chip").forEach(function (x) { if (x !== b) x.setAttribute("aria-pressed", "false"); });
        S.cat = on ? c : null;
        buildAspects();
        updateWrite();
      });
      wrap.appendChild(b);
    });
  }

  function uniq(xs) { return xs.filter(function (x, i) { return xs.indexOf(x) === i; }); }

  function buildAspects() {
    var g = biz.general || {};
    var goodList = uniq((S.cat ? S.cat.good || [] : []).concat(g.good || []));
    var badList = uniq((S.cat ? S.cat.bad || [] : []).concat(g.bad || []));
    S.good = S.good.filter(function (x) { return goodList.indexOf(x) >= 0; });
    S.bad = S.bad.filter(function (x) { return badList.indexOf(x) >= 0; });
    fillChips($("good"), goodList, S.good);
    fillChips($("bad"), badList, S.bad);
    $("badWrap").classList.toggle("hidden", !S.showBad || !badList.length);
    $("showBad").classList.toggle("hidden", S.showBad || !badList.length);
  }

  function fillChips(wrap, list, selected) {
    wrap.innerHTML = "";
    list.forEach(function (label) {
      wrap.appendChild(chip(label, selected.indexOf(label) >= 0, function (on) {
        var i = selected.indexOf(label);
        if (on && i < 0) selected.push(label);
        if (!on && i >= 0) selected.splice(i, 1);
        updateWrite();
      }));
    });
  }

  // No "Write" button: the draft writes itself once there's a star and at least one pick,
  // and rewrites when they change something, unless they've edited the text themselves.
  var draftTimer = null;
  function updateWrite() {
    var ok = S.rating && (S.good.length || S.bad.length);
    var panel = $("draftPanel");
    $("pickHint").hidden = !!ok && !panel.classList.contains("hidden");
    clearTimeout(draftTimer);
    if (!ok) {
      if (!panel.classList.contains("hidden") && !S.dirty) { ++genToken; stopTyping(); panel.classList.add("hidden"); showReady(false); $("pickHint").hidden = false; }
      return;
    }
    if (S.dirty) return;
    draftTimer = setTimeout(function () {
      var first = panel.classList.contains("hidden");
      if (first) S.variant = 0; // same starting wording as before; "another wording" still cycles
      generate(false);
      $("pickHint").hidden = true;
      if (first) { panel.classList.add("reveal"); showReady(true); }
    }, S.ai === false ? 200 : 700);
  }

  // Floating "Your review is ready" button until the draft is on screen.
  var readyObs = null;
  function showReady(on) {
    var pill = $("readyPill"), panel = $("draftPanel");
    if (!on) { pill.classList.remove("show"); return; }
    if (!readyObs && "IntersectionObserver" in window) {
      readyObs = new IntersectionObserver(function (es) {
        es.forEach(function (e) { pill.classList.toggle("show", !e.isIntersecting && !panel.classList.contains("hidden") && e.boundingClientRect.top > 0); });
      }, { threshold: 0.25 });
      readyObs.observe(panel);
    }
    var r = panel.getBoundingClientRect();
    pill.classList.toggle("show", r.top > innerHeight * 0.8);
  }

  // ---------- footer ----------
  function buildFooter() {
    var c = biz.contact || {};
    var icons = $("icons");
    var digits = function (x) { return String(x || "").replace(/\D/g, ""); };
    var googlePage = c.mapsUrl || (biz.googlePlaceId ? "https://www.google.com/maps/place/?q=place_id:" + encodeURIComponent(biz.googlePlaceId) : "");

    // Round icon with its label underneath; labels follow the language toggle.
    function add(key, href, labelKey) {
      var a = document.createElement(href ? "a" : "button");
      a.className = "ib"; a.dataset.k = key;
      if (!href) a.type = "button";
      a.innerHTML = "<i>" + ICONS[key] + "</i>";
      var span = document.createElement("span"); span.setAttribute("data-t", labelKey); span.textContent = t(labelKey);
      a.appendChild(span);
      if (href) { a.href = href; if (!/^tel:|^mailto:/.test(href)) { a.target = "_blank"; a.rel = "noopener"; } }
      icons.appendChild(a); return a;
    }
    if (c.phone || c.whatsapp) add("contact", null, "saveContact").addEventListener("click", saveContact);
    if (c.whatsapp) add("whatsapp", "https://wa.me/" + digits(c.whatsapp), "icWhatsapp");
    if (c.phone) add("phone", "tel:+" + digits(c.phone), "icCall");
    if (googlePage) add("google", googlePage, "icGoogle");
    if (c.instagram) add("instagram", c.instagram, "icInstagram");
    if (c.facebook) add("facebook", c.facebook, "icFacebook");
    if (c.website) add("website", c.website, "icWebsite");
    if (c.email) add("email", "mailto:" + c.email, "icEmail");
    // One row for up to 5 buttons; beyond that, two even rows (6 -> 3+3, 8 -> 4+4).
    var n = icons.children.length;
    icons.style.setProperty("--n", n <= 5 ? n : Math.ceil(n / 2));
    $("addr").textContent = c.address || "";

    // Embedded map (keyless Google Maps embed) with an "Open in Maps" link.
    if (biz.map && biz.map.query) {
      var m = $("map"); m.classList.remove("hidden");
      var f = document.createElement("iframe");
      f.loading = "lazy"; f.referrerPolicy = "no-referrer-when-downgrade"; f.title = biz.name + " map";
      f.src = "https://maps.google.com/maps?q=" + encodeURIComponent(biz.map.query) + "&z=" + (biz.map.zoom || 15) + "&output=embed";
      m.appendChild(f);
      if (googlePage) {
        var o = document.createElement("a"); o.href = googlePage; o.target = "_blank"; o.rel = "noopener";
        var ot = document.createElement("span"); ot.setAttribute("data-t", "openMaps"); ot.textContent = t("openMaps");
        o.appendChild(ot); o.insertAdjacentHTML("beforeend", '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14 21 3"/></svg>');
        m.appendChild(o);
      }
    }

    // Story sections from the config: [{ eyebrow, title, paragraphs: [] }]
    (biz.sections || []).forEach(function (sec) {
      var el = document.createElement("section"); el.className = "panel story";
      if (sec.eyebrow) { var e = document.createElement("div"); e.className = "eyebrow"; e.textContent = sec.eyebrow; el.appendChild(e); }
      if (sec.title) { var h = document.createElement("h3"); h.textContent = sec.title; el.appendChild(h); }
      (sec.paragraphs || []).forEach(function (txt) { var pp = document.createElement("p"); pp.textContent = txt; el.appendChild(pp); });
      $("stories").appendChild(el);
    });

    if (biz.poweredBy && biz.poweredBy.label) {
      var p = $("powered"); p.classList.remove("hidden"); p.textContent = "Powered by ";
      var l = document.createElement(biz.poweredBy.url ? "a" : "span"); l.textContent = biz.poweredBy.label;
      if (biz.poweredBy.url) { l.href = biz.poweredBy.url; l.target = "_blank"; l.rel = "noopener"; }
      p.appendChild(l);
    }
  }

  function vEsc(s) { return String(s || "").replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n"); }

  function saveContact() {
    var c = biz.contact || {};
    var lines = ["BEGIN:VCARD", "VERSION:3.0", "N:;" + vEsc(biz.name) + ";;;", "FN:" + vEsc(biz.name), "ORG:" + vEsc(biz.name)];
    if (c.phone) lines.push("TEL;TYPE=WORK,VOICE:" + c.phone);
    if (c.whatsapp && ("+" + String(c.whatsapp).replace(/\D/g, "")) !== c.phone) lines.push("TEL;TYPE=CELL:+" + String(c.whatsapp).replace(/\D/g, ""));
    if (c.email) lines.push("EMAIL:" + c.email);
    if (c.website || c.instagram) lines.push("URL:" + (c.website || c.instagram));
    if (c.address) lines.push("ADR;TYPE=WORK:;;" + vEsc(c.address) + ";;;;");
    lines.push("END:VCARD");
    var url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/vcard" }));
    var a = document.createElement("a"); a.href = url; a.download = biz.name.replace(/[^\w\- ]+/g, "") + ".vcf";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  // ---------- events ----------
  function bind() {
    $("showBad").addEventListener("click", function () { S.showBad = true; buildAspects(); });
    $("lang").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || b.dataset.l === S.lang) return;
      $("lang").querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      S.lang = b.dataset.l;
      translate();
      if (!$("draftPanel").classList.contains("hidden") && !S.dirty) generate();
    });
    $("readyPill").addEventListener("click", function () {
      this.classList.remove("show");
      $("draftPanel").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $("again").addEventListener("click", function () { S.variant++; generate(); });
    $("draft").addEventListener("input", function () { S.dirty = true; countWords(); resetPost(); });
    $("post").addEventListener("click", post);
  }

  // ---------- drafting ----------
  var genToken = 0;
  function payload() {
    return {
      slug: slug, rating: S.rating, category: S.cat ? S.cat.id : "",
      good: S.good.slice(), bad: S.bad.slice(), note: "", // no free-text box: customers write their own words on Google itself
      lang: S.lang, variant: S.variant
    };
  }

  function localDraft(p) {
    return window.ReviewComposer.compose({
      name: biz.name, rating: p.rating, category: S.cat ? S.cat.label : "",
      good: p.good, bad: p.bad, note: p.note, lang: p.lang === "hi" ? "hinglish" : p.lang, variant: p.variant
    });
  }

  function generate(scroll) {
    var my = ++genToken, p = payload();
    var panel = $("draftPanel"), box = $("draft"), againBtn = $("again");
    panel.classList.remove("hidden");
    if (scroll) { panel.classList.add("reveal"); setTimeout(function () { panel.scrollIntoView({ behavior: "smooth", block: "start" }); }, 60); }
    $("owner").classList.toggle("hidden", !(S.rating <= 3 && biz.contact && biz.contact.whatsapp));
    stopTyping(); box.value = ""; box.placeholder = t("writing"); box.readOnly = true;
    againBtn.classList.remove("spin"); void againBtn.offsetWidth; againBtn.classList.add("spin");
    resetPost();

    var useAi = S.ai !== false;
    var req = useAi
      ? fetch("api/draft", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(p) })
          .then(function (r) {
            if (r.status === 503) S.ai = false;
            if (!r.ok) throw new Error(r.status);
            return r.json();
          })
          .then(function (d) { if (!d.review) throw new Error("empty"); return { text: d.review, src: "ai" }; })
      : Promise.reject(new Error("off"));

    req.catch(function () { return { text: localDraft(p), src: "tpl" }; })
      .then(function (res) {
        if (my !== genToken) return;
        S.dirty = false;
        $("draftSrc").textContent = res.src === "ai" ? t("srcAi") : t("srcTpl");
        typeInto(box, res.text);
      });
  }

  function stopTyping() { if (typingRaf) { cancelAnimationFrame(typingRaf); typingRaf = null; } }

  function typeInto(box, text) {
    stopTyping();
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { box.value = text; box.readOnly = false; countWords(); return; }
    var dur = Math.min(2400, Math.max(700, text.length * 14)), t0 = null;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur);
      box.value = text.slice(0, Math.floor(k * text.length));
      if (k < 1) typingRaf = requestAnimationFrame(step);
      else { box.value = text; box.readOnly = false; typingRaf = null; countWords(); }
    }
    typingRaf = requestAnimationFrame(step);
  }

  function countWords() {
    var n = ($("draft").value.trim().match(/\S+/g) || []).length;
    $("draftCount").textContent = n ? n + t("words") : "";
    var c = biz.contact || {};
    if (c.whatsapp) {
      var msg = "Feedback for " + biz.name + " (" + S.rating + "/5):\n" + $("draft").value.trim();
      $("ownerBtn").href = "https://wa.me/" + String(c.whatsapp).replace(/\D/g, "") + "?text=" + encodeURIComponent(msg);
    }
  }

  // ---------- posting ----------
  function resetPost() {
    $("postT").textContent = t("post"); $("post").classList.remove("ok"); $("hint").textContent = t("hint");
  }

  // The Post control is a real <a target="_blank"> link to Google, so no browser
  // treats it as a pop-up. The click copies the text and lets the link open.
  function post(e) {
    stopTyping();
    var box = $("draft");
    box.readOnly = false;
    var text = box.value.trim();
    if (!text) { e.preventDefault(); return toast(t("empty")); }
    if (!reviewUrl) e.preventDefault();
    copy(text).then(function () {
      $("postT").textContent = t("posted"); $("post").classList.add("ok");
      $("hint").textContent = reviewUrl ? t("hint") : t("hintNoLink");
      toast(t("posted"));
    }, function () {
      toast(t("copyFail")); box.focus(); box.select();
    });
  }

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }

  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
      ta.remove(); ok ? resolve() : reject(new Error("copy failed"));
    });
  }

  var toastTimer;
  function toast(msg) {
    var el = $("toast"); el.textContent = msg; el.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2600);
  }
})();
