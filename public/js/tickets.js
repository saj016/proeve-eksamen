const ticketList = document.querySelector("#ticket-list");
const ticketMessage = document.querySelector("#ticket-message");

async function fetchEmployees() {
    const response = await fetch("/api/employees");
    if (!response.ok) {
        throw new Error("Medarbejderlisten kunne ikke hentes.");
    }

    const employees = await response.json();
    if (!Array.isArray(employees)) {
        throw new Error("Serveren returnerede en ugyldig medarbejderliste.");
    }
    return employees;
}

function createBadge(text, extraClass = "") {
    const badge = document.createElement("span");
    badge.className = `badge ${extraClass}`.trim();
    badge.textContent = text;
    return badge;
}

function renderTicket(ticket, employees, employeeLoadError) {
    const card = document.createElement("article");
    card.className = "ticket-card";

    const title = document.createElement("h2");
    title.textContent = ticket.title;

    const description = document.createElement("p");
    description.textContent = ticket.description;

    const metadata = document.createElement("div");
    metadata.className = "ticket-meta";

    const assignmentStatus = ticket.assignmentStatus === "overtaget" ? "overtaget" : "ledig";
    metadata.append(
        createBadge(`Sagsstatus: ${ticket.status}`),
        createBadge(
            assignmentStatus === "overtaget"
                ? `Overtaget af ${ticket.employeeName || "medarbejder"}`
                : "Ledig",
            assignmentStatus === "overtaget" ? "badge-assignment taken" : "badge-assignment"
        )
    );

    card.append(title, description, metadata);

    if (assignmentStatus === "ledig") {
        const assignmentForm = document.createElement("form");
        assignmentForm.className = "assignment-form";

        const employeeLabel = document.createElement("label");
        employeeLabel.textContent = "Medarbejder";

        const employeeSelect = document.createElement("select");
        employeeSelect.required = true;
        employeeSelect.setAttribute("aria-label", `Vælg medarbejder til ${ticket.title}`);

        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Vælg medarbejder...";
        employeeSelect.append(placeholder);

        for (const employee of employees) {
            const option = document.createElement("option");
            option.value = employee._id;
            option.textContent = employee.name;
            employeeSelect.append(option);
        }

        const assignButton = document.createElement("button");
        assignButton.className = "button button-primary";
        assignButton.type = "submit";
        assignButton.textContent = "Overtag sag";
        assignButton.disabled = employees.length === 0 || Boolean(employeeLoadError);

        const assignmentMessage = document.createElement("p");
        assignmentMessage.className = "message";
        assignmentMessage.setAttribute("role", "status");
        assignmentMessage.setAttribute("aria-live", "polite");
        if (employeeLoadError) {
            assignmentMessage.textContent = employeeLoadError;
            assignmentMessage.classList.add("error");
        } else if (employees.length === 0) {
            assignmentMessage.textContent = "Der er ingen medarbejdere at vælge imellem.";
        }

        employeeLabel.htmlFor = `employee-${ticket._id}`;
        employeeSelect.id = employeeLabel.htmlFor;
        assignmentForm.append(employeeLabel, employeeSelect, assignButton, assignmentMessage);
        assignmentForm.addEventListener("submit", (event) => {
            event.preventDefault();
            takeTicket(ticket._id, employeeSelect.value, assignButton, assignmentMessage);
        });
        card.append(assignmentForm);
    }

    if (assignmentStatus === "overtaget" && ticket.status !== "afsluttet") {
        const nextStatus = ticket.status === "åben" ? "under behandling" : "afsluttet";
        const statusForm = document.createElement("form");
        statusForm.className = "status-form";

        const statusButton = document.createElement("button");
        statusButton.className = "button button-secondary";
        statusButton.type = "submit";
        statusButton.textContent = `Sæt status til ${nextStatus}`;

        const statusMessage = document.createElement("p");
        statusMessage.className = "message";
        statusMessage.setAttribute("role", "status");
        statusMessage.setAttribute("aria-live", "polite");

        statusForm.append(statusButton, statusMessage);
        statusForm.addEventListener("submit", (event) => {
            event.preventDefault();
            updateTicketStatus(ticket._id, nextStatus, statusButton, statusMessage);
        });
        card.append(statusForm);
    }

    return card;
}

async function takeTicket(ticketId, employeeId, button, message) {
    button.disabled = true;
    message.textContent = "";
    message.className = "message";

    try {
        const response = await fetch("/api/assignments", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ticketId, employeeId })
        });
        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.error || "Sagen kunne ikke overtages.");
        }

        await loadTickets(`Sagen er overtaget af ${result.employee.name}.`);
    } catch (error) {
        message.textContent = error.message || "Der opstod en fejl ved overtagelsen.";
        message.classList.add("error");
        button.disabled = false;
    }
}

async function updateTicketStatus(ticketId, status, button, message) {
    button.disabled = true;
    message.textContent = "";
    message.className = "message";

    try {
        const response = await fetch(`/api/tickets/${encodeURIComponent(ticketId)}/status`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status })
        });
        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.error || "Sagens status kunne ikke ændres.");
        }

        await loadTickets(`Sagens status er ændret til ${result.status}.`);
    } catch (error) {
        message.textContent = error.message || "Der opstod en fejl ved ændring af status.";
        message.classList.add("error");
        button.disabled = false;
    }
}

async function loadTickets(successMessage = "") {
    try {
        const [response, employeesResult] = await Promise.all([
            fetch("/api/tickets"),
            fetchEmployees().then(
                (employees) => ({ employees, error: "" }),
                (error) => ({ employees: [], error: error.message })
            )
        ]);
        if (!response.ok) {
            throw new Error("Sagerne kunne ikke hentes. Prøv igen senere.");
        }

        const tickets = await response.json();
        if (!Array.isArray(tickets)) {
            throw new Error("Serveren returnerede et ugyldigt svar.");
        }

        ticketList.replaceChildren(
            ...tickets.map((ticket) =>
                renderTicket(ticket, employeesResult.employees, employeesResult.error)
            )
        );
        ticketMessage.classList.remove("error");
        ticketMessage.textContent = successMessage ||
            (tickets.length === 0 ? "Der er ingen supportsager endnu." : "");
    } catch (error) {
        ticketMessage.textContent = error.message || "Der opstod en fejl ved hentning af sager.";
        ticketMessage.classList.add("error");
    }
}

loadTickets();
