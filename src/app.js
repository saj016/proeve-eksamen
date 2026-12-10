const path = require("node:path");
const express = require("express");
const morgan = require("morgan");

const ticketRoutes = require("./routes/ticketRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const assignmentRoutes = require("./routes/assignmentRoutes");
const notFoundHandler = require("./middleware/notFoundHandler");
const { errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(morgan("dev"));
app.use(express.json());

// API-ruter registreres før 404- og fejlhåndtering.
app.use("/api/tickets", ticketRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/assignments", assignmentRoutes);
// Frontendens HTML, CSS og JavaScript serveres som statiske filer fra public.
app.use(express.static(path.join(__dirname, "../public")));
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;