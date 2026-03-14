const axios = require("axios");

exports.fetchIndicators = async () => {
  const res = await axios.get(
    "https://otx.alienvault.com/api/v1/pulses/subscribed",
    {
      headers: { "X-OTX-API-KEY": process.env.OTX_API_KEY }
    }
  );

  const indicators = [];

  res.data.results.slice(0, 5).forEach(pulse => {
    pulse.indicators.forEach(ioc => {
      if (ioc.type === "IPv4") {
        indicators.push({
          type: "IP",
          value: ioc.indicator,
          source: "AlienVault"
        });
      }
    });
  });

  return indicators.slice(0, 10);
};
