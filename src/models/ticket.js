const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        enum: ["åben", "under behandling", "afsluttet"],
        default: "åben",
        required: true
    },
    // En enkelt skalar reference gør det umuligt at tilknytte flere medarbejdere.
    employeeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Employee",
        default: undefined
    }
});

// Mongoose opretter et unikt ObjectId (_id) for hver ny sag.
module.exports = mongoose.models.Ticket || mongoose.model("Ticket", ticketSchema);
