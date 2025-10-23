import { Request } from 'express';

export interface CreateUserDto {
    fullName: string;
    birthDate: string;
    email: string;
    password: string;
    role?: string;
}

export interface LoginUserDto {
    email: string;
    password: string;
}

export interface UpdateUserStatusDto {
    status: string;
}

export interface UserPayload {
    id: string;
    email: string;
    role: string;
    status: string;
}

export interface AuthRequest extends Request {
    user?: UserPayload;
}