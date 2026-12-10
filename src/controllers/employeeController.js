const employeeService = require("../services/employeeService");

async function listEmployees(_req, res, next) {
    try {
        const employees = await employeeService.listEmployees();
        return res.status(200).json(employees);
    } catch (error) {
        return next(error);
    }
}

module.exports = { listEmployees };
