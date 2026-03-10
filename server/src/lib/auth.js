import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const JWT_SECRET = process.env.JWT_SECRET || 'demo-secret-change-in-production';
const TOKEN_TTL = process.env.JWT_TTL || '8h';

export const signAuthToken = (user) =>
  jwt.sign(
    {
      sub: user.id,
      role: user.role,
      name: user.name,
      email: user.email
    },
    JWT_SECRET,
    { expiresIn: TOKEN_TTL }
  );

export const verifyAuthToken = (token) => jwt.verify(token, JWT_SECRET);

export const hashPassword = async (password) => bcrypt.hash(password, 10);

export const comparePassword = async (password, hash) => bcrypt.compare(password, hash);
