import { Response } from 'express';
import { UserService } from '../services/userService';
import { AuthRequest } from '../dtos/userDtos';
import {UserRole} from "../entities/User";

const userService = new UserService();

export class UserController {
  async register(req: AuthRequest, res: Response): Promise<void> {
    try {
      const result = await userService.register(req.body);
      res.status(201).json({
        message: 'User registered successfully',
        user: result
      });
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  }

  async login(req: AuthRequest, res: Response): Promise<void> {
    try {
      const result = await userService.login(req.body);
      res.json({
        message: 'Login successful',
        ...result
      });
    } catch (error) {
      res.status(401).json({ error: (error as Error).message });
    }
  }

  async getUserById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.params.id;

      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const requestingUserId = req.user.id;
      const requestingUserRole = req.user.role;

      const user = await userService.getUserById(userId, requestingUserId, requestingUserRole);

      if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json({ user });
    } catch (error) {
      res.status(403).json({ error: (error as Error).message });
    }
  }

  async getAllUsers(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const requestingUserRole = req.user.role;
      const users = await userService.getAllUsers(requestingUserRole);
      res.json({ users });
    } catch (error) {
      res.status(403).json({ error: (error as Error).message });
    }
  }

  async updateUserStatus(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.params.id;
      const { status } = req.body;

      if (!req.user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
      }

      const requestingUserId = req.user.id;
      const requestingUserRole = req.user.role;

      const updatedUser = await userService.updateUserStatus(
          userId,
          { status },
          requestingUserId,
          requestingUserRole
      );

      if (!updatedUser) {
        res.status(404).json({ error: 'User not found' });
        return;
      }

      res.json({
        message: 'User status updated successfully',
        user: updatedUser
      });
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  }
}