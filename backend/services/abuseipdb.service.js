const axios = require("axios");

exports.fetchIPs = async () => {
  const res = await axios.get("https://api.abuseipdb.com/api/v2/blacklist", {
    headers: {
      Key: process.env.ABUSEIPDB_API_KEY,
      Accept: "application/json"
    },
    params: { confidenceMinimum: 90 }
  });

  return res.data.data.slice(0, 10).map(ip => ({
    type: "IP",
    value: ip.ipAddress,
    source: "AbuseIPDB",
    confidence: ip.abuseConfidenceScore
  }));
};
