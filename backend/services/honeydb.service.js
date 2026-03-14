const axios = require("axios");

const HONEYDB_HEADERS = {
  "X-HoneyDb-ApiId":  process.env.HONEYDB_API_ID,
  "X-HoneyDb-ApiKey": process.env.HONEYDB_API_KEY
};

const BASE_URL = "https://honeydb.io/api";

/**
 * Fetches bad hosts from the HoneyDB bad-hosts endpoint.
 * Returns IPs seen interacting with honeypots in the last 24 hours.
 * Docs: GET https://honeydb.io/api/bad-hosts
 *
 * Response is an array of objects:
 * [{ "remote_host": "1.2.3.4", "count": 5, "service_list": [...] }, ...]
 */
exports.fetchBadHosts = async () => {
  const res = await axios.get(`${BASE_URL}/bad-hosts`, {
    headers: HONEYDB_HEADERS
  });

  const entries = Array.isArray(res.data) ? res.data : [];

  return entries.slice(0, 20).map(entry => ({
    type:   "IP",
    value:  entry.remote_host,
    source: "HoneyDB",
    meta: {
      interactionCount: entry.count || 0,
      services: Array.isArray(entry.service_list)
        ? entry.service_list.join(", ")
        : ""
    }
  })).filter(e => e.value);
};

/**
 * Fetches interaction history for a specific IP from HoneyDB.
 * Docs: GET https://honeydb.io/api/ip-history/{ip}
 *
 * Used by the manual IOC analyzer to enrich IP lookups.
 * Returns null if the IP has no HoneyDB history.
 */
exports.getIPHistory = async (ip) => {
  try {
    const res = await axios.get(`${BASE_URL}/ip-history/${ip}`, {
      headers: HONEYDB_HEADERS
    });

    const data = res.data;
    if (!data || (Array.isArray(data) && data.length === 0)) return null;

    // data is typically: [{ "date": "YYYY-MM-DD", "remote_host": "...", "remote_port": ..., "service": "...", "count": ... }]
    const entries = Array.isArray(data) ? data : [];
    const totalCount = entries.reduce((sum, e) => sum + (e.count || 0), 0);
    const services   = [...new Set(entries.map(e => e.service).filter(Boolean))];
    const firstSeen  = entries.length ? entries[entries.length - 1].date : null;
    const lastSeen   = entries.length ? entries[0].date : null;

    return {
      found:      true,
      totalCount,
      services,
      firstSeen,
      lastSeen,
      entries:    entries.slice(0, 5)
    };
  } catch (err) {
    // 404 means IP not in HoneyDB — not an error, just no data
    if (err.response && err.response.status === 404) return null;
    throw err;
  }
};
