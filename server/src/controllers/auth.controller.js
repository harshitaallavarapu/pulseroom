import { registerUser, loginUser } from '../services/auth.service.js';
import { signToken, setAuthCookie, clearAuthCookie } from '../utils/jwt.js';

// POST /api/auth/register
export const register = async (req, res) => {
  const user = await registerUser(req.body);   // req.body was already validated & cleaned
  setAuthCookie(res, signToken(user._id));     // log them in straight away
  res.status(201).json({ user });              // 201 = "Created"
};

// POST /api/auth/login
export const login = async (req, res) => {
  const user = await loginUser(req.body);
  setAuthCookie(res, signToken(user._id));
  res.json({ user });
};

// POST /api/auth/logout
export const logout = (req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Logged out' });
};

// GET /api/auth/me  — who is logged in? (requireAuth has already set req.user)
export const me = (req, res) => {
  res.json({ user: req.user });
};