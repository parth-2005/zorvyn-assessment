import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/database';
import { env } from '../config/env';
import { RegisterInput, LoginInput } from '../validators/auth.validator';

/**
 * Register a new user.
 * Hashes password and creates user with default VIEWER role.
 */
export const register = async (data: RegisterInput) => {
  // Check if email already exists
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existingUser) {
    throw { status: 409, message: 'A user with this email already exists.' };
  }

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(data.password, salt);

  // Create user
  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashedPassword,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
    },
  });

  // Generate token
  const token = generateToken(user.id, user.role);

  return { user, token };
};

/**
 * Login with email and password.
 * Verifies credentials and returns JWT.
 */
export const login = async (data: LoginInput) => {
  // Find user by email
  const user = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (!user) {
    throw { status: 401, message: 'Invalid email or password.' };
  }

  // Check if user is active
  if (user.status === 'INACTIVE') {
    throw { status: 403, message: 'Account is deactivated. Contact an administrator.' };
  }

  // Verify password
  const isValidPassword = await bcrypt.compare(data.password, user.password);

  if (!isValidPassword) {
    throw { status: 401, message: 'Invalid email or password.' };
  }

  // Generate token
  const token = generateToken(user.id, user.role);

  // Return user without password
  const { password: _, ...userWithoutPassword } = user;
  return { user: userWithoutPassword, token };
};

/**
 * Get current user info by ID.
 */
export const getMe = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw { status: 404, message: 'User not found.' };
  }

  return user;
};

/**
 * Generate a JWT token.
 */
const generateToken = (id: string, role: string): string => {
  return jwt.sign({ id, role }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as any,
  });
};
