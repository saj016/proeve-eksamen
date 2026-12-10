const ticketForm = document.querySelector("#ticket-form");
const formMessage = document.querySelector("#form-message");
const submitButton = document.querySelector("#submit-button");

ticketForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    formMessage.textContent = "";
    formMessage.className = "message";
    submitButton.disabled = true;

    const formData = new FormData(ticketForm);
    const ticketData = {
        title: formData.get("title"),
        description: formData.get("description")
    };

    try {
        const response = await fetch("/api/tickets/new", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(ticketData)
        });

        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.error || "Sagen kunne ikke oprettes.");
        }

        // Behold formularen synlig, så brugeren tydeligt ser, at oprettelsen lykkedes.
        ticketForm.reset();
        formMessage.textContent = "Sagen er oprettet. Se den i sagsoversigten.";
        formMessage.classList.add("success");
    } catch (error) {
        formMessage.textContent = error.message || "Der opstod en fejl ved oprettelse af sagen.";
        formMessage.classList.add("error");
    } finally {
        submitButton.disabled = false;
    }
});
