const mongoose = require("mongoose");
const AppError = require("../utils/AppError");

function validateAssignment(body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw new AppError("Overtagelsen skal indeholde sags-ID og medarbejder-ID", 400);
    }

    const { ticketId, employeeId } = body;
    if (!ticketId || !employeeId) {
        throw new AppError("Både sags-ID og medarbejder-ID er påkrævet", 400);
    }
    if (
        !mongoose.isObjectIdOrHexString(ticketId) ||
        !mongoose.isObjectIdOrHexString(employeeId)
    ) {
        throw new AppError("Sags-ID eller medarbejder-ID er ugyldigt", 400);
    }

    return { ticketId: String(ticketId), employeeId: String(employeeId) };
}

module.exports = { validateAssignment };
