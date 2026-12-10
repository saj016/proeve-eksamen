import { afterEach, describe, expect, it, vi } from "vitest";
import { createRequire } from "node:module";
import request from "supertest";

const require = createRequire(import.meta.url);
const app = require("../src/app.js");
const ticketRepository = require("../src/repositories/ticketRepository.js");
const Ticket = require("../src/models/ticket.js");

afterEach(() => {
    vi.restoreAllMocks();
});

describe("POST /api/tickets/new", () => {
    it("opretter en sag med unik identifikator og åben status som standard", async () => {
        const createTicket = vi.spyOn(ticketRepository, "createTicket").mockImplementation(
            async (ticketData) => ({ _id: "ticket-123", ...ticketData }) // 2. her bliver "1." sat sammen med id
        );

        const response = await request(app)
            .post("/api/tickets/new")
            .send({ title: "Kan ikke logge ind", description: "Login fejler." }); // 1. hvad der sendes til API'et i testn

        expect(response.status).toBe(201);
        expect(response.body).toEqual({
            _id: "ticket-123",
            title: "Kan ikke logge ind",
            description: "Login fejler.",
            status: "åben"
        });
        expect(createTicket).toHaveBeenCalledWith({
            title: "Kan ikke logge ind",
            description: "Login fejler.",
            status: "åben"
        });
    });

    it.each(["åben", "under behandling", "afsluttet"])(
        "accepterer status '%s'",
        async (status) => {
            vi.spyOn(ticketRepository, "createTicket").mockImplementation(
                async (ticketData) => ({ _id: "ticket-123", ...ticketData })
            );

            const response = await request(app)
                .post("/api/tickets/new")
                .send({ title: "Overskrift", description: "Beskrivelse", status });

            expect(response.status).toBe(201);
            expect(response.body.status).toBe(status);
        }
    );

    it("tillader højst ét gyldigt medarbejder-ID", async () => {
        const employeeId = "507f1f77bcf86cd799439011";
        const createTicket = vi.spyOn(ticketRepository, "createTicket").mockImplementation(
            async (ticketData) => ({ _id: "ticket-123", ...ticketData })
        );

        const response = await request(app)
            .post("/api/tickets/new")
            .send({ title: "Overskrift", description: "Beskrivelse", employeeId });

        expect(response.status).toBe(201);
        expect(createTicket).toHaveBeenCalledWith({
            title: "Overskrift",
            description: "Beskrivelse",
            status: "åben",
            employeeId
        });
    });

    it.each([
        ["manglende overskrift", { description: "Beskrivelse" }],
        ["manglende beskrivelse", { title: "Overskrift" }],
        ["ukendt status", { title: "Overskrift", description: "Beskrivelse", status: "new" }],
        [
            "flere medarbejdere",
            {
                title: "Overskrift",
                description: "Beskrivelse",
                employeeId: ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"]
            }
        ]
    ])("afviser %s", async (_caseName, ticketData) => {
        const createTicket = vi.spyOn(ticketRepository, "createTicket");

        const response = await request(app).post("/api/tickets/new").send(ticketData);

        expect(response.status).toBe(400);
        expect(response.body.error).toBeTruthy();
        expect(createTicket).not.toHaveBeenCalled();
    });
});

describe("Ticket model", () => {
    it("genererer forskellige ID'er og gemmer højst én medarbejderreference", () => {
        const firstTicket = new Ticket({ title: "En", description: "Sag" });
        const secondTicket = new Ticket({ title: "To", description: "Sag" });

        expect(firstTicket._id.toString()).not.toBe(secondTicket._id.toString());
        expect(firstTicket.status).toBe("åben");
        expect(Ticket.schema.path("employeeId").instance).toBe("ObjectId");
        expect(Ticket.schema.path("employeeId").options.ref).toBe("Employee");
    });
});
