import { Request, Response } from 'express';
import User from '../models/User';
import { generateToken } from '../utils/jwt';
import { sendSuccess, sendError } from '../utils/apiResponse';

// POST /api/auth/register
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      sendError(res, 'An account with this email already exists.', 409);
      return;
    }

    const user = await User.create({ name, email, password });
    const token = generateToken(user._id);

    sendSuccess(
      res,
      'Account created successfully.',
      {
        token,
        user: { id: user._id, name: user.name, email: user.email },
      },
      201
    );
  } catch (error) {
    sendError(res, 'Registration failed. Please try again.', 500, error);
  }
};

// POST /api/auth/login
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Explicitly select password (it's excluded by default in schema)
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      sendError(res, 'Invalid email or password.', 401);
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      sendError(res, 'Invalid email or password.', 401);
      return;
    }

    const token = generateToken(user._id);

    sendSuccess(res, 'Login successful.', {
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    sendError(res, 'Login failed. Please try again.', 500, error);
  }
};

// GET /api/auth/me
export const getMe = async (req: Request, res: Response): Promise<void> => {
  try {
    // user is attached by protect middleware
    const user = (req as Request & { user: typeof req; }).user as unknown as InstanceType<typeof User>;
    sendSuccess(res, 'User profile fetched.', {
      id: user._id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    });
  } catch (error) {
    sendError(res, 'Could not fetch profile.', 500, error);
  }
};
