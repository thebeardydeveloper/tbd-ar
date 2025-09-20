import { NextRequest } from 'next/server';
import { getUserByUsername } from '@/src/users/store';

export function isAuthenticated(request: NextRequest): boolean {
  const sessionCookie = request.cookies.get('admin_session');
  if (!sessionCookie) return false;

  // For now, we'll just check if the session cookie exists
  // In a real app, you'd validate the session token properly
  return true;
}

export function getAuthenticatedUser(request: NextRequest) {
  const sessionCookie = request.cookies.get('admin_session');
  if (!sessionCookie) return null;

  // In a simple implementation, the session value is the user ID
  // In production, you'd use proper JWT or session tokens
  return sessionCookie.value;
}