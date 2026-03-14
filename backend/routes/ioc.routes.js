const express = require("express");
const router = express.Router();
const controller = require("../controllers/ioc.controller");

router.post("/analyze", controller.analyzeIOC);
router.get("/stats", controller.getStats);
router.post("/fetch", controller.fetchIOCs);
router.get("/search", controller.searchIOCs);
router.get("/export", controller.exportCSV);



router.get("/", controller.getAllIOCs);

module.exports = router;
