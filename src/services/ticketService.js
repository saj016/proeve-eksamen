const ticketRepository = require("../repositories/ticketRepository");

async function createTicket(ticketData) {
    return ticketRepository.createTicket(ticketData);
}

async function listTickets() {
    const tickets = await ticketRepository.findAllTickets();

    // Hold tildelingsstatus adskilt fra sagens livscyklusstatus.
    return tickets.map((ticket) => {
        const employee = ticket.employeeId && typeof ticket.employeeId === "object"
            ? ticket.employeeId
            : null;
        const employeeId = employee ? employee._id : ticket.employeeId;

        return {
            ...ticket,
            employeeId,
            ...(employee ? { employeeName: employee.name } : {}),
            assignmentStatus: employeeId ? "overtaget" : "ledig"
        };
    });
}

module.exports = { createTicket, listTickets };
