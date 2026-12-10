const Ticket = require("../models/ticket");

async function createTicket(ticketData) {
    return Ticket.create(ticketData);
}

async function findAllTickets() {
    // Læs alle sager som almindelige objekter, da oversigten kun skal vise data.
    return Ticket.find().populate("employeeId", "name").lean();
}

async function findTicketById(ticketId) {
    return Ticket.findById(ticketId).lean();
}

async function assignIfUnassigned(ticketId, employeeId) {
    // Atomisk betinget opdatering forhindrer to samtidige medarbejdere i at overtage samme sag.
    return Ticket.findOneAndUpdate(
        {
            _id: ticketId,
            $or: [{ employeeId: { $exists: false } }, { employeeId: null }]
        },
        { $set: { employeeId } },
        { new: true, runValidators: true }
    ).populate("employeeId", "name").lean();
}

module.exports = { createTicket, findAllTickets, findTicketById, assignIfUnassigned };
