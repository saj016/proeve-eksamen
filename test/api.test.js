import { afterEach, describe, it, expect, vi } from 'vitest';
import { createRequire } from 'node:module';
import request from 'supertest';
import app from '../src/app.js';

const require = createRequire(import.meta.url);
const ticketRepository = require('../src/repositories/ticketRepository.js');

afterEach(() => {
    vi.restoreAllMocks();
});

describe('SupportDesk API', () => {
    it('viser mindst tre tickets', async () => {
        // Brug faste testdata, så testen ikke afhænger af en lokal MongoDB.
        vi.spyOn(ticketRepository, 'findAllTickets').mockResolvedValue([
            { _id: 'ticket-1', title: 'Sag 1', description: 'Beskrivelse 1' },
            { _id: 'ticket-2', title: 'Sag 2', description: 'Beskrivelse 2' },
            { _id: 'ticket-3', title: 'Sag 3', description: 'Beskrivelse 3' }
        ]);

        const res = await request(app).get('/api/tickets');
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThanOrEqual(3);
    });

    it('afviser overtagelse med manglende oplysninger', async () => {
        const res = await request(app)
            .post('/api/assignments')
            .send({ ticketId: 'test-id' }); // employeeId mangler
        expect(res.status).toBe(400);
        expect(res.body.error).toBeTruthy();
    });
});