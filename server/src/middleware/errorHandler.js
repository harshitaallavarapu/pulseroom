// Express recognises an error handler by its FOUR parameters — keep `next` even if unused
export const errorHandler = (err, req, res, next) => {
  // MongoDB duplicate key (e.g. the same email registered twice)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue ?? {})[0] ?? 'value';
    return res.status(409).json({ message: `That ${field} is already in use` });
  }

  const status = err.statusCode || 500;

  if (status === 500) console.error(err);

  res.status(status).json({
    message: status === 500 ? 'Something went wrong' : err.message,
  });
};