import prisma from '../config/database';
import { UpdateUserInput, UpdateStatusInput } from '../validators/user.validator';

/**
 * List all users with pagination.
 */
export const listUsers = async (page: number = 1, limit: number = 10) => {
  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      skip,
      take: limit,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.count(),
  ]);

  return {
    users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get a single user by ID (excludes password).
 */
export const getUserById = async (id: string) => {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: { records: true },
      },
    },
  });

  if (!user) {
    throw { status: 404, message: 'User not found.' };
  }

  return user;
};

/**
 * Update a user (name, role).
 */
export const updateUser = async (id: string, data: UpdateUserInput) => {
  // Verify user exists
  const existingUser = await prisma.user.findUnique({ where: { id } });
  if (!existingUser) {
    throw { status: 404, message: 'User not found.' };
  }

  const user = await prisma.user.update({
    where: { id },
    data,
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

  return user;
};

/**
 * Toggle user status (activate / deactivate).
 */
export const updateStatus = async (id: string, data: UpdateStatusInput, requestingUserId: string) => {
  // Prevent admin from deactivating themselves
  if (id === requestingUserId) {
    throw { status: 400, message: 'You cannot change your own status.' };
  }

  // Verify user exists
  const existingUser = await prisma.user.findUnique({ where: { id } });
  if (!existingUser) {
    throw { status: 404, message: 'User not found.' };
  }

  const user = await prisma.user.update({
    where: { id },
    data: { status: data.status },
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

  return user;
};

/**
 * Delete a user.
 */
export const deleteUser = async (id: string, requestingUserId: string) => {
  // Prevent admin from deleting themselves
  if (id === requestingUserId) {
    throw { status: 400, message: 'You cannot delete your own account.' };
  }

  // Verify user exists
  const existingUser = await prisma.user.findUnique({ where: { id } });
  if (!existingUser) {
    throw { status: 404, message: 'User not found.' };
  }

  await prisma.user.delete({ where: { id } });

  return { message: 'User deleted successfully.' };
};
