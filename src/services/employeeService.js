const employeeRepository = require("../repositories/employeeRepository");

async function listEmployees() {
    return employeeRepository.findAllEmployees();
}

module.exports = { listEmployees };
