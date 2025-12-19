const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  let token = req.cookies.token || req.headers.authorization?.split(" ")[1];

  if (!token) {
    console.log("No token provided");
    return res.status(401).json({ error: "Authentication token missing" });
  }

  try {
    console.log("Verifying token:", token);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("Decoded token:", decoded);
    if (decoded.customerId) {
      req.customerId = decoded.customerId;
      req.role = "customer";
    } else if (decoded.workerId) {
      req.workerId = decoded.workerId;
      req.role = "worker";
    } else if (decoded.id && decoded.role === "admin") {
      req.adminId = decoded.id;
      req.role = "admin";
    } else {
      console.log("Invalid token payload");
      return res.status(401).json({ error: "Invalid token payload" });
    }
    next();
  } catch (error) {
    console.error("Authentication error:", error.message);
    res.status(401).json({ error: "Invalid or expired token" });
  }
};

module.exports = authMiddleware;