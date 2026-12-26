import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const AUTH_COOKIE = 'token';

// Create a signed token saying "this is user <id>", valid for JWT_EXPIRES_IN (e.g. 7d)
export const signToken = (userId) =>
  jwt.sign({ sub: String(userId) }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });

// Check a token. Returns its payload, or THROWS if it's fake, changed, or expired
export const verifyToken = (token) => jwt.verify(token, env.JWT_SECRET);

// The same options must be used to set AND to clear the cookie
const cookieOptions = {
  httpOnly: true,                          // browser JavaScript can't read it (XSS protection)
  secure: env.NODE_ENV === 'production',   // HTTPS-only in production
  sameSite: 'lax',                         // not sent on cross-site POSTs (CSRF protection)
  path: '/',
};

export const setAuthCookie = (res, token) => {
  // Make the cookie expire at exactly the same moment as the token inside it
  const { exp } = jwt.decode(token);
  res.cookie(AUTH_COOKIE, token, { ...cookieOptions, expires: new Date(exp * 1000) });
};

export const clearAuthCookie = (res) => {
  res.clearCookie(AUTH_COOKIE, cookieOptions);
};