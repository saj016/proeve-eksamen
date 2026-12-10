const Ticket = require("../models/ticket");

async function createTicket(ticketData) {
    return Ticket.create(ticketData);
}

async function findAllTickets() {
    // Læs alle sager som almindelige objekter, da oversigten kun skal vise data.
    return Ticket.find().lean(); // lean() returnerer almindelige objekter i stedet for Mongoose-dokumenter, hvilket er mere effektivt, når man kun skal læse data.
}

module.exports = { createTicket, findAllTickets };
