const employeeRepository = require("../repositories/employeeRepository");
const ticketRepository = require("../repositories/ticketRepository");
const AppError = require("../utils/AppError");

async function assignTicket(ticketId, employeeId) {
    const employee = await employeeRepository.findEmployeeById(employeeId);
    if (!employee) {
        throw new AppError("Medarbejderen blev ikke fundet", 404);
    }

    const ticket = await ticketRepository.assignIfUnassigned(ticketId, employeeId);
    if (ticket) {
        return {
            ticketId: String(ticket._id),
            title: ticket.title,
            employee: {
                id: String(employee._id),
                name: employee.name
            }
        };
    }

    const existingTicket = await ticketRepository.findTicketById(ticketId);
    if (!existingTicket) {
        throw new AppError("Sagen blev ikke fundet", 404);
    }

    throw new AppError("Sagen er allerede overtaget af en medarbejder", 409);
}

module.exports = { assignTicket };
