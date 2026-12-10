import { afterEach, describe, expect, it, vi } from "vitest";
import { createRequire } from "node:module";
import request from "supertest";

const require = createRequire(import.meta.url);
const app = require("../src/app.js");
const ticketRepository = require("../src/repositories/ticketRepository.js");

afterEach(() => {
    vi.restoreAllMocks();
});

describe("GET /api/tickets", () => {
    it("viser alle sager med tydelig ledig- eller overtaget-status", async () => {
        vi.spyOn(ticketRepository, "findAllTickets").mockResolvedValue([
            {
                _id: "ticket-free",
                title: "Ledig sag",
                description: "Beskrivelse",
                status: "åben"
            },
            {
                _id: "ticket-assigned",
                title: "Overtaget sag",
                description: "Beskrivelse",
                status: "under behandling",
                employeeId: {
                    _id: "507f1f77bcf86cd799439011",
                    name: "Ada Medarbejder"
                }
            },
            {
                _id: "ticket-closed",
                title: "Afsluttet sag",
                description: "Beskrivelse",
                status: "afsluttet",
                employeeId: {
                    _id: "507f1f77bcf86cd799439013",
                    name: "Grace Medarbejder"
                }
            }
        ]);

        const response = await request(app).get("/api/tickets");

        expect(response.status).toBe(200);
        expect(response.body).toEqual([
            {
                _id: "ticket-free",
                title: "Ledig sag",
                description: "Beskrivelse",
                status: "åben",
                assignmentStatus: "ledig"
            },
            {
                _id: "ticket-assigned",
                title: "Overtaget sag",
                description: "Beskrivelse",
                status: "under behandling",
                employeeId: "507f1f77bcf86cd799439011",
                employeeName: "Ada Medarbejder",
                assignmentStatus: "overtaget"
            },
            {
                _id: "ticket-closed",
                title: "Afsluttet sag",
                description: "Beskrivelse",
                status: "afsluttet",
                employeeId: "507f1f77bcf86cd799439013",
                employeeName: "Grace Medarbejder",
                assignmentStatus: "overtaget"
            }
        ]);
    });

    it("returnerer en tom liste, når der ikke findes sager", async () => {
        vi.spyOn(ticketRepository, "findAllTickets").mockResolvedValue([]);

        const response = await request(app).get("/api/tickets");

        expect(response.status).toBe(200);
        expect(response.body).toEqual([]);
    });
});
