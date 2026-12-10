const ticketService = require("../services/ticketService");
const { validateCreateTicket } = require("../validators/ticketValidator");

async function createTicket(req, res, next) {
    try {
        const ticketData = validateCreateTicket(req.body);
        const ticket = await ticketService.createTicket(ticketData);
        return res.status(201).json(ticket);
    } catch (error) {
        return next(error);
    }
}

module.exports = { createTicket };
