const ticketRepository = require("../repositories/ticketRepository");

async function createTicket(ticketData) {
    return ticketRepository.createTicket(ticketData);
}

async function listTickets() {
    const tickets = await ticketRepository.findAllTickets();

    // Hold tildelingsstatus adskilt fra sagens livscyklusstatus.
    return tickets.map((ticket) => ({ //map -> indbygget array metode, alle tickets gennemgås og får lavet et nyt objekt, som alle returneres i en ny liste
        ...ticket, //beholder eksisterende felter af ticket
        assignmentStatus: ticket.employeeId ? "overtaget" : "ledig"
    }));
}

module.exports = { createTicket, listTickets };
