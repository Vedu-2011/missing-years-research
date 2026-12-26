/*
 * Missing Years lens — service worker. Holds the three museum data files that ship inside the extension and answers
 * "which label does this work have?" for the content script. It makes no network requests.
 */
importScripts("lens-core.js");

var cache = {};
var MUSEUMS = { aic: true, cma: true, nga: true };

function loadMuseum(museum) {
  if (!MUSEUMS[museum]) return Promise.resolve(null);
  if (!cache[museum]) {
    cache[museum] = fetch(chrome.runtime.getURL("data/" + museum + ".json")).then(function (r) {
      if (!r.ok) throw new Error("data file missing");
      return r.json();
    });
    cache[museum].catch(function () {
      delete cache[museum];
    });
  }
  return cache[museum];
}

chrome.runtime.onMessage.addListener(function (msg, _sender, reply) {
  if (!msg || msg.type !== "lens-lookup") return false;
  var parsed = MissingYearsLens.parseMuseumUrl(msg.href);
  if (!parsed) {
    reply({ ok: true, parsed: null });
    return false;
  }
  loadMuseum(parsed.museum)
    .then(function (data) {
      reply({
        ok: true,
        parsed: parsed,
        hit: MissingYearsLens.lookup(data, parsed),
        site: data.site,
        dataPulled: data.data_pulled,
        labelsRead: data.labels_read,
      });
    })
    .catch(function () {
      reply({ ok: false });
    });
  return true; // reply comes later
});
