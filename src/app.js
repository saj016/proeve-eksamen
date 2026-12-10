const express = require("express");
const morgan = require("morgan");

const ticketRoutes = require("./routes/ticketRoutes");
const notFoundHandler = require("./middleware/notFoundHandler");
const { errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(morgan("dev"));
app.use(express.json());

// API-ruter registreres før 404- og fejlhåndtering.
app.use("/api/tickets", ticketRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;