require("dotenv").config();
const app = require("./server");
const cronJob = require("./jobs/fetchThreatFeeds");

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
  cronJob.start();
});
