exports.calculateScore = (ioc) => {
  let score = 0;
  const reasons = [];

  // Source-based scoring
  if (ioc.source === "AbuseIPDB") {
    score += 40;
    reasons.push("Reported in AbuseIPDB");
  }

  if (ioc.source === "OTX" || ioc.source === "AlienVault") {
    score += 35;
    reasons.push("Reported in AlienVault OTX threat feed");
  }

  if (ioc.source === "HoneyDB") {
    score += 45;
    reasons.push("Detected in HoneyDB honeypot network");
  }

  if (ioc.source === "ThreatFox") {
    score += 50;
    reasons.push("Known malware infrastructure (ThreatFox)");
  }

  if (ioc.source === "OpenPhish") {
    score += 60;
    reasons.push("Active phishing URL (OpenPhish)");
  }

  // Manual analysis fallback
  if (!ioc.source || ioc.source === "Manual") {
    reasons.push("No malicious intelligence found in free threat feeds");
  }

  // Cap score
  score = Math.min(score, 100);

  return { score, reasons };
};
