import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config/env';
import {
  BadRequestError,
  ConflictError,
  UnauthorizedError,
} from '../errors/AppError';
import { IUserRepository } from '../repositories/user.repository';
import { AuthPayload, PublicUser, User, UserRole } from '../types/models';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthResult {
  token: string;
  user: PublicUser;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Strips sensitive fields before sending a user object to clients.
 */
function toPublicUser(user: User): PublicUser {
  const { passwordHash: _ignored, ...publicUser } = user;
  return publicUser;
}

/**
 * Encapsulates registration, credential verification, and JWT issuance.
 */
export class AuthService {
  constructor(private readonly userRepository: IUserRepository) {}

  async register(
    input: RegisterInput,
    role: UserRole = 'user'
  ): Promise<AuthResult> {
    const name = typeof input.name === 'string' ? input.name.trim() : '';
    const email =
      typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input.password === 'string' ? input.password : '';

    if (!name) {
      throw new BadRequestError('Name is required');
    }
    if (!EMAIL_PATTERN.test(email)) {
      throw new BadRequestError('A valid email address is required');
    }
    if (password.length < 6) {
      throw new BadRequestError('Password must be at least 6 characters long');
    }

    const existing = this.userRepository.findByEmail(email);
    if (existing) {
      throw new ConflictError('A user with this email already exists');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = this.userRepository.create({
      id: crypto.randomUUID(),
      name,
      email,
      passwordHash,
      role,
      createdAt: new Date().toISOString(),
    });

    return {
      token: this.signToken(created),
      user: toPublicUser(created),
    };
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const email =
      typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input.password === 'string' ? input.password : '';

    if (!email || !password) {
      throw new BadRequestError('Email and password are required');
    }

    const user = this.userRepository.findByEmail(email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedError('Invalid email or password');
    }

    return {
      token: this.signToken(user),
      user: toPublicUser(user),
    };
  }

  private signToken(user: User): string {
    const payload: AuthPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    return jwt.sign(payload, config.jwtSecret, {
      expiresIn: config.jwtExpiresIn as jwt.SignOptions['expiresIn'],
    });
  }
}

