'use server';

import { cookies } from 'next/headers';
import { AuthenticatedUser } from './types';

const SESSION_COOKIE_NAME = 'b2c_session';
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: 60 * 60 * 24 * 7, // 7 days
  path: '/',
};

export interface SessionData {
  user: AuthenticatedUser;
  accessToken: string;
  refreshToken: string;
}

export async function setSession(sessionData: SessionData) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, JSON.stringify(sessionData), COOKIE_OPTIONS);
}

export async function getSession(): Promise<SessionData | null> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME);
    
    if (!sessionCookie?.value) {
      return null;
    }

    return JSON.parse(sessionCookie.value) as SessionData;
  } catch (error) {
    console.error('Error parsing session cookie:', error);
    return null;
  }
}

export async function removeSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function updateSessionToken(accessToken: string, refreshToken: string) {
  const currentSession = await getSession();
  if (currentSession) {
    await setSession({
      ...currentSession,
      accessToken,
      refreshToken,
    });
  }
}
