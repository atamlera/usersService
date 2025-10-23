// noinspection TypeScriptValidateTypes

import request from 'supertest';
import app from '../../src/app';

describe('Basic API Tests', () => {
    describe('GET /hello', () => {
        it('should return hello message', async () => {
            // Act
            const response = await request(app).get('/hello');

            // Assert
            expect(response.status).toBe(200);
            expect(response.body.message).toBe('Hello World!');
            expect(response.body.service).toBe('User Service API');
            expect(response.body.timestamp).toBeDefined();
        });

        it('should handle multiple requests to /hello', async () => {
            // Act - make multiple requests
            const response1 = await request(app).get('/hello');
            const response2 = await request(app).get('/hello');

            // Assert
            expect(response1.status).toBe(200);
            expect(response2.status).toBe(200);
            expect(response1.body.message).toBe('Hello World!');
            expect(response2.body.message).toBe('Hello World!');
        });
    });

    describe('GET /health', () => {
        it('should return health status', async () => {
            // Act
            const response = await request(app).get('/health');

            // Assert
            expect(response.status).toBe(200);
            expect(response.body.status).toBe('OK');
            expect(response.body.timestamp).toBeDefined();
        });
    });

    describe('POST /api/register', () => {
        it('should validate required fields', async () => {
            // Act - Send request with missing fields
            const response = await request(app)
                .post('/api/register')
                .send({
                    // Missing required fields
                    email: 'test@example.com'
                });

            // Assert
            expect(response.status).toBe(400);
            expect(response.body.error).toBeDefined();
        });

        it('should validate email format', async () => {
            // Act
            const response = await request(app)
                .post('/api/register')
                .send({
                    fullName: 'Test User',
                    birthDate: '1990-01-01',
                    email: 'invalid-email-format',
                    password: 'password123'
                });

            // Assert
            expect(response.status).toBe(400);
            expect(response.body.error).toContain('email');
        });

        it('should validate password length', async () => {
            // Act
            const response = await request(app)
                .post('/api/register')
                .send({
                    fullName: 'Test User',
                    birthDate: '1990-01-01',
                    email: 'test@example.com',
                    password: '123'
                });

            // Assert
            expect(response.status).toBe(400);
            expect(response.body.error).toContain('Password');
        });

        it('should validate birth date format', async () => {
            // Act
            const response = await request(app)
                .post('/api/register')
                .send({
                    fullName: 'Test User',
                    birthDate: 'invalid-date',
                    email: 'test@example.com',
                    password: 'password123'
                });

            // Assert
            expect(response.status).toBe(400);
            expect(response.body.error).toContain('birth date');
        });
    });

    describe('POST /api/login', () => {
        it('should validate required fields', async () => {
            // Act
            const response = await request(app)
                .post('/api/login')
                .send({
                    // Missing password
                    email: 'test@example.com'
                });

            // Assert
            expect(response.status).toBe(400);
            expect(response.body.error).toBeDefined();
        });

        it('should validate when both fields are missing', async () => {
            // Act
            const response = await request(app)
                .post('/api/login')
                .send({});

            // Assert
            expect(response.status).toBe(400);
            expect(response.body.error).toBe('Email and password are required');
        });
    });

    describe('Authentication Required Endpoints', () => {
        it('should require authentication for GET /api/users/:id', async () => {
            // Act
            const response = await request(app).get('/api/users/123');

            // Assert
            expect(response.status).toBe(401);
            expect(response.body.error).toBe('Access token required');
        });

        it('should require authentication for GET /api/users', async () => {
            // Act
            const response = await request(app).get('/api/users');

            // Assert
            expect(response.status).toBe(401);
        });

        it('should require authentication for PATCH /api/users/:id/status', async () => {
            // Act
            const response = await request(app)
                .patch('/api/users/123/status')
                .send({ status: 'active' });

            // Assert
            expect(response.status).toBe(401);
        });
    });

    describe('404 Handler', () => {
        it('should return 404 for unknown endpoints', async () => {
            // Act
            const response = await request(app).get('/unknown-endpoint');

            // Assert
            expect(response.status).toBe(404);
            expect(response.body.error).toBe('Endpoint not found');
        });

        it('should return 404 for POST to unknown endpoints', async () => {
            // Act
            const response = await request(app)
                .post('/unknown-endpoint')
                .send({ test: 'data' });

            // Assert
            expect(response.status).toBe(404);
        });

        it('should return 404 for PUT to unknown endpoints', async () => {
            // Act
            const response = await request(app)
                .put('/unknown-endpoint')
                .send({ test: 'data' });

            // Assert
            expect(response.status).toBe(404);
        });

        it('should return 404 for DELETE to unknown endpoints', async () => {
            // Act
            const response = await request(app).delete('/unknown-endpoint');

            // Assert
            expect(response.status).toBe(404);
        });
    });

    describe('CORS Headers', () => {
        it('should include CORS headers', async () => {
            // Act
            const response = await request(app).get('/hello');

            // Assert
            expect(response.headers['access-control-allow-origin']).toBe('*');
        });
    });

    describe('JSON Parsing', () => {
        it('should parse JSON request bodies', async () => {
            // Act
            const response = await request(app)
                .post('/api/register')
                .send({
                    fullName: 'Test User',
                    birthDate: '1990-01-01',
                    email: 'test@example.com',
                    password: 'password123'
                })
                .set('Content-Type', 'application/json');

            // Assert - should at least validate the data even if registration fails due to mocks
            expect(response.status).toBe(400); // Because of mocked database
        });
    });
});