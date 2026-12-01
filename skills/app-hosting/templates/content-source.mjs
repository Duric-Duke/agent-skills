// CMS values over defaults, cached, never failing: the site keeps serving if the CMS is down.
// Usage:
//   import { contentSource } from "./content-source.mjs";
//   const content = contentSource({ defaults, fetchCms: () => adapter.fetchContent(), merge, cacheSeconds: 60 });
//   const data = await content.get();   // always resolves
// `merge(defaults, cmsData)` copies only non-empty CMS values over a clone of the defaults.

export function contentSource({ defaults, fetchCms = null, merge, cacheSeconds = 60, log = console.warn }) {
  let last = null;      // last good merged content
  let fetchedAt = 0;
  let pending = null;   // one fetch at a time

  async function refresh() {
    try {
      last = merge(structuredClone(defaults), await fetchCms());
      fetchedAt = Date.now();
    } catch (err) {
      log(`CMS unavailable, serving ${last ? "last good copy" : "defaults"}: ${err.message}`);
      fetchedAt = Date.now(); // wait a full cache period before trying again
    } finally {
      pending = null;
    }
  }

  return {
    async get() {
      if (!fetchCms) return defaults;
      if (Date.now() - fetchedAt >= cacheSeconds * 1000) {
        pending ??= refresh();
        await pending;
      }
      return last ?? defaults;
    },
  };
}

// A merge that keeps a default when the CMS value is empty, for flat objects.
export function mergeFlat(defaults, cms) {
  for (const [k, v] of Object.entries(cms || {})) {
    if (v !== null && v !== undefined && String(v).trim() !== "" && k in defaults) defaults[k] = v;
  }
  return defaults;
}
