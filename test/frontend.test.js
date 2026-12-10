import { describe, expect, it } from "vitest";
import { createRequire } from "node:module";
import request from "supertest";

const require = createRequire(import.meta.url);
const app = require("../src/app.js");

describe("Frontend", () => {
    it("viser en brugervenlig 404-side med link til sagsoversigten", async () => {
        const response = await request(app).get("/side-der-ikke-findes");

        expect(response.status).toBe(404);
        expect(response.type).toBe("text/html");
        expect(response.text).toContain("Siden blev ikke fundet");
        expect(response.text).toContain('href="/"');
    });

    it("serverer sagsoversigten som startsiden", async () => {
        const response = await request(app).get("/");

        expect(response.status).toBe(200);
        expect(response.text).toContain('href="/new-ticket.html"');
        expect(response.text).toContain('src="/js/tickets.js"');
    });

    it("serverer den separate side til oprettelse", async () => {
        const response = await request(app).get("/new-ticket.html");

        expect(response.status).toBe(200);
        expect(response.text).toContain('id="ticket-form"');
        expect(response.text).toContain('src="/js/create-ticket.js"');
    });

    it("serverer fælles styling og browser scripts", async () => {
        const [styles, listingScript, creationScript] = await Promise.all([
            request(app).get("/css/style.css"),
            request(app).get("/js/tickets.js"),
            request(app).get("/js/create-ticket.js")
        ]);

        expect(styles.status).toBe(200);
        expect(listingScript.status).toBe(200);
        expect(listingScript.text).toContain("/api/tickets");
        expect(listingScript.text).toContain("/api/employees");
        expect(listingScript.text).toContain("/api/assignments");
        expect(listingScript.text).toContain("employeeName");
        expect(listingScript.text).toContain("PATCH");
        expect(listingScript.text).toContain("/status");
        expect(listingScript.text).toContain("afsluttet");
        expect(creationScript.status).toBe(200);
        expect(creationScript.text).toContain("/api/tickets/new");
    });
});
