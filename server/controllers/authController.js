const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const User = require("../models/User");
const publicUser = require("../utils/publicUser");

const googleClient = new OAuth2Client();

const createToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({ message: "Please fill in all fields" });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters" });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "This email is already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword });

    res.status(201).json({
      token: createToken(user._id),
      user: publicUser(user),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong, please try again" });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Please enter email and password" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    const passwordMatches =
      user && user.password && (await bcrypt.compare(password, user.password));

    if (!passwordMatches) {
      return res.status(401).json({ message: "Wrong email or password" });
    }

    res.json({
      token: createToken(user._id),
      user: publicUser(user),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong, please try again" });
  }
};

const googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;

    if (typeof credential !== "string" || !credential) {
      return res
        .status(400)
        .json({ message: "Google sign-in failed, please try again" });
    }

    if (!process.env.GOOGLE_CLIENT_ID) {
      return res
        .status(500)
        .json({ message: "Google sign-in is not set up on the server" });
    }

    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch (error) {
      return res
        .status(401)
        .json({ message: "Google sign-in failed, please try again" });
    }

    if (!payload?.email || !payload.email_verified) {
      return res
        .status(401)
        .json({ message: "Your Google email is not verified" });
    }

    const email = payload.email.toLowerCase();
    let user = await User.findOne({
      $or: [{ googleId: payload.sub }, { email }],
    });

    if (!user) {
      user = await User.create({
        name: payload.name || email.split("@")[0],
        email,
        googleId: payload.sub,
      });
    } else if (!user.googleId) {
      // same email as an existing password account: link them
      user.googleId = payload.sub;
      await user.save();
    } else if (user.googleId !== payload.sub) {
      return res
        .status(401)
        .json({ message: "This email is linked to a different Google account" });
    }

    res.json({
      token: createToken(user._id),
      user: publicUser(user),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Something went wrong, please try again" });
  }
};

const getMe = (req, res) => {
  res.json({ user: publicUser(req.user) });
};

module.exports = { registerUser, loginUser, googleLogin, getMe };