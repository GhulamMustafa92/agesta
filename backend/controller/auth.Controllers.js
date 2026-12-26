import User from "../model/user.Model.js";
import validator from "validator";
import bcrypt from "bcryptjs";
import {genToken} from "../config/token.js";
import {genToken1} from "../config/token.js";
export const registration = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    // Check email format
    if (!validator.isEmail(email)) {
      return res.status(400).json({
        message: "Invalid email",
      });
    }

    // Check password length
    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
      });
    }

    // Check existing user
    const existUser = await User.findOne({ email });

    if (existUser) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    // Hash password
    const hashPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashPassword,
    });

    // Generate JWT token
    const token = await genToken(user._id);

    // Set cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // Return response without password
    return res.status(201).json({
      message: "User created successfully",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Error in creating user",
      error: error.message,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const findUser = await User.findOne({ email });
    if (!findUser) {
      return res.status(400).json({ message: "User not found!" });
    }
    if (!findUser.password) {
      return res.status(400).json({
        message: "This account uses Google sign-in. Please log in with Google.",
      });
    }
    const isMatch = await bcrypt.compare(password, findUser.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Incorrect Password!" });
    }
    const token = await genToken(findUser._id);
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return res.status(200).json({ message: "Login successful", token });
  } catch (error) {
    return res.status(500).json({ message: "Error in login" });
  }
};

export const logout = async (req, res) => {
  try {
    res.clearCookie("token");
    return res.status(200).json({ message: "Logout successful" });
  } catch (error) {
    return res.status(500).json({ message: "Error in logout" });
  }
};

export const me = async (req, res) => {
  try {
    const token = req.cookies?.token;
    if (!token) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    const jwt = await import("jsonwebtoken");
    const payload = jwt.default.verify(token, process.env.JWT_SECRET);
    if (payload.email) {
      return res.status(200).json({ user: { email: payload.email, name: "Admin" }, isAdmin: true });
    }

    const user = await User.findById(payload.id).select("name email");
    if (!user) {
      return res.status(401).json({ message: "Not authenticated" });
    }

    return res.status(200).json({ user: { id: user._id, name: user.name, email: user.email } });
  } catch {
    return res.status(401).json({ message: "Not authenticated" });
  }
};
export const googleLogin = async (req, res) => {
  try {
    const { idToken, action } = req.body;

    if (typeof idToken !== "string" || !["signup", "login"].includes(action)) {
      return res.status(400).json({
        message: "A Google ID token and a valid action are required",
      });
    }

    const firebaseApiKey = process.env.FIREBASE_API_KEY;
    if (!firebaseApiKey) {
      console.error("Google authentication requires FIREBASE_API_KEY");
      return res.status(500).json({
        message: "Google authentication is not configured",
      });
    }

    const verificationResponse = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      },
    );
    const verificationData = await verificationResponse.json();
    const verifiedAccount = verificationData.users?.[0];
    const isGoogleAccount = verifiedAccount?.providerUserInfo?.some(
      (providerInfo) => providerInfo.providerId === "google.com",
    );

    if (
      !verificationResponse.ok ||
      !verifiedAccount?.email ||
      !verifiedAccount.emailVerified ||
      !isGoogleAccount
    ) {
      return res.status(401).json({
        message: "A verified Google account is required",
      });
    }

    const email = verifiedAccount.email.trim().toLowerCase();
    const name = verifiedAccount.displayName?.trim() || email;
    let user = await User.findOne({ email });

    if (action === "login" && !user) {
      return res.status(404).json({
        message: "No account found. Please sign up first.",
      });
    }

    if (action === "signup" && user) {
      return res.status(409).json({
        message: "An account with this email already exists. Please log in.",
      });
    }

    if (action === "signup") {
      user = await User.create({
        name,
        email,
      });
    }

    const token = await genToken(user._id);

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(action === "signup" ? 201 : 200).json({
      success: true,
      message:
        action === "signup"
          ? "Google signup successful"
          : "Google login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (err) {
    console.error("Google Login Error:", err);

    if (err.code === 11000) {
      return res.status(409).json({
        message: "An account with this email already exists. Please log in.",
      });
    }

    return res.status(500).json({
      message: "Error in Google authentication",
    });
  }
};

export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (
      email === process.env.ADMIN_EMAIL &&
      password === process.env.ADMIN_PASSWORD
    ) {
      const token = await genToken1(email);
      res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 1 * 24 * 60 * 60 * 1000,
      });
      return res.status(200).json({ message: "Admin Login successful", token });
    }
    return res.status(401).json({ message: "Invalid admin credentials" });
  } catch (error) {
    console.log("Admin Login Error:", error);
    return res.status(500).json({ message: `Admin Error ${error}` });
  }
};
