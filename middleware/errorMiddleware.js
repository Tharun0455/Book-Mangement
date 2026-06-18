// Global Error Handling Middleware
// This intercepts any unhandled errors in the Express application lifecycle and
// formats them as clean JSON objects rather than letting Express dump HTML stack traces 
// or stringifying objects as '[object Object]'.
const errorMiddleware = (err, req, res, next) => {
  console.error('Unhandled Error:', err);
  // If the status code was not set beforehand, default to 500 Internal Server Error
  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  res.status(statusCode).json({
    message: err.message || 'Internal Server Error',
    // Provide stack trace in development, hide in production
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};
module.exports = errorMiddleware;