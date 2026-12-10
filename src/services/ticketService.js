const ticketRepository = require("../repositories/ticketRepository");
const AppError = require("../utils/AppError");

const statusTransitions = {
    "åben": "under behandling",
    "under behandling": "afsluttet"
};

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

async function updateTicketStatus(ticketId, nextStatus) {
    const ticket = await ticketRepository.findTicketById(ticketId);
    if (!ticket) {
        throw new AppError("Sagen blev ikke fundet", 404);
    }
    if (!ticket.employeeId) {
        throw new AppError("Sagen skal overtages af en medarbejder før status kan ændres", 409);
    }

    const allowedNextStatus = statusTransitions[ticket.status];
    if (allowedNextStatus !== nextStatus) {
        throw new AppError(
            ticket.status === "afsluttet"
                ? "Afsluttede sager kan ikke genåbnes"
                : "Status kan kun ændres fra åben til under behandling og derefter afsluttet",
            409
        );
    }

    const updatedTicket = await ticketRepository.updateStatusIfCurrent(
        ticketId,
        ticket.status,
        nextStatus
    );
    if (!updatedTicket) {
        throw new AppError("Sagens status blev ændret samtidigt. Hent sagen igen", 409);
    }

    const employee = updatedTicket.employeeId && typeof updatedTicket.employeeId === "object"
        ? updatedTicket.employeeId
        : null;

    return {
        ...updatedTicket,
        employeeId: employee ? employee._id : updatedTicket.employeeId,
        ...(employee ? { employeeName: employee.name } : {}),
        assignmentStatus: "overtaget"
    };
}

module.exports = { createTicket, listTickets, updateTicketStatus };
