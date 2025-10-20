const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;
const APP_NAME = process.env.APP_NAME || 'K8S 101'

app.get("/", (_, res) => {
  res.send(`Hello from Express Backend build by ${process.env.FIRST_NAME} ${process.env.LAST_NAME} on ${APP_NAME}`);
});

app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});
