import { jwtVerify, SignJWT } from 'jose';


function getSecretKey(): Uint8Array {
  const rawJwtSecret = process.env.JWT_SECRET;
  if (!rawJwtSecret && process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET environment variable is required in production');
  }
  return new TextEncoder().encode(rawJwtSecret || '');
}

export interface UserJwtPayload {
  jti: string;
  iat: number;
  exp: number;
  email: string;
  id: string; // Added id
  role: 'user' | 'admin' | 'sales';
}

export async function signToken(email: string, role: 'user' | 'admin' | 'sales', id: string): Promise<string> {
  const token = await new SignJWT({ email, role, id })
    .setProtectedHeader({ alg: 'HS256' })
    .setJti(Math.random().toString(36).substr(2, 9))
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSecretKey());

  return token;
}

export async function verifyToken(token: string): Promise<UserJwtPayload> {
  try {
    const verified = await jwtVerify(token, getSecretKey());
    return verified.payload as unknown as UserJwtPayload;
  } catch (error) {
    throw new Error('Invalid token');
  }
}