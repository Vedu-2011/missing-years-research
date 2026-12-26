/*
 * Missing Years lens — pure helpers (no DOM, no network).
 * Loaded first by the content script, and by the unit tests (tests/lens.test.ts).
 * Reads only the page's web address. Nothing about the page or the visitor is sent anywhere.
 */
(function (root) {
  "use strict";

  var ERA_FIRST = 1933;
  var ERA_LAST = 1945;

  /** Which museum and which work a museum web address points at, or null. */
  function parseMuseumUrl(href) {
    var u;
    try {
      u = new URL(href);
    } catch {
      return null;
    }
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    var host = u.hostname.toLowerCase().replace(/^www\./, "");
    var path = u.pathname;
    var m;
    if (host === "artic.edu") {
      // /artworks/27992 or /artworks/27992/a-sunday-on-la-grande-jatte-1884
      m = path.match(/^\/artworks\/(\d+)(?:\/|$)/);
      return m ? { museum: "aic", key: m[1] } : null;
    }
    if (host === "clevelandart.org") {
      // /art/1958.31 or /art/1958.31/some-slug — the key is the accession number
      m = path.match(/^\/art\/([0-9A-Za-z][0-9A-Za-z.\-]*)(?:\/|$)/);
      return m ? { museum: "cma", key: decodeURIComponent(m[1]).toLowerCase() } : null;
    }
    if (host === "nga.gov") {
      // new site: /artworks/46688-title-slug · old site: /collection/art-object-page.46688.html
      m = path.match(/^\/artworks\/(\d+)(?:[-/]|$)/) || path.match(/^\/collection\/art-object-page\.(\d+)(?:\.html)?$/);
      return m ? { museum: "nga", key: m[1] } : null;
    }
    return null;
  }

  var RESULTS = {
    d: "Fully documented",
    g: "Has a gap",
    s: "Mentions seizure or forced sale",
    c: "Can't tell",
  };

  /**
   * Look up a parsed address in one museum's data file.
   * Returns { status: "checked", ... } | { status: "unchecked", id } | { status: "missing" }.
   */
  function lookup(data, parsed) {
    if (!data || !parsed || data.museum !== parsed.museum) return { status: "missing" };
    var row = Object.prototype.hasOwnProperty.call(data.works, parsed.key) ? data.works[parsed.key] : null;
    if (row) {
      return {
        status: "checked",
        id: row[0],
        result: RESULTS[row[1]],
        detail: row[2],
        gapYears: row[3],
        quote: row[4],
        title: row[5],
        quoteKind: row[6] === "s" ? "seizure" : "nearest",
      };
    }
    var uncheckedId = Object.prototype.hasOwnProperty.call(data.unchecked, parsed.key) ? data.unchecked[parsed.key] : null;
    if (uncheckedId !== null) return { status: "unchecked", id: uncheckedId };
    return { status: "missing" };
  }

  /** 1933..1945, each marked "gap" or "named". */
  function yearStrip(gapYears) {
    var gaps = {};
    (gapYears || []).forEach(function (y) {
      gaps[y] = true;
    });
    var out = [];
    for (var y = ERA_FIRST; y <= ERA_LAST; y++) out.push({ year: y, gap: !!gaps[y] });
    return out;
  }

  /** "1938–1941 and 1944" from a list of years. */
  function yearRanges(years) {
    var ys = (years || []).slice().sort(function (a, b) {
      return a - b;
    });
    var parts = [];
    for (var i = 0; i < ys.length; ) {
      var j = i;
      while (j + 1 < ys.length && ys[j + 1] === ys[j] + 1) j++;
      parts.push(i === j ? String(ys[i]) : ys[i] + "–" + ys[j]);
      i = j + 1;
    }
    if (parts.length < 2) return parts.join("");
    return parts.slice(0, -1).join(", ") + " and " + parts[parts.length - 1];
  }

  /** One plain sentence, the same wording the work page uses. */
  function sentenceFor(hit) {
    if (hit.result === "Has a gap") {
      return hit.detail === "w"
        ? "The museum names no owner for any year from 1933 to 1945."
        : "The museum names owners for some of these years but has no record of who owned it in " + yearRanges(hit.gapYears) + ".";
    }
    if (hit.result === "Fully documented") return "The museum's text names an owner for every year from 1933 to 1945.";
    if (hit.result === "Mentions seizure or forced sale") {
      return hit.detail === "c"
        ? "The AI marked this for a seizure or forced sale, but no sentence of the museum's text outside square brackets uses a seizure word. It is not counted as a seizure mention."
        : "The museum's own text mentions a seizure or forced sale.";
    }
    return "The museum's text is too vague about dates to say who owned it in each year.";
  }

  function workUrl(site, museum, id) {
    return site.replace(/\/$/, "") + "/work/" + museum + "/" + encodeURIComponent(id);
  }

  var api = {
    ERA_FIRST: ERA_FIRST,
    ERA_LAST: ERA_LAST,
    parseMuseumUrl: parseMuseumUrl,
    lookup: lookup,
    yearStrip: yearStrip,
    yearRanges: yearRanges,
    sentenceFor: sentenceFor,
    workUrl: workUrl,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.MissingYearsLens = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
