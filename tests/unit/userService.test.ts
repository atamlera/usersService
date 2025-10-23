import { UserService } from '../../src/services/userService';
import { UserRepository } from '../../src/repositories/userRepository';
import { User, UserRole, UserStatus } from '../../src/entities/User';
import { hashPassword, comparePassword } from '../../src/utils/passwordUtils';
import jwt from 'jsonwebtoken';

// Mock dependencies
jest.mock('../../src/repositories/userRepository');
jest.mock('../../src/utils/passwordUtils');
jest.mock('jsonwebtoken');

describe('UserService - Unit Tests', () => {
    let userService: UserService;
    let mockUserRepository: jest.Mocked<UserRepository>;

    const mockUser: User = new User({
        id: '123e4567-e89b-12d3-a456-426614174000',
        fullName: 'John Doe',
        birthDate: new Date('1990-01-01'),
        email: 'john@example.com',
        password: 'hashedPassword123',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
        createdAt: new Date(),
        updatedAt: new Date()
    });

    beforeEach(() => {
        // Clear all mocks
        jest.clearAllMocks();

        // Create fresh instances
        mockUserRepository = new UserRepository() as jest.Mocked<UserRepository>;
        userService = new UserService();

        // Replace repository with mock
        (userService as any).userRepository = mockUserRepository;
    });

    describe('register', () => {
        it('should successfully register a new user', async () => {
            // Arrange
            const userData = {
                fullName: 'John Doe',
                birthDate: '1990-01-01',
                email: 'john@example.com',
                password: 'password123'
            };

            (mockUserRepository.findByEmail as jest.Mock).mockResolvedValue(null);
            (hashPassword as jest.Mock).mockResolvedValue('hashedPassword123');
            (mockUserRepository.create as jest.Mock).mockResolvedValue(mockUser);
            (jwt.sign as jest.Mock).mockReturnValue('mock-jwt-token');

            // Act
            const result = await userService.register(userData);

            // Assert
            expect(mockUserRepository.findByEmail).toHaveBeenCalledWith('john@example.com');
            expect(hashPassword).toHaveBeenCalledWith('password123');
            expect(mockUserRepository.create).toHaveBeenCalled();
            expect(result).toHaveProperty('token', 'mock-jwt-token');
            expect(result.email).toBe('john@example.com');
            // Check that password is not in the result using type-safe approach
            expect('password' in result).toBe(false);
        });
    });

    describe('login', () => {
        it('should successfully login with valid credentials', async () => {
            // Arrange
            const loginData = {
                email: 'john@example.com',
                password: 'password123'
            };

            (mockUserRepository.findByEmail as jest.Mock).mockResolvedValue(mockUser);
            (comparePassword as jest.Mock).mockResolvedValue(true);
            (jwt.sign as jest.Mock).mockReturnValue('mock-jwt-token');

            // Act
            const result = await userService.login(loginData);

            // Assert
            expect(mockUserRepository.findByEmail).toHaveBeenCalledWith('john@example.com');
            expect(comparePassword).toHaveBeenCalledWith('password123', 'hashedPassword123');
            expect(result).toHaveProperty('token', 'mock-jwt-token');
            expect(result.user.email).toBe('john@example.com');
            // Check that password is not in the user object
            expect('password' in result.user).toBe(false);
        });
    });

    describe('getUserById', () => {
        it('should return user when admin requests', async () => {
            // Arrange
            const userId = 'user-id';
            const adminId = 'admin-id';

            (mockUserRepository.findById as jest.Mock).mockResolvedValue(mockUser);

            // Act
            const result = await userService.getUserById(userId, adminId, UserRole.ADMIN);

            // Assert
            expect(mockUserRepository.findById).toHaveBeenCalledWith(userId);
            expect(result).toBeDefined();
            // Check that password is not in the result
            if (result) {
                expect('password' in result).toBe(false);
            }
        });
    });

    describe('getAllUsers', () => {
        it('should return all users for admin', async () => {
            // Arrange
            const users = [
                mockUser,
                new User({ ...mockUser, id: 'user2', email: 'user2@example.com' })
            ];
            (mockUserRepository.findAll as jest.Mock).mockResolvedValue(users);

            // Act
            const result = await userService.getAllUsers(UserRole.ADMIN);

            // Assert
            expect(result).toHaveLength(2);
            result.forEach(user => {
                // Type-safe way to check that password field is not present
                expect('password' in user).toBe(false);
                // Verify other fields are present
                expect(user.id).toBeDefined();
                expect(user.email).toBeDefined();
                expect(user.fullName).toBeDefined();
            });
        });

        it('should throw error for non-admin user', async () => {
            // Act & Assert
            await expect(userService.getAllUsers(UserRole.USER))
                .rejects
                .toThrow('Access denied');
        });

        it('should return empty array when no users exist', async () => {
            // Arrange
            (mockUserRepository.findAll as jest.Mock).mockResolvedValue([]);

            // Act
            const result = await userService.getAllUsers(UserRole.ADMIN);

            // Assert
            expect(result).toHaveLength(0);
        });

        it('should return users without password field', async () => {
            // Arrange
            const userWithPassword = new User({
                id: 'user-id',
                fullName: 'Test User',
                birthDate: new Date('1990-01-01'),
                email: 'test@example.com',
                password: 'secret-password',
                role: UserRole.USER,
                status: UserStatus.ACTIVE
            });

            (mockUserRepository.findAll as jest.Mock).mockResolvedValue([userWithPassword]);

            // Act
            const result = await userService.getAllUsers(UserRole.ADMIN);

            // Assert
            expect(result).toHaveLength(1);
            const returnedUser = result[0];

            // Check that essential fields are present
            expect(returnedUser.id).toBe('user-id');
            expect(returnedUser.email).toBe('test@example.com');
            expect(returnedUser.fullName).toBe('Test User');

            // Check that password is definitely not in the result
            expect('password' in returnedUser).toBe(false);

            // Alternative way to check - the result should not have password property
            expect(Object.keys(returnedUser)).not.toContain('password');
        });
    });

    describe('updateUserStatus', () => {
        it('should update status when admin requests', async () => {
            // Arrange
            const userId = 'user-id';
            const adminId = 'admin-id';
            const statusData = { status: 'blocked' };
            const updatedUser = new User({ ...mockUser, status: UserStatus.BLOCKED });

            (mockUserRepository.updateStatus as jest.Mock).mockResolvedValue(updatedUser);

            // Act
            const result = await userService.updateUserStatus(userId, statusData, adminId, UserRole.ADMIN);

            // Assert
            expect(mockUserRepository.updateStatus).toHaveBeenCalledWith(userId, UserStatus.BLOCKED);
            expect(result?.status).toBe(UserStatus.BLOCKED);
            // Check that password is not in the result
            if (result) {
                expect('password' in result).toBe(false);
            }
        });
    });

    // Добавим специальный тест для проверки удаления password
    describe('password removal', () => {
        it('should always remove password from returned user objects', async () => {
            // Arrange
            const userWithPassword = new User({
                id: 'test-id',
                fullName: 'Test User',
                birthDate: new Date('1990-01-01'),
                email: 'test@example.com',
                password: 'very-secret-password',
                role: UserRole.USER,
                status: UserStatus.ACTIVE
            });

            // Test register
            (mockUserRepository.findByEmail as jest.Mock).mockResolvedValue(null);
            (hashPassword as jest.Mock).mockResolvedValue('hashed');
            (mockUserRepository.create as jest.Mock).mockResolvedValue(userWithPassword);
            (jwt.sign as jest.Mock).mockReturnValue('token');

            const registeredUser = await userService.register({
                fullName: 'Test User',
                birthDate: '1990-01-01',
                email: 'test@example.com',
                password: 'password123'
            });
            expect('password' in registeredUser).toBe(false);

            // Test login
            (mockUserRepository.findByEmail as jest.Mock).mockResolvedValue(userWithPassword);
            (comparePassword as jest.Mock).mockResolvedValue(true);

            const loggedInUser = await userService.login({
                email: 'test@example.com',
                password: 'password123'
            });
            expect('password' in loggedInUser.user).toBe(false);

            // Test getUserById
            (mockUserRepository.findById as jest.Mock).mockResolvedValue(userWithPassword);
            const foundUser = await userService.getUserById('test-id', 'test-id', UserRole.USER);
            if (foundUser) {
                expect('password' in foundUser).toBe(false);
            }

            // Test getAllUsers
            (mockUserRepository.findAll as jest.Mock).mockResolvedValue([userWithPassword]);
            const allUsers = await userService.getAllUsers(UserRole.ADMIN);
            allUsers.forEach(user => {
                expect('password' in user).toBe(false);
            });

            // Test updateUserStatus
            (mockUserRepository.updateStatus as jest.Mock).mockResolvedValue(userWithPassword);
            const updatedUser = await userService.updateUserStatus(
                'test-id',
                { status: 'active' },
                'test-id',
                UserRole.USER
            );
            if (updatedUser) {
                expect('password' in updatedUser).toBe(false);
            }
        });
    });
});