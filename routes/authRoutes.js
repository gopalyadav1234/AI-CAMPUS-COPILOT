
// Express import kiya
import express from "express";

// Controller functions import kiye
import {
  registerUser,
  loginUser,
  logoutUser
} from "../controllers/authController.js";

// Router create kiya
const router = express.Router();

// Register route
router.post("/register", registerUser);

// Login route
router.post("/login", loginUser);

// Logout route
router.post("/logout", logoutUser);

// Router export kiya
export default router;
