const express = require("express");
const mysql = require("mysql2/promise");
const port = 3000;
const app = express();
const { bootStrap } = require("./bootstrap");

bootStrap(app, express);

app.listen(port, () => {
  console.log("server is running on port", port);
});
