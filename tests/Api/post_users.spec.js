import dotenv from 'dotenv';
import { test, expect } from '@playwright/test';
import userData from "./data_users.json" with { type: "json" };

dotenv.config();
const LIMIT = 1000; // zvýšený limit pre CI servery v USA/EÚ

const API_KEY = process.env.API_KEY; // read API key

test.describe('POST - Create user from json file', () => {

     for (const data of userData) {

        test(`Create user with name: ${data.name}`, async ({ request }) => {

            // Sended data from file
            console.log("Post json", data.name); // for debug
            console.log("Post json", data.job); // for debug

            const startTime = Date.now();

            const headers = {
                'Content-Type': 'application/json',
            };
            if (API_KEY) {
                headers['x-api-key'] = API_KEY;
            }

            const response = await request.post('api/users', {
                data: data,
                headers: headers
            });

            const responseTime = Date.now() - startTime;
            console.log(`Real response time for data ${data.name}: ${responseTime} ms`); // for debug
            const body = await response.json();

            // Assert status code
            expect(response.status()).toBe(201);

            // Assert ID and createdAt exists
            expect(body.id).toBeTruthy();
            expect(body.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);

            // Check for data
            expect(body.name).toBe(data.name);
            expect(body.job).toBe(data.job);

            // Response time
            expect(responseTime).toBeLessThan(LIMIT);

            // Verify response schema (toMatchObject allows extra metadata fields from API)
            expect(body).toMatchObject({
                name: expect.any(String),
                job: expect.any(String),
                id: expect.anything(),
                createdAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/),
            });

        });

    }

});
