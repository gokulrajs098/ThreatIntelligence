const axios = require("axios");

exports.fetchURLs = async () => {
  const res = await axios.get("https://openphish.com/feed.txt");
  return res.data
    .split("\n")
    .slice(0, 10)
    .map(url => ({
      type: "URL",
      value: url,
      source: "OpenPhish"
    }));
};
