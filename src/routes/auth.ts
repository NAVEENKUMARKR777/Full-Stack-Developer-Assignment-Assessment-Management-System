import { Router, Request, Response } from 'express';
import { userStore } from '../models/User';
import { generateToken, validateRegistration, validateLogin } from '../middleware/auth';

const router = Router();

// Register new user
router.post('/register', validateRegistration, async (req: Request, res: Response) => {
  try {
    const { email, password, firstName, lastName } = req.body;

    const user = await userStore.createUser({
      email,
      password,
      firstName,
      lastName
    });

    // Generate token
    const token = generateToken(user);

    // Return user data (without password) and token
    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        createdAt: user.createdAt
      },
      token
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'User with this email already exists') {
      res.status(409).json({ error: error.message });
    } else {
      console.error('Registration error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
});

// Login user
router.post('/login', validateLogin, async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await userStore.findUserByEmail(email);
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    // Validate password
    const isValidPassword = await userStore.validatePassword(user, password);
    if (!isValidPassword) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    // Generate token
    const token = generateToken(user);

    // Return user data (without password) and token
    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        createdAt: user.createdAt
      },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get current user profile (protected route)
router.get('/profile', async (req: Request, res: Response) => {
  try {
    // This would typically use the authenticateToken middleware
    // For now, we'll check the Authorization header manually
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      res.status(401).json({ error: 'Access token required' });
      return;
    }

    // Verify token and get user
    const { verifyToken } = await import('../middleware/auth');
    const payload = verifyToken(token);
    
    if (!payload) {
      res.status(403).json({ error: 'Invalid or expired token' });
      return;
    }

    const user = await userStore.findUserById(payload.userId);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Logout (client-side token removal)
router.post('/logout', (req: Request, res: Response) => {
  res.json({ message: 'Logout successful' });
});

export default router;
