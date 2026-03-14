const express = require("express");
const cors = require("cors");

const iocRoutes = require("./routes/ioc.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/iocs", iocRoutes);

module.exports = app;
