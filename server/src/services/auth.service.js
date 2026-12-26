import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

// Create a new host account
export const registerUser = async ({ name, email, password }) => {
  const alreadyExists = await User.exists({ email });
  if (alreadyExists) {
    throw new ApiError(409, 'Email is already registered');
  }

  // The password is hashed automatically by the pre('save') hook in User.js
  return User.create({ name, email, password });
};

// Check email + password; return the user if correct
export const loginUser = async ({ email, password }) => {
  // password has `select: false`, so we must ask for it explicitly here
  const user = await User.findOne({ email }).select('+password');

  // SAME message whether the email doesn't exist or the password is wrong
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  return user;
};

// Find the logged-in user from the id inside their token
export const getUserById = async (id) => {
  const user = await User.findById(id);
  if (!user) {
    throw new ApiError(401, 'Please log in again');
  }
  return user;
};