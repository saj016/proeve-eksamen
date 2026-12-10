const express = require("express");
const ticketController = require("../controllers/ticketController");

const router = express.Router();

// Oprettelse er den eneste ticket-operation, som denne route eksponerer.
router.post("/new", ticketController.createTicket);

module.exports = router;
