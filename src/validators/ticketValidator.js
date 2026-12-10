const mongoose = require("mongoose");
const AppError = require("../utils/AppError");

const ticketStatuses = ["åben", "under behandling", "afsluttet"];

function validateCreateTicket(body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw new AppError("Sagens data skal være et JSON-objekt", 400);
    }

    const title = typeof body.title === "string" ? body.title.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : "";

    if (!title) {
        throw new AppError("Sagen skal have en overskrift", 400);
    }
    if (!description) {
        throw new AppError("Sagen skal have en beskrivelse", 400);
    }

    const status = body.status === undefined ? "åben" : body.status; //brug "åben" ved manglende status
    if (!ticketStatuses.includes(status)) { //tjek om status er tilladt
        throw new AppError("Sagens status er ugyldig", 400);
    }

    const ticketData = { title, description, status };
    if (body.employeeId !== undefined && body.employeeId !== null) {
        if (!mongoose.isObjectIdOrHexString(body.employeeId)) {
            throw new AppError("Medarbejderens ID er ugyldigt", 400);
        }

        // Kun ét medarbejder-ID kopieres videre; andre inputfelter persisteres ikke.
        ticketData.employeeId = String(body.employeeId);
    }

    return ticketData;
}

module.exports = { validateCreateTicket };
