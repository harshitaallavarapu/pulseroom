import { AUTH_COOKIE, verifyToken } from '../utils/jwt.js';
import { getUserById } from '../services/auth.service.js';
import { ApiError } from '../utils/ApiError.js';

// Put this in front of any route that only logged-in hosts may use
export const requireAuth = async (req, res, next) => {
  // 1. Is there a login cookie at all?
  const token = req.cookies?.[AUTH_COOKIE];
  if (!token) {
    throw new ApiError(401, 'Please log in');
  }

  // 2. Is the token genuine and not expired?
  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw new ApiError(401, 'Your session has expired. Please log in again');
  }

  // 3. Does that user still exist? Attach them to the request for later code
  req.user = await getUserById(payload.sub);
  next();
};