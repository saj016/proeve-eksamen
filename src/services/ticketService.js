const ticketRepository = require("../repositories/ticketRepository");

async function createTicket(ticketData) {
    return ticketRepository.createTicket(ticketData);
}

module.exports = { createTicket };
