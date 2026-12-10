const express = require("express");
const ticketController = require("../controllers/ticketController");

const router = express.Router();

router.get("/", ticketController.listTickets);
router.post("/new", ticketController.createTicket);
router.patch("/:ticketId/status", ticketController.updateTicketStatus);

module.exports = router;
