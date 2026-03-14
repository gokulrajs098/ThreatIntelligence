const cron = require("node-cron");
const abuse = require("../services/abuseipdb.service");
const otx = require("../services/otx.service");
const enrich = require("../services/enrichment.service");
const scoreSvc = require("../services/scoring.service");
const model = require("../models/ioc.model");
const { normalizeIOC } = require("../utils/normalize");
const { uniqueByValue } = require("../utils/deduplicate");
const threatfox = require("../services/threatfox.service");
const openphish = require("../services/openphish.service");
const honeydb = require("../services/honeydb.service");

const runOnce = async () => {
  let all = [];

  try { all.push(...await abuse.fetchIPs()); } catch {}
  try { all.push(...await otx.fetchIndicators()); } catch {}
  try { all.push(...await threatfox.fetchIOCs()); } catch {}
  try { all.push(...await openphish.fetchURLs()); } catch {}
  try { all.push(...await honeydb.fetchBadHosts()); } catch {}

  all = uniqueByValue(all);

  for (let ioc of all) {
    try {
      ioc = normalizeIOC(ioc);
      const result = scoreSvc.calculateScore(ioc);
      ioc.score = result.score;
      ioc.reasons = result.reasons;
      ioc.country = await enrich.enrichIP(ioc.value);
      await model.insertIOC(ioc);
    } catch {}
  }
};

const job = cron.schedule("*/30 * * * *", runOnce, { scheduled: false });
job.runOnce = runOnce;

module.exports = job;
