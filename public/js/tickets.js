const ticketList = document.querySelector("#ticket-list");
const ticketMessage = document.querySelector("#ticket-message");

function createBadge(text, extraClass = "") {
    const badge = document.createElement("span");
    badge.className = `badge ${extraClass}`.trim();
    badge.textContent = text;
    return badge;
}

function renderTicket(ticket) {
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
            assignmentStatus === "overtaget" ? "Overtaget af medarbejder" : "Ledig",
            assignmentStatus === "overtaget" ? "badge-assignment taken" : "badge-assignment"
        )
    );

    card.append(title, description, metadata);
    return card;
}

async function loadTickets() {
    try {
        const response = await fetch("/api/tickets");
        if (!response.ok) {
            throw new Error("Sagerne kunne ikke hentes. Prøv igen senere.");
        }

        const tickets = await response.json();
        if (!Array.isArray(tickets)) {
            throw new Error("Serveren returnerede et ugyldigt svar.");
        }

        ticketList.replaceChildren(...tickets.map(renderTicket));
        ticketMessage.textContent = tickets.length === 0 ? "Der er ingen supportsager endnu." : "";
    } catch (error) {
        ticketMessage.textContent = error.message || "Der opstod en fejl ved hentning af sager.";
        ticketMessage.classList.add("error");
    }
}

loadTickets();
