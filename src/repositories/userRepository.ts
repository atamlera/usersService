import { AppDataSource } from '../config/database';
import { User, UserStatus } from '../entities/User';
import { Repository } from 'typeorm';

export class UserRepository {
    private repository: Repository<User>;

    constructor() {
        this.repository = AppDataSource.getRepository(User);
    }

    async findByEmail(email: string): Promise<User | null> {
        return await this.repository.findOne({ where: { email } });
    }

    async findById(id: string): Promise<User | null> {
        return await this.repository.findOne({ where: { id } });
    }

    async findAll(): Promise<User[]> {
        return await this.repository.find();
    }

    async create(userData: Partial<User>): Promise<User> {
        const user = new User(userData);
        return await this.repository.save(user);
    }

    async update(id: string, userData: Partial<User>): Promise<User | null> {
        await this.repository.update(id, userData);
        return await this.findById(id);
    }

    async updateStatus(id: string, status: UserStatus): Promise<User | null> {
        await this.repository.update(id, { status });
        return await this.findById(id);
    }
}