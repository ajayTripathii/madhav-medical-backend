export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
}

export function errorHandler(err, req, res, _next) {
  const status = err.statusCode || err.status || 500;
  const isProd = process.env.NODE_ENV === "production";

  // Safe structured server-side log: name/message/code only (no secrets, tokens or passwords).
  if (status >= 500 || !isProd) {
    console.error("[Error]", JSON.stringify({
      at: new Date().toISOString(),
      method: req.method,
      path: req.originalUrl,
      errorName: err.name || "Error",
      errorMessage: err.message,
      errorCode: err.code
    }));
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: Object.values(err.errors).map((e) => e.message).join(" ")
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid record identifier." });
  }

  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: "A record with this unique identifier already exists." });
  }

  return res.status(status).json({
    success: false,
    message: status >= 500 && isProd ? "Internal server error." : err.message || "Request failed."
  });
}
