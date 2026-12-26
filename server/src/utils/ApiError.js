// An expected error with an HTTP status code, e.g. 400, 401, 404, 409.
// Throw it anywhere: throw new ApiError(409, 'Email is already registered');
export class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);            // sets err.message
    this.statusCode = statusCode;
  }
}