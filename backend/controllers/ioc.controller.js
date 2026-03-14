const model = require("../models/ioc.model");
const fetchFeeds = require("../jobs/fetchThreatFeeds");
const honeydb = require("../services/honeydb.service");

exports.getAllIOCs = async (req, res) => {
  const data = await model.getAll();
  res.json(data);
};

exports.getStats = async (req, res) => {
  const stats = await model.getStats();
  res.json(stats);
};

exports.fetchIOCs = async (req, res) => {
  await fetchFeeds.runOnce();
  res.json({ message: "Threat feeds fetched" });
};

exports.searchIOCs = async (req, res) => {
  const results = await model.search(req.query);
  res.json(results);
};

exports.exportCSV = async (req, res) => {
  const rows = await model.getAll();
  let csv = "IOC,Type,Source,Score,Country\n";
  rows.forEach(r => {
    csv += `${r.value},${r.type},${r.source},${r.score},${r.country}\n`;
  });
  res.header("Content-Type", "text/csv");
  res.attachment("threat_iocs.csv");
  res.send(csv);
};

exports.analyzeIOC = async (req, res) => {
  try {
    const { value } = req.body;
    if (!value) return res.status(400).json({ error: "IOC value required" });

    // 1️⃣ Check local DB first
    const existing = await model.findByValue(value);

    let score   = existing ? existing.score   : 0;
    let reasons = existing && existing.reasons
      ? JSON.parse(existing.reasons)
      : existing ? ["Found in threat intelligence database"] : [];

    // 2️⃣ Live HoneyDB IP history lookup (only for IP-like values)
    let honeydbData = null;
    const isIP = /^(\d{1,3}\.){3}\d{1,3}$/.test(value.trim());
    if (isIP) {
      try {
        honeydbData = await honeydb.getIPHistory(value.trim());
        if (honeydbData && honeydbData.found) {
          // Boost score based on interaction count
          const boost = Math.min(Math.floor(honeydbData.totalCount / 5), 30);
          score = Math.min(score + 45 + boost, 100);
          reasons.push(`Detected in HoneyDB honeypot network (${honeydbData.totalCount} interactions)`);
          if (honeydbData.services.length > 0) {
            reasons.push(`Targeted services: ${honeydbData.services.slice(0, 5).join(", ")}`);
          }
          if (honeydbData.firstSeen) {
            reasons.push(`Activity period: ${honeydbData.firstSeen} → ${honeydbData.lastSeen}`);
          }
        }
      } catch (e) {
        // HoneyDB lookup failed — don't break the overall analyze response
        console.warn("HoneyDB lookup failed:", e.message);
      }
    }

    // 3️⃣ If nothing found at all
    if (score === 0 && reasons.length === 0) {
      reasons.push("No malicious intelligence found in threat feeds");
    }

    res.json({
      value,
      score,
      verdict:
        score >= 80 ? "Malicious"  :
        score >= 50 ? "Suspicious" :
        score >  0  ? "Low Risk"   :
        "Benign",
      reasons,
      honeydb: honeydbData  // include raw HoneyDB data for frontend detail view
    });

  } catch (err) {
    console.error("Analyze failed:", err.message);
    res.status(500).json({ error: "Analysis failed" });
  }
};
