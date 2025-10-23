import { UserRepository } from '../repositories/userRepository';
import { User, UserRole, UserStatus } from '../entities/User';
import { CreateUserDto, LoginUserDto, UpdateUserStatusDto } from '../dtos/userDtos';
import { hashPassword, comparePassword } from '../utils/passwordUtils';
import * as jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export interface TokenPayload {
    id: string;
    email: string;
    role: UserRole;
    status: string;
}

export class UserService {
    private userRepository: UserRepository;

    constructor() {
        this.userRepository = new UserRepository();
    }

    async register(userData: CreateUserDto): Promise<Omit<User, 'password'> & { token: string }> {
        const existingUser = await this.userRepository.findByEmail(userData.email);
        if (existingUser) {
            throw new Error('User with this email already exists');
        }

        const hashedPassword = await hashPassword(userData.password);

        const user = await this.userRepository.create({
            ...userData,
            password: hashedPassword,
            role: userData.role as UserRole || UserRole.USER,
            birthDate: new Date(userData.birthDate)
        });

        const token = this.generateToken(user);

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password, ...userWithoutPassword } = user;
        return { ...userWithoutPassword, token };
    }

    async login(loginData: LoginUserDto): Promise<{ user: Omit<User, 'password'>; token: string }> {
        const user = await this.userRepository.findByEmail(loginData.email);
        if (!user) {
            throw new Error('Invalid email or password');
        }

        if (user.status === UserStatus.BLOCKED) {
            throw new Error('User account is blocked');
        }

        const isPasswordValid = await comparePassword(loginData.password, user.password);
        if (!isPasswordValid) {
            throw new Error('Invalid email or password');
        }

        const token = this.generateToken(user);

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password, ...userWithoutPassword } = user;
        return { user: userWithoutPassword, token };
    }

    async getUserById(id: string, requestingUserId: string, requestingUserRole: string): Promise<Omit<User, 'password'> | null> {
        if (requestingUserRole !== UserRole.ADMIN && requestingUserId !== id) {
            throw new Error('Access denied');
        }

        const user = await this.userRepository.findById(id);
        if (!user) {
            return null;
        }

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
    }

    async getAllUsers(requestingUserRole: string): Promise<Omit<User, 'password'>[]> {
        if (requestingUserRole !== UserRole.ADMIN) {
            throw new Error('Access denied');
        }

        const users = await this.userRepository.findAll();
        return users.map(user => {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { password, ...userWithoutPassword } = user;
            return userWithoutPassword;
        });
    }

    async updateUserStatus(
        id: string,
        statusData: UpdateUserStatusDto,
        requestingUserId: string,
        requestingUserRole: string
    ): Promise<Omit<User, 'password'> | null> {
        if (requestingUserRole !== UserRole.ADMIN && requestingUserId !== id) {
            throw new Error('Access denied');
        }

        const status = statusData.status as UserStatus;
        if (!Object.values(UserStatus).includes(status)) {
            throw new Error('Invalid status');
        }

        const updatedUser = await this.userRepository.updateStatus(id, status);
        if (!updatedUser) {
            return null;
        }

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password, ...userWithoutPassword } = updatedUser;
        return userWithoutPassword;
    }

    private generateToken(user: User): string {
        const payload: TokenPayload = {
            id: user.id,
            email: user.email,
            role: user.role,
            status: user.status
        };

        return jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' });
    }

    verifyToken(token: string): TokenPayload {
        try {
            return jwt.verify(token, JWT_SECRET) as TokenPayload;
        } catch (error) {
            throw new Error('Invalid token');
        }
    }
}