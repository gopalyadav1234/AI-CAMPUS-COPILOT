
import jwt from "jsonwebtoken";

const protect = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Authorization header check karna
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Please login first"
      });
    }

    // Token extract karna
    const token = authHeader.split(" ")[1];

    // Token format check karna
    if (!token || token === "undefined" || token === "null") {
      return res.status(401).json({
        success: false,
        message: "Invalid token format"
      });
    }

    // JWT verify karna
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    console.log("JWT verification successful");
    console.log("User ID:", decoded.userId);

    req.user = decoded;

    next();

  } catch (error) {
    console.log("JWT Error:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }
};

export default protect;
