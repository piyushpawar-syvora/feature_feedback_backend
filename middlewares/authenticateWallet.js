const jwt = require('jsonwebtoken');
const db = require('../models');
const { User } = db;

module.exports = async function authenticateWallet(req, res, next) {
  try {
    
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
        const user = await User.findByPk(decoded.userId);
        if (user) {
          req.user = user;
          return next();
        }
      } catch (jwtError) {
        return res.status(401).json({
          success: false,
          error: { code: "INVALID_TOKEN", message: "Invalid or expired token" }
        });
      }
    }

    const { publicAddress } = req.body;

    if (!publicAddress) {
      return res.status(400).json({
        success: false,
        error: { code: "MISSING_CREDENTIALS", message: "Public address is required" }
      });
    }

    const user = await User.findOne({ where: { publicAddress } });
    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: "USER_NOT_FOUND", message: "User not registered with this address" }
      });
    }

    req.user = user;
    next();

  } catch (err) {
    console.log(req.publicAddress)
    console.error("Auth Error1:", err);
    res.status(500).json({
      success: false,
      error: { code: "INTERNAL_ERROR", message: "Authentication failed" }
    });
  }
};