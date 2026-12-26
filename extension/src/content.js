/*
 * Missing Years lens — content script. Reads only location.href, asks the extension's own service worker for the
 * label, and draws a small panel in a shadow root. It never reads the page's content and sends nothing off the computer.
 */
(function () {
  "use strict";
  var L = globalThis.MissingYearsLens;
  var HOST_ID = "missing-years-lens";
  var lastHref = "";

  var BADGE = {
    "Fully documented": { bg: "#e3ebe2", fg: "#2f4a35", mark: "●" },
    "Has a gap": { bg: "#f5e3bd", fg: "#6b4a10", mark: "◐" },
    "Mentions seizure or forced sale": { bg: "#f1dcd8", fg: "#6b2420", mark: "◆" },
    "Can't tell": { bg: "#e2e5ea", fg: "#3d4552", mark: "?" },
  };
  var DETAIL = {
    w: "No owner recorded for all of 1933–45",
    b: "Gap between named owners",
    c: "Mentions seizure — check wording",
  };

  var CSS = [
    ":host{all:initial}",
    "[hidden]{display:none!important}",
    ".card{position:fixed;right:16px;bottom:16px;z-index:2147483647;width:min(360px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;",
    "box-sizing:border-box;background:#fbf9f4;color:#1f1c18;border-radius:14px;padding:16px 18px;",
    "box-shadow:0 1px 2px rgb(31 28 24/.08),0 12px 32px -10px rgb(31 28 24/.35);font:14px/1.45 system-ui,-apple-system,'Segoe UI',sans-serif}",
    ".top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 10px}",
    ".brand{font:600 12px/1 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#6b2f2a}",
    "button{all:unset;cursor:pointer;border-radius:8px;padding:4px 8px;font-size:13px;color:#57504a;background:#ece5d6}",
    "button:focus-visible,a:focus-visible{outline:2px solid #6b2f2a;outline-offset:2px}",
    ".title{font:600 16px/1.3 Georgia,'Times New Roman',serif;margin:0 0 8px}",
    ".badge{display:inline-flex;gap:6px;align-items:center;border-radius:999px;padding:4px 10px;font-weight:600;font-size:13px}",
    ".say{margin:8px 0 0}",
    ".strip{display:grid;grid-template-columns:repeat(13,1fr);gap:3px;margin:12px 0 2px}",
    ".cell{height:26px;border-radius:4px;background:#3f5f7a}",
    ".gap{background:repeating-linear-gradient(-45deg,#f3e2bf 0 5px,#e9cf98 5px 8px)}",
    ".years{display:flex;justify-content:space-between;font-size:11px;color:#57504a;font-variant-numeric:tabular-nums}",
    ".key{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px;color:#57504a;margin-top:6px}",
    ".sw{display:inline-block;width:14px;height:9px;border-radius:2px;margin-right:5px;vertical-align:middle}",
    "blockquote{margin:12px 0 0;padding:10px 12px;border-radius:10px;background:#ece5d6;font:italic 14px/1.45 Georgia,serif}",
    ".qlabel{font-size:12px;color:#57504a;margin:10px 0 0}",
    ".note{margin:12px 0 0;padding:10px 12px;border-radius:10px;background:#f3e2bf;font-size:13px}",
    ".link{display:inline-block;margin-top:12px;color:#6b2f2a;font-weight:600}",
    ".src{margin:10px 0 0;font-size:11px;color:#57504a}",
    ".mini{position:fixed;right:16px;bottom:16px;z-index:2147483647;background:#fbf9f4;color:#6b2f2a;font:600 13px/1 system-ui,sans-serif;",
    "padding:10px 14px;border-radius:999px;box-shadow:0 8px 24px -10px rgb(31 28 24/.4)}",
  ].join("");

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = text;
    return n;
  }

  function removePanel() {
    var old = document.getElementById(HOST_ID);
    if (old) old.remove();
  }

  function strip(gapYears) {
    var wrap = el("div");
    var cells = L.yearStrip(gapYears);
    var gaps = cells.filter(function (c) { return c.gap; }).map(function (c) { return c.year; });
    var grid = el("div", "strip");
    grid.setAttribute("role", "img");
    grid.setAttribute("aria-label", "Years 1933 to 1945. No owner on record: " + (gaps.length ? gaps.join(", ") : "none") + ".");
    cells.forEach(function (c) {
      var cell = el("div", c.gap ? "cell gap" : "cell");
      cell.title = c.year + ": " + (c.gap ? "no owner on record" : "an owner is named");
      grid.appendChild(cell);
    });
    wrap.appendChild(grid);
    var years = el("div", "years");
    years.setAttribute("aria-hidden", "true");
    years.appendChild(el("span", null, String(L.ERA_FIRST)));
    years.appendChild(el("span", null, String(L.ERA_LAST)));
    wrap.appendChild(years);
    var key = el("div", "key");
    var a = el("span");
    a.appendChild(el("span", "sw")).style.background = "#3f5f7a";
    a.appendChild(document.createTextNode("Owner named"));
    var b = el("span");
    b.appendChild(el("span", "sw gap"));
    b.appendChild(document.createTextNode("No owner on record"));
    key.appendChild(a);
    key.appendChild(b);
    wrap.appendChild(key);
    return wrap;
  }

  function draw(res) {
    removePanel();
    if (!res || !res.ok || !res.parsed) return;
    var hit = res.hit;
    var host = el("div");
    host.id = HOST_ID;
    var root = host.attachShadow({ mode: "open" });
    var style = el("style");
    style.textContent = CSS;
    root.appendChild(style);

    var card = el("section", "card");
    card.setAttribute("aria-label", "Missing Years: ownership 1933 to 1945");
    var top = el("div", "top");
    top.appendChild(el("span", "brand", "Missing Years"));
    var hide = el("button", null, "Hide");
    hide.type = "button";
    top.appendChild(hide);
    card.appendChild(top);

    if (hit.status === "checked") {
      card.appendChild(el("p", "title", hit.title));
      var s = BADGE[hit.result];
      var badge = el("span", "badge");
      badge.style.background = s.bg;
      badge.style.color = s.fg;
      badge.appendChild(el("span", null, s.mark)).setAttribute("aria-hidden", "true");
      badge.appendChild(document.createTextNode(DETAIL[hit.detail] || hit.result));
      card.appendChild(badge);
      card.appendChild(el("p", "say", L.sentenceFor(hit)));
      if (hit.result === "Has a gap" || hit.result === "Fully documented") card.appendChild(strip(hit.gapYears));
      if (hit.quote) {
        card.appendChild(el("p", "qlabel", hit.quoteKind === "seizure" ? "The museum's sentence:" : "The museum's line nearest to 1933–45:"));
        card.appendChild(el("blockquote", null, "“" + hit.quote + "”"));
      }
    } else if (hit.status === "unchecked") {
      card.appendChild(el("p", "title", "Not checked by AI yet"));
      card.appendChild(el("p", "say", "This work is in my data, but AI has not read its ownership text yet, so I show no label."));
    } else {
      card.appendChild(el("p", "title", "Not in my data"));
      card.appendChild(
        el("p", "say", "I only read European works made before 1946 that have a published ownership history. This one is not among them."),
      );
    }

    card.appendChild(
      el("p", "note", "A gap is not proof of wrongdoing. It only means no record of who owned the work in those years has been published."),
    );
    if (hit.status !== "missing") {
      var link = el("a", "link", "Open the full record on Missing Years →");
      link.href = L.workUrl(res.site, res.parsed.museum, hit.id);
      link.target = "_blank";
      link.rel = "noopener";
      card.appendChild(link);
    }
    card.appendChild(el("p", "src", "From the museum's open data, pulled " + res.dataPulled + " · labels read " + res.labelsRead + "."));

    var mini = el("button", "mini", "Missing Years");
    mini.type = "button";
    mini.hidden = true;
    hide.addEventListener("click", function () {
      card.hidden = true;
      mini.hidden = false;
      mini.focus();
    });
    mini.addEventListener("click", function () {
      card.hidden = false;
      mini.hidden = true;
      hide.focus();
    });
    root.appendChild(card);
    root.appendChild(mini);
    host.setAttribute("data-lens-status", hit.status);
    if (hit.result) host.setAttribute("data-lens-result", hit.result);
    document.documentElement.appendChild(host);
  }

  function check() {
    if (location.href === lastHref) return;
    lastHref = location.href;
    if (!L.parseMuseumUrl(location.href)) {
      removePanel();
      return;
    }
    try {
      chrome.runtime.sendMessage({ type: "lens-lookup", href: location.href }, draw);
    } catch {
      removePanel(); // extension was reloaded; the old script is orphaned
    }
  }

  check();
  // Museum sites can change pages without a full reload; follow the address.
  setInterval(check, 1000);
})();
