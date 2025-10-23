import express from 'express';
import cors from 'cors';
import { UserController } from './controllers/userController';
import { authenticateToken, requireAdmin } from './middleware/auth';
import { validateUserRegistration, validateUserLogin } from './middleware/validation';
import { AuthRequest } from './dtos/userDtos';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const userController = new UserController();

// Public routes
app.get('/hello', (req, res) => {
    res.json({
        message: 'Hello World!',
        timestamp: new Date().toISOString(),
        service: 'User Service API',
    });
});

app.post('/api/register', validateUserRegistration, (req, res) => {
    userController.register(req as AuthRequest, res);
});

app.post('/api/login', validateUserLogin, (req, res) => {
    userController.login(req as AuthRequest, res);
});

// Protected routes
app.get('/api/users/:id', authenticateToken, (req, res) => {
    userController.getUserById(req as AuthRequest, res);
});

app.get('/api/users', authenticateToken, requireAdmin, (req, res) => {
    userController.getAllUsers(req as AuthRequest, res);
});

app.patch('/api/users/:id/status', authenticateToken, (req, res) => {
    userController.updateUserStatus(req as AuthRequest, res);
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((error: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('Unhandled error:', error);
    res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});
//todo: add error handler
export default app;