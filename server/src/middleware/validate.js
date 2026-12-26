import { ApiError } from '../utils/ApiError.js';

// Usage in a route:  router.post('/register', validate(registerSchema), controller)
export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});

  if (!result.success) {
    // Send the first problem as a clear message, e.g. "Please enter a valid email"
    const message = result.error.issues[0]?.message ?? 'Invalid input';
    return next(new ApiError(400, message));
  }

  // Replace the body with the CLEAN data (trimmed, lowercased, no extra fields)
  req.body = result.data;
  next();
};