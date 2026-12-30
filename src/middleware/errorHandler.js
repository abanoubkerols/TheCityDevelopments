function errorHandler(err, _req, res, _next) {
  console.error('[API Error]', err);
  const status = err.statusCode || 500;
  res.status(status).json({
    error: err.message || 'حدث خطأ غير متوقع في الخادم.'
  });
}

module.exports = errorHandler;
