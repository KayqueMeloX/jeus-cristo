/**
 * Buyer-app VIP Blessing CTA and navy/gold theme.
 * The compiled members app hydrates a login shell, then client-renders the
 * signed-in tabs. React owns that tree, so the card lives in a body-level host
 * React cannot wipe.
 *
 * The card stays at the top of every signed-in tab (Home, 21-Day, Library,
 * Audio, Pray). It hides on the login shell and while a fullscreen ritual
 * overlay is open. While the card is visible, the app header sticks below it
 * so the two bars never occupy the same strip.
 *
 * Home detection must read textContent (or a case-folded innerText). The home
 * heading uses text-transform:uppercase, so innerText is "TODAY'S LIVING WORD".
 */
(function () {
  "use strict";
  var HOST_ID = "mfs-vip-blessing-host";
  var BUTTON_ID = "mfs-vip-blessing-cta";
  var STYLE_ID = "mfs-vip-blessing-cta-style";
  var FONT_ID = "mfs-app-theme-fonts";
  var HOME_MARKERS = ["today's living word", "draw today's archangel word"];
  var LOGIN_MARKERS = ["enter my sanctuary"];
  var TAB_MARKERS = ["21-day", "library", "audio", "pray"];
  var OTHER_VIEW_MARKERS = [
    "back to sanctuary home",
    "your library",
    "studio audio ready",
    "sanctuary prayer & altar",
    "21-day activation journey",
    "guided audio prayers",
  ];
  var hideTimer = 0;
  var syncing = false;
  var painting = false;

  var HEX = {
    "#0a0a0a": "#0b1426",
    "#050505": "#0b1426",
    "#050401": "#0b1426",
    "#0a0802": "#0b1426",
    "#0c0903": "#0b1426",
    "#0f0b00": "#0b1426",
    "#020408": "#0b1426",
    "#03060c": "#0b1426",
    "#060b17": "#0b1426",
    "#091222": "#101a2e",
    "#141414": "#101a2e",
    "#151000": "#101a2e",
    "#151006": "#101a2e",
    "#161208": "#101a2e",
    "#1b1508": "#152238",
    "#0f172a": "#101a2e",
    "#3a2a00": "#152238",
    "#c9a84c": "#d9902f",
    "#f0d080": "#f3c96b",
    "#e6c875": "#f3c96b",
    "#a8842f": "#d9902f",
    "#8c6d23": "#b87724",
    "#fff5cc": "#f3c96b",
    "#eab308": "#f3c96b",
    "#f59e0b": "#d9902f",
    "#f5e8c8": "#f4f1ea",
    "#e0d0b0": "#e8e4dc",
    "#d4c4a0": "#d5d0c6",
    "#d8c8a8": "#d5d0c6",
    "#e8d8b8": "#e8e4dc",
    "#f8fafc": "#ffffff",
    "#f1f5f9": "#f4f1ea",
    "#e2e8f0": "#e8e4dc",
    "#cbd5e1": "#c5c9d4",
    "#8a7a5a": "#9aa3b5",
    "#a09070": "#a8b0c0",
    "#a8997a": "#a8b0c0",
    "#6b5a2a": "#8b93a5",
    "#6a6a6a": "#8b93a5",
    "#64748b": "#8b93a5",
    "#94a3b8": "#9aa3b5",
    "#22c55e": "#d9902f",
    "#10b981": "#d9902f",
    "#4ade80": "#f3c96b",
    "#86efac": "#f3c96b",
    "#3b82f6": "#d9902f",
    "#60a5fa": "#f3c96b",
    "#93c5fd": "#f3c96b",
    "#a855f7": "#d9902f",
    "#f472b6": "#d9902f",
    "#f87171": "#d4a0a0",
    "#1a1200": "#0b1426",
  };

  function goVip(event) {
    if (event) event.preventDefault();
    var search = "";
    try { search = window.location.search || ""; } catch (e) {}
    var url = "/vip-blessing" + search;
    try {
      if (window.top && window.top !== window) {
        window.top.location.href = url;
        return;
      }
    } catch (e) {}
    window.location.href = url;
  }

  function normalize(value) {
    return String(value || "").replace(/\s+/g, " ").toLowerCase();
  }

  function pageText() {
    var body = document.body;
    if (!body) return "";
    return normalize((body.textContent || "") + " " + (body.innerText || ""));
  }

  function hasMarker(text, markers) {
    for (var i = 0; i < markers.length; i++) {
      if (text.indexOf(markers[i]) !== -1) return true;
    }
    return false;
  }

  function homeVisible() {
    return hasMarker(pageText(), HOME_MARKERS);
  }

  function loginVisible() {
    var text = pageText();
    return hasMarker(text, LOGIN_MARKERS) && !homeVisible() && !appTabsVisible();
  }

  function appTabsVisible() {
    var text = pageText();
    var hits = 0;
    for (var i = 0; i < TAB_MARKERS.length; i++) {
      if (text.indexOf(TAB_MARKERS[i]) !== -1) hits++;
    }
    return hits >= 3;
  }

  function otherViewVisible() {
    return hasMarker(pageText(), OTHER_VIEW_MARKERS);
  }

  function appVisible() {
    if (loginVisible()) return false;
    return homeVisible() || otherViewVisible() || appTabsVisible();
  }

  function overlayVisible() {
    if (!document.body) return false;
    var nodes = document.body.getElementsByTagName("*");
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].id === HOST_ID || (nodes[i].closest && nodes[i].closest("#" + HOST_ID))) continue;
      var style = nodes[i].getAttribute("style") || "";
      if (/position:\s*fixed/i.test(style) && /inset:\s*0/i.test(style)) return true;
    }
    return false;
  }

  function remapStyle(value) {
    var next = String(value || "");
    next = next.replace(/rgba\(201,\s*168,\s*76,/g, "rgba(243,201,107,");
    next = next.replace(/rgba\(240,\s*208,\s*128,/g, "rgba(243,201,107,");
    next = next.replace(/rgba\(10,\s*10,\s*10,/g, "rgba(11,20,38,");
    next = next.replace(/rgba\(20,\s*20,\s*20,/g, "rgba(16,26,46,");
    next = next.replace(/rgba\(15,\s*23,\s*42,/g, "rgba(16,26,46,");
    next = next.replace(/rgba\(34,\s*197,\s*94,/g, "rgba(243,201,107,");
    next = next.replace(/rgba\(74,\s*222,\s*128,/g, "rgba(243,201,107,");
    next = next.replace(/rgba\(59,\s*130,\s*246,/g, "rgba(243,201,107,");
    next = next.replace(/rgba\(236,\s*72,\s*153,/g, "rgba(243,201,107,");
    next = next.replace(/rgba\(147,\s*197,\s*253,/g, "rgba(243,201,107,");
    next = next.replace(/#([0-9a-fA-F]{3,8})\b/g, function (hex) {
      var mapped = HEX[hex.toLowerCase()];
      return mapped || hex;
    });
    next = next.replace(/Playfair Display/g, "Cormorant Garamond");
    next = next.replace(/font-family:\s*sans-serif\b/gi, "font-family: Inter, system-ui, sans-serif");
    next = next.replace(/font-family:\s*cursive/gi, "font-family: 'Cormorant Garamond', Georgia, serif");
    next = next.replace(/border-radius:\s*(14|16|18)px/gi, "border-radius: 20px");
    return next;
  }

  function paintNode(node) {
    if (!node || node.nodeType !== 1) return;
    if (node.id === HOST_ID || (node.closest && node.closest("#" + HOST_ID))) return;
    var style = node.getAttribute("style");
    if (!style) return;
    var mapped = remapStyle(style);
    if (mapped !== style) node.setAttribute("style", mapped);
  }

  function paintTree(root) {
    if (!root) return;
    painting = true;
    try {
      paintNode(root);
      if (!root.querySelectorAll) return;
      var nodes = root.querySelectorAll("[style]");
      for (var i = 0; i < nodes.length; i++) paintNode(nodes[i]);
    } finally {
      painting = false;
    }
  }

  function ensureFonts() {
    if (document.getElementById(FONT_ID)) return;
    var link = document.createElement("link");
    link.id = FONT_ID;
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap";
    (document.head || document.documentElement).appendChild(link);
  }

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "@keyframes mfsVipPulse {",
      "  0%, 100% { transform: scale(1); box-shadow: 0 0 0 1px rgba(243,201,107,0.55), 0 0 16px 2px rgba(243,201,107,0.45), 0 8px 22px rgba(217,144,47,0.4); }",
      "  50% { transform: scale(1.04); box-shadow: 0 0 0 3px rgba(255,236,180,0.95), 0 0 28px 10px rgba(243,201,107,0.85), 0 0 48px 16px rgba(217,144,47,0.45); }",
      "}",
      "@keyframes mfsVipRays {",
      "  0% { transform: rotate(0deg); opacity: 0.55; filter: brightness(1); }",
      "  50% { opacity: 1; filter: brightness(1.35); }",
      "  100% { transform: rotate(360deg); opacity: 0.55; filter: brightness(1); }",
      "}",
      "@keyframes mfsVipShimmer {",
      "  0% { transform: translateX(-140%) skewX(-18deg); opacity: 0; }",
      "  18% { opacity: 0.85; }",
      "  42% { transform: translateX(160%) skewX(-18deg); opacity: 0; }",
      "  100% { transform: translateX(160%) skewX(-18deg); opacity: 0; }",
      "}",
      "@keyframes mfsVipOpenShimmer {",
      "  0% { transform: translateX(-160%); }",
      "  45%, 100% { transform: translateX(180%); }",
      "}",
      "html, body { background: #0b1426 !important; color: #f4f1ea; }",
      "body { font-family: Inter, system-ui, sans-serif; }",
      "#" + HOST_ID + " {",
      "  display: none; position: sticky; top: 0; z-index: 1200;",
      "  padding: 10px 14px 8px;",
      "  overflow: visible;",
      "  background: linear-gradient(180deg, #0b1426 0%, rgba(11,20,38,0.94) 100%);",
      "}",
      "#" + HOST_ID + "[data-visible='1'] { display: block; }",
      "#" + BUTTON_ID + " {",
      "  position: relative; overflow: hidden;",
      "  display: flex; align-items: center; gap: 10px;",
      "  width: 100%; max-width: 560px; margin: 0 auto;",
      "  padding: 10px 12px; border: 1px solid rgba(255,236,180,0.9); border-radius: 20px; cursor: pointer;",
      "  background: linear-gradient(135deg, #f7d98a 0%, #f3c96b 38%, #e0b04a 68%, #d9902f 100%);",
      "  color: #0b1426; text-align: left;",
      "  transform-origin: center center;",
      "  animation: mfsVipPulse 1.6s ease-in-out infinite;",
      "}",
      "#" + BUTTON_ID + "::after {",
      "  content: ''; position: absolute; top: -20%; bottom: -20%; left: 0; width: 42%;",
      "  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), rgba(255,248,220,0.72), rgba(255,255,255,0.12), transparent);",
      "  pointer-events: none; z-index: 2;",
      "  animation: mfsVipShimmer 2.8s ease-in-out infinite;",
      "}",
      "#" + BUTTON_ID + " .mfs-vip-rays {",
      "  position: absolute; left: -22px; top: 50%; width: 104px; height: 104px; margin-top: -52px;",
      "  background: repeating-conic-gradient(from 0deg, rgba(255,255,255,0.55) 0 7deg, rgba(243,201,107,0.08) 7deg 12deg, transparent 12deg 18deg);",
      "  border-radius: 50%; pointer-events: none;",
      "  box-shadow: 0 0 18px rgba(255,236,180,0.55);",
      "  animation: mfsVipRays 12s linear infinite;",
      "}",
      "#" + BUTTON_ID + " .mfs-vip-gift {",
      "  position: relative; z-index: 1; flex: 0 0 42px; width: 42px; height: 42px;",
      "  display: flex; align-items: center; justify-content: center;",
      "  border-radius: 14px; background: rgba(11,20,38,0.12); font-size: 24px; line-height: 1;",
      "}",
      "#" + BUTTON_ID + " .mfs-vip-copy { position: relative; z-index: 1; flex: 1 1 auto; min-width: 0; }",
      "#" + BUTTON_ID + " .mfs-vip-kicker {",
      "  display: block; font-family: Inter, system-ui, sans-serif; font-size: 9px; font-weight: 700;",
      "  letter-spacing: 0.14em; text-transform: uppercase; color: #5a3b08;",
      "}",
      "#" + BUTTON_ID + " .mfs-vip-title {",
      "  display: block; margin-top: 1px; font-family: 'Cormorant Garamond', Georgia, serif;",
      "  font-size: 22px; font-weight: 700; line-height: 1.05; color: #0b1426;",
      "}",
      "#" + BUTTON_ID + " .mfs-vip-sub {",
      "  display: block; margin-top: 2px; font-family: Inter, system-ui, sans-serif;",
      "  font-size: 11px; font-weight: 600; color: #3d2a08; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;",
      "}",
      "#" + BUTTON_ID + " .mfs-vip-open {",
      "  position: relative; z-index: 3; flex: 0 0 auto; overflow: hidden;",
      "  padding: 7px 10px; border-radius: 999px; background: #0b1426; color: #f3c96b;",
      "  box-shadow: 0 0 10px rgba(243,201,107,0.35);",
      "  font-family: Inter, system-ui, sans-serif; font-size: 11px; font-weight: 700; letter-spacing: 0.04em;",
      "}",
      "#" + BUTTON_ID + " .mfs-vip-open::after {",
      "  content: ''; position: absolute; inset: 0; width: 55%;",
      "  background: linear-gradient(90deg, transparent, rgba(243,201,107,0.55), transparent);",
      "  pointer-events: none;",
      "  animation: mfsVipOpenShimmer 2.4s ease-in-out infinite;",
      "}",
      "@media (min-width: 720px) {",
      "  #" + BUTTON_ID + " { padding: 12px 16px; }",
      "  #" + BUTTON_ID + " .mfs-vip-title { font-size: 26px; }",
      "  #" + BUTTON_ID + " .mfs-vip-sub { font-size: 13px; }",
      "}",
      "@media (prefers-reduced-motion: reduce) {",
      "  #" + BUTTON_ID + ", #" + BUTTON_ID + "::after, #" + BUTTON_ID + " .mfs-vip-rays, #" + BUTTON_ID + " .mfs-vip-open::after { animation: none; }",
      "}",
      "body[data-mfs-vip-cta='1'] div[style*='position: sticky'][style*='z-index: 100'] {",
      "  top: var(--mfs-vip-cta-offset, 0px) !important;",
      "}",
      "div[style*='position: fixed'][style*='bottom: 0'] {",
      "  background: rgba(11,20,38,0.96) !important;",
      "  border-top: 1px solid rgba(243,201,107,0.28) !important;",
      "}",
    ].join("\n");
    (document.head || document.documentElement).appendChild(style);
  }

  function ensureHost() {
    var host = document.getElementById(HOST_ID);
    if (host && host.parentElement === document.body) return host;
    if (host) host.remove();
    host = document.createElement("div");
    host.id = HOST_ID;
    var btn = document.createElement("button");
    btn.id = BUTTON_ID;
    btn.type = "button";
    btn.setAttribute("aria-label", "VIP Blessing. Tap now to reveal your exclusive gift");
    btn.innerHTML = [
      '<span class="mfs-vip-rays" aria-hidden="true"></span>',
      '<span class="mfs-vip-gift" aria-hidden="true">🎁</span>',
      '<span class="mfs-vip-copy">',
      '<span class="mfs-vip-kicker">SACRED TREASURE UNLOCKED</span>',
      '<span class="mfs-vip-title">VIP Blessing</span>',
      '<span class="mfs-vip-sub">Tap now to reveal your exclusive gift</span>',
      "</span>",
      '<span class="mfs-vip-open">OPEN →</span>',
    ].join("");
    btn.addEventListener("click", goVip);
    host.appendChild(btn);
    document.body.insertBefore(host, document.body.firstChild);
    return host;
  }

  function setVisible(host, visible) {
    if (visible) host.setAttribute("data-visible", "1");
    else host.removeAttribute("data-visible");
    var offset = 0;
    if (visible) {
      offset = Math.ceil(host.getBoundingClientRect().height || host.offsetHeight || 0);
      document.body.setAttribute("data-mfs-vip-cta", "1");
    } else {
      document.body.removeAttribute("data-mfs-vip-cta");
    }
    document.documentElement.style.setProperty("--mfs-vip-cta-offset", offset + "px");
  }

  function hideNow(host) {
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = 0; }
    setVisible(host, false);
  }

  function sync() {
    if (syncing || typeof document === "undefined" || !document.body) return;
    syncing = true;
    try {
      ensureFonts();
      ensureStyles();
      paintTree(document.body);
      var host = ensureHost();
      if (appVisible() && !overlayVisible()) {
        if (hideTimer) { clearTimeout(hideTimer); hideTimer = 0; }
        setVisible(host, true);
      } else if (loginVisible() || overlayVisible()) {
        hideNow(host);
      } else if (host.getAttribute("data-visible") === "1" && !hideTimer) {
        hideTimer = setTimeout(function () {
          hideTimer = 0;
          if (!appVisible() || overlayVisible()) setVisible(ensureHost(), false);
        }, 450);
      } else if (!appVisible() && host.getAttribute("data-visible") !== "1") {
        setVisible(host, false);
      }
    } finally {
      syncing = false;
    }
  }

  function start() {
    if (window.__mfsVipCtaStarted) { sync(); return; }
    window.__mfsVipCtaStarted = true;
    sync();
    var observer = new MutationObserver(function () {
      if (painting) return;
      sync();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    window.addEventListener("popstate", sync);
    window.addEventListener("resize", sync);
    setInterval(sync, 300);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
