import { SignJWT, jwtVerify, JWTPayload } from 'jose'

const secretKey = process.env.JWT_SECRET || 'fallback-secret-change-me'
const encodedSecret = new TextEncoder().encode(secretKey)

export interface TokenPayload {
  userId: string
  email: string
  role: string
}

export async function createAccessToken(payload: TokenPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(process.env.JWT_EXPIRES_IN || '7d')
    .sign(encodedSecret)
}

export async function createRefreshToken(payload: TokenPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(process.env.REFRESH_TOKEN_EXPIRES_IN || '30d')
    .sign(encodedSecret)
}

export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, encodedSecret)
    return payload
  } catch {
    return null
  }
}

export async function verifyRefreshToken(token: string): Promise<TokenPayload | null> {
  const payload = await verifyToken(token)
  if (!payload) return null
  
  return {
    userId: payload.userId as string,
    email: payload.email as string,
    role: payload.role as string,
  }
}