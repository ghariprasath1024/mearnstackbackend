let jwt = require("jsonwebtoken");
let userModel = require("../Model/userSchema");
const authMiddleware = async (req, res, next) => {
  const authorization = req.headers.authorization || "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return res.status(401).json({ message: "Authentication required." });
  }

  try {
    const decoded = jwt.verify(match[1], process.env.JWT_SECRET);
    req.user = await userModel.findById(decoded.id);
    if (!req.user) {
      return res.status(401).json({ message: "User not found." });
    }
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
};
const adminMiddleware = async (req, res, next) => {
  if (req.user && req.user.isAdmin === true) {
    return next();
  }
  return res.status(403).json({ message: "Admin access required." });
};

module.exports = { authMiddleware, adminMiddleware };
