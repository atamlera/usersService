import { Request, Response } from 'express';
import { validateUserRegistration, validateUserLogin } from '../../src/middleware/validation';

describe('Validation Middleware', () => {
    let mockRequest: Partial<Request>;
    let mockResponse: Partial<Response>;
    let nextFunction: jest.Mock;

    beforeEach(() => {
        mockRequest = {};
        mockResponse = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
        nextFunction = jest.fn();
    });

    describe('validateUserRegistration', () => {
        it('should call next for valid registration data', () => {
            // Arrange
            mockRequest.body = {
                fullName: 'John Doe',
                birthDate: '1990-01-01',
                email: 'john@example.com',
                password: 'password123'
            };

            // Act
            validateUserRegistration(mockRequest as Request, mockResponse as Response, nextFunction);

            // Assert
            expect(nextFunction).toHaveBeenCalled();
            expect(mockResponse.status).not.toHaveBeenCalled();
        });

        it('should return 400 for missing fullName', () => {
            // Arrange
            mockRequest.body = {
                birthDate: '1990-01-01',
                email: 'john@example.com',
                password: 'password123'
            };

            // Act
            validateUserRegistration(mockRequest as Request, mockResponse as Response, nextFunction);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith({ error: 'All fields are required' });
        });

        it('should return 400 for invalid email', () => {
            // Arrange
            mockRequest.body = {
                fullName: 'John Doe',
                birthDate: '1990-01-01',
                email: 'invalid-email',
                password: 'password123'
            };

            // Act
            validateUserRegistration(mockRequest as Request, mockResponse as Response, nextFunction);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Invalid email format' });
        });

        it('should return 400 for short password', () => {
            // Arrange
            mockRequest.body = {
                fullName: 'John Doe',
                birthDate: '1990-01-01',
                email: 'john@example.com',
                password: '123'
            };

            // Act
            validateUserRegistration(mockRequest as Request, mockResponse as Response, nextFunction);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Password must be at least 6 characters long' });
        });

        it('should return 400 for invalid birth date', () => {
            // Arrange
            mockRequest.body = {
                fullName: 'John Doe',
                birthDate: 'invalid-date',
                email: 'john@example.com',
                password: 'password123'
            };

            // Act
            validateUserRegistration(mockRequest as Request, mockResponse as Response, nextFunction);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Invalid birth date' });
        });
    });

    describe('validateUserLogin', () => {
        it('should call next for valid login data', () => {
            // Arrange
            mockRequest.body = {
                email: 'john@example.com',
                password: 'password123'
            };

            // Act
            validateUserLogin(mockRequest as Request, mockResponse as Response, nextFunction);

            // Assert
            expect(nextFunction).toHaveBeenCalled();
        });

        it('should return 400 for missing email', () => {
            // Arrange
            mockRequest.body = {
                password: 'password123'
            };

            // Act
            validateUserLogin(mockRequest as Request, mockResponse as Response, nextFunction);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(400);
            expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Email and password are required' });
        });

        it('should return 400 for missing password', () => {
            // Arrange
            mockRequest.body = {
                email: 'john@example.com'
            };

            // Act
            validateUserLogin(mockRequest as Request, mockResponse as Response, nextFunction);

            // Assert
            expect(mockResponse.status).toHaveBeenCalledWith(400);
        });
    });
});