import { afterEach, describe, expect, it, vi } from "vitest";
import { createRequire } from "node:module";
import request from "supertest";

const require = createRequire(import.meta.url);
const app = require("../src/app.js");
const ticketRepository = require("../src/repositories/ticketRepository.js");
const employeeRepository = require("../src/repositories/employeeRepository.js");

const ticketId = "507f1f77bcf86cd799439011";
const employeeId = "507f1f77bcf86cd799439012";
const employee = { _id: employeeId, name: "Ada Medarbejder" };

afterEach(() => {
    vi.restoreAllMocks();
});

describe("POST /api/assignments", () => {
    it("afviser manglende oplysninger uden at kontakte databasen", async () => {
        const findEmployee = vi.spyOn(employeeRepository, "findEmployeeById");

        const response = await request(app)
            .post("/api/assignments")
            .send({ ticketId });

        expect(response.status).toBe(400);
        expect(response.body.error).toContain("medarbejder-ID");
        expect(findEmployee).not.toHaveBeenCalled();
    });

    it("afviser ugyldige ID'er med en forståelig fejl", async () => {
        const response = await request(app)
            .post("/api/assignments")
            .send({ ticketId: "ugyldig", employeeId });

        expect(response.status).toBe(400);
        expect(response.body.error).toContain("ugyldigt");
    });

    it("afviser en medarbejder, der ikke findes", async () => {
        vi.spyOn(employeeRepository, "findEmployeeById").mockResolvedValue(null);
        const assignTicket = vi.spyOn(ticketRepository, "assignIfUnassigned");

        const response = await request(app)
            .post("/api/assignments")
            .send({ ticketId, employeeId });

        expect(response.status).toBe(404);
        expect(response.body.error).toContain("Medarbejderen");
        expect(assignTicket).not.toHaveBeenCalled();
    });

    it("registrerer overtagelsen for den valgte medarbejder", async () => {
        vi.spyOn(employeeRepository, "findEmployeeById").mockResolvedValue(employee);
        vi.spyOn(ticketRepository, "assignIfUnassigned").mockResolvedValue({
            _id: ticketId,
            title: "Loginproblem"
        });

        const response = await request(app)
            .post("/api/assignments")
            .send({ ticketId, employeeId });

        expect(response.status).toBe(200);
        expect(response.body).toEqual({
            ticketId,
            title: "Loginproblem",
            employee: { id: employeeId, name: "Ada Medarbejder" }
        });
    });

    it("returnerer 404, når sagen ikke findes", async () => {
        vi.spyOn(employeeRepository, "findEmployeeById").mockResolvedValue(employee);
        vi.spyOn(ticketRepository, "assignIfUnassigned").mockResolvedValue(null);
        vi.spyOn(ticketRepository, "findTicketById").mockResolvedValue(null);

        const response = await request(app)
            .post("/api/assignments")
            .send({ ticketId, employeeId });

        expect(response.status).toBe(404);
        expect(response.body.error).toContain("Sagen");
    });

    it("afviser overtagelse af en sag, der allerede er tildelt", async () => {
        vi.spyOn(employeeRepository, "findEmployeeById").mockResolvedValue(employee);
        vi.spyOn(ticketRepository, "assignIfUnassigned").mockResolvedValue(null);
        vi.spyOn(ticketRepository, "findTicketById").mockResolvedValue({ _id: ticketId });

        const response = await request(app)
            .post("/api/assignments")
            .send({ ticketId, employeeId });

        expect(response.status).toBe(409);
        expect(response.body.error).toContain("allerede overtaget");
    });

    it("lader kun én af to samtidige medarbejdere overtage samme sag", async () => {
        //MongoDB bruger findOneAndUpdate med en betingelse for at sikre, at kun én medarbejder kan overtage en sag, der endnu ikke er tildelt. Vi simulerer dette ved at have en delt variabel assignedEmployeeId, som kun kan sættes én gang.
        const secondEmployeeId = "507f1f77bcf86cd799439013";
        const employees = new Map([
            [employeeId, employee],
            [secondEmployeeId, { _id: secondEmployeeId, name: "Grace Medarbejder" }]
        ]);
        let assignedEmployeeId = null;

        vi.spyOn(employeeRepository, "findEmployeeById").mockImplementation(
            async (id) => employees.get(id) || null
        );
        vi.spyOn(ticketRepository, "assignIfUnassigned").mockImplementation(
            async (id, requestedEmployeeId) => {
                // Simuler MongoDBs betingede atomiske opdatering på det samme dokument.
                if (id !== ticketId || assignedEmployeeId !== null) {
                    return null;
                }

                assignedEmployeeId = requestedEmployeeId;
                return { _id: ticketId, title: "Loginproblem" };
            }
        );
        vi.spyOn(ticketRepository, "findTicketById").mockImplementation(async () => ({
            _id: ticketId,
            employeeId: assignedEmployeeId
        }));

        const [firstResponse, secondResponse] = await Promise.all([
            request(app).post("/api/assignments").send({ ticketId, employeeId }),
            request(app).post("/api/assignments").send({
                ticketId,
                employeeId: secondEmployeeId
            })
        ]);

        expect([firstResponse.status, secondResponse.status].sort()).toEqual([200, 409]);
        expect([employeeId, secondEmployeeId]).toContain(assignedEmployeeId);
        expect(firstResponse.status === 200 ? secondResponse.body.error : firstResponse.body.error)
            .toContain("allerede overtaget");
    });
});

describe("GET /api/employees", () => {
    it("returnerer medarbejdere til valg ved overtagelse", async () => {
        vi.spyOn(employeeRepository, "findAllEmployees").mockResolvedValue([employee]);

        const response = await request(app).get("/api/employees");

        expect(response.status).toBe(200);
        expect(response.body).toEqual([employee]);
    });
});
