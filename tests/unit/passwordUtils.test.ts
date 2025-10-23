import { hashPassword, comparePassword } from '../../src/utils/passwordUtils';
import bcrypt from 'bcryptjs';

// Mock bcrypt
jest.mock('bcryptjs');

describe('Password Utils', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('hashPassword', () => {
        it('should hash password successfully', async () => {
            // Arrange
            const password = 'password123';
            const hashedPassword = 'hashedPassword123';
            (bcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);

            // Act
            const result = await hashPassword(password);

            // Assert
            expect(bcrypt.hash).toHaveBeenCalledWith(password, 12);
            expect(result).toBe(hashedPassword);
        });

        it('should handle hashing error', async () => {
            // Arrange
            const password = 'password123';
            (bcrypt.hash as jest.Mock).mockRejectedValue(new Error('Hashing error'));

            // Act & Assert
            await expect(hashPassword(password)).rejects.toThrow('Hashing error');
        });
    });

    describe('comparePassword', () => {
        it('should return true for matching passwords', async () => {
            // Arrange
            const password = 'password123';
            const hashedPassword = 'hashedPassword123';
            (bcrypt.compare as jest.Mock).mockResolvedValue(true);

            // Act
            const result = await comparePassword(password, hashedPassword);

            // Assert
            expect(bcrypt.compare).toHaveBeenCalledWith(password, hashedPassword);
            expect(result).toBe(true);
        });

        it('should return false for non-matching passwords', async () => {
            // Arrange
            const password = 'wrongpassword';
            const hashedPassword = 'hashedPassword123';
            (bcrypt.compare as jest.Mock).mockResolvedValue(false);

            // Act
            const result = await comparePassword(password, hashedPassword);

            // Assert
            expect(result).toBe(false);
        });
    });
});