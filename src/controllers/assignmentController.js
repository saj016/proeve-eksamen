const assignmentService = require("../services/assignmentService");
const { validateAssignment } = require("../validators/assignmentValidator");

async function assignTicket(req, res, next) {
    try {
        const { ticketId, employeeId } = validateAssignment(req.body);
        const assignment = await assignmentService.assignTicket(ticketId, employeeId);
        return res.status(200).json(assignment);
    } catch (error) {
        return next(error);
    }
}

module.exports = { assignTicket };
