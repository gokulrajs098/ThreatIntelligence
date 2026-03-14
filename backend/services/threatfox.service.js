const axios = require("axios");

exports.fetchIOCs = async () => {
  const res = await axios.post(
    "https://threatfox-api.abuse.ch/api/v1/",
    { query: "get_iocs", days: 1 }
  );

  return res.data.data
    .filter(i => i.ioc_type === "ip:port")
    .slice(0, 10)
    .map(i => ({
      type: "IP",
      value: i.ioc.split(":")[0],
      source: "ThreatFox"
    }));
};
