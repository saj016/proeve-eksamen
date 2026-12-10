const ticketService = require("../services/ticketService");
const { validateCreateTicket } = require("../validators/ticketValidator");
const { validateTicketStatus } = require("../validators/ticketStatusValidator");

async function createTicket(req, res, next) {
    try {
        const ticketData = validateCreateTicket(req.body);
        const ticket = await ticketService.createTicket(ticketData);
        return res.status(201).json(ticket);
    } catch (error) {
        return next(error);
    }
}

async function listTickets(_req, res, next) {
    try {
        const tickets = await ticketService.listTickets();
        return res.status(200).json(tickets);
    } catch (error) {
        return next(error);
    }
}

async function updateTicketStatus(req, res, next) {
    try {
        const { ticketId, status } = validateTicketStatus(req.params.ticketId, req.body);
        const ticket = await ticketService.updateTicketStatus(ticketId, status);
        return res.status(200).json(ticket);
    } catch (error) {
        return next(error);
    }
}

module.exports = { createTicket, listTickets, updateTicketStatus };
