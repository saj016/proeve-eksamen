const Employee = require("../models/employee");

async function findAllEmployees() {
    return Employee.find().sort({ name: 1 }).lean();
}

async function findEmployeeById(employeeId) {
    return Employee.findById(employeeId).lean();
}

module.exports = { findAllEmployees, findEmployeeById };
