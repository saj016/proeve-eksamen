const path = require("path");
const express = require("express");
const morgan = require("morgan");

const notFoundHandler = require("./middleware/notFoundHandler")
const errorHandler = require("./middleware/errorHandler")

const app = express();

app.use(morgan("dev"));

module.exports = app;