import { afterEach, describe, expect, it, vi } from "vitest";
import { createRequire } from "node:module";
import request from "supertest";

const require = createRequire(import.meta.url);
const app = require("../src/app.js");
const ticketRepository = require("../src/repositories/ticketRepository.js");

const ticketId = "507f1f77bcf86cd799439011";
const employeeId = "507f1f77bcf86cd799439012";

afterEach(() => {
    vi.restoreAllMocks();
});

describe("PATCH /api/tickets/:ticketId/status", () => {
    it.each([
        ["åben", "under behandling"],
        ["under behandling", "afsluttet"]
    ])("ændrer status fra '%s' til '%s'", async (currentStatus, nextStatus) => {
        vi.spyOn(ticketRepository, "findTicketById").mockResolvedValue({
            _id: ticketId,
            employeeId,
            status: currentStatus
        });
        vi.spyOn(ticketRepository, "updateStatusIfCurrent").mockResolvedValue({
            _id: ticketId,
            title: "Test sag",
            description: "Testbeskrivelse",
            employeeId: { _id: employeeId, name: "Ada Medarbejder" },
            status: nextStatus
        });

        const response = await request(app)
            .patch(`/api/tickets/${ticketId}/status`)
            .send({ status: nextStatus });

        expect(response.status).toBe(200);
        expect(response.body.status).toBe(nextStatus);
        expect(response.body.employeeName).toBe("Ada Medarbejder");
        expect(ticketRepository.updateStatusIfCurrent).toHaveBeenCalledWith(
            ticketId,
            currentStatus,
            nextStatus
        );
    });

    it("afviser statusændring på en ledig sag", async () => {
        const updateStatus = vi.spyOn(ticketRepository, "updateStatusIfCurrent");
        vi.spyOn(ticketRepository, "findTicketById").mockResolvedValue({
            _id: ticketId,
            status: "åben"
        });

        const response = await request(app)
            .patch(`/api/tickets/${ticketId}/status`)
            .send({ status: "under behandling" });

        expect(response.status).toBe(409);
        expect(response.body.error).toContain("overtages");
        expect(updateStatus).not.toHaveBeenCalled();
    });

    it.each([
        ["åben", "afsluttet"],
        ["under behandling", "åben"],
        ["afsluttet", "åben"]
    ])("afviser ugyldig overgang fra '%s' til '%s'", async (currentStatus, nextStatus) => {
        vi.spyOn(ticketRepository, "findTicketById").mockResolvedValue({
            _id: ticketId,
            employeeId,
            status: currentStatus
        });
        const updateStatus = vi.spyOn(ticketRepository, "updateStatusIfCurrent");

        const response = await request(app)
            .patch(`/api/tickets/${ticketId}/status`)
            .send({ status: nextStatus });

        expect(response.status).toBe(409);
        expect(response.body.error).toBeTruthy();
        expect(updateStatus).not.toHaveBeenCalled();
    });

    it("afviser ugyldigt statusformat og ugyldigt sags-ID", async () => {
        const invalidStatus = await request(app)
            .patch(`/api/tickets/${ticketId}/status`)
            .send({ status: "ny" });
        const invalidId = await request(app)
            .patch("/api/tickets/not-an-id/status")
            .send({ status: "under behandling" });

        expect(invalidStatus.status).toBe(400);
        expect(invalidId.status).toBe(400);
    });

    it("returnerer 404, når sagen ikke findes", async () => {
        vi.spyOn(ticketRepository, "findTicketById").mockResolvedValue(null);

        const response = await request(app)
            .patch(`/api/tickets/${ticketId}/status`)
            .send({ status: "under behandling" });

        expect(response.status).toBe(404);
        expect(response.body.error).toContain("Sagen");
    });

    it("afviser overgang, hvis sagen ændres samtidigt", async () => {
        vi.spyOn(ticketRepository, "findTicketById").mockResolvedValue({
            _id: ticketId,
            employeeId,
            status: "åben"
        });
        vi.spyOn(ticketRepository, "updateStatusIfCurrent").mockResolvedValue(null);

        const response = await request(app)
            .patch(`/api/tickets/${ticketId}/status`)
            .send({ status: "under behandling" });

        expect(response.status).toBe(409);
        expect(response.body.error).toContain("samtidigt");
    });
});
