const mongoose = require("mongoose");
const AppError = require("../utils/AppError");

const ticketStatuses = ["åben", "under behandling", "afsluttet"];

function validateTicketStatus(ticketId, body) {
    if (!mongoose.isObjectIdOrHexString(ticketId)) {
        throw new AppError("Sagens ID er ugyldigt", 400);
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw new AppError("En gyldig status er påkrævet", 400);
    }

    if (!ticketStatuses.includes(body.status)) {
        throw new AppError("Sagens status er ugyldig", 400);
    }

    return { ticketId: String(ticketId), status: body.status };
}

module.exports = { validateTicketStatus };
