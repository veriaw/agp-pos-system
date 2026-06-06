const authorizeRole = (...requiredRole) => {
  return (req, res, next) => {
    if (!req.user || !requiredRole.includes(req.user.role)) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }
    next();
  };
};

export default authorizeRole;