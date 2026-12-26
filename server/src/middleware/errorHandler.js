// Express recognises an error handler by its FOUR parameters — keep `next` even if unused
export const errorHandler = (err, req, res, next) => {
  const status = err.statusCode || 500;

  if (status === 500) console.error(err);

  res.status(status).json({
    message: status === 500 ? 'Something went wrong' : err.message,
  });
};