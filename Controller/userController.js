const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userModel = require("../Model/userSchema");

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  isAdmin: user.isAdmin,
});

const normalizeEmail = (email) =>
  typeof email === "string" ? email.trim().toLowerCase() : "";

exports.registerUser = async (req, res) => {
  const { name, password } = req.body;
  const email = normalizeEmail(req.body.email);

  if (
    typeof name !== "string" ||
    !name.trim() ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    typeof password !== "string" ||
    !password
  ) {
    return res.status(400).json({ message: "Enter a name, valid email, and password." });
  }

  try {
    const existed = await userModel.findOne({ email });
    if (existed) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await userModel.create({
      name: name.trim(),
      email,
      password: hashedPassword,
      isAdmin: false,
    });

    return res.status(201).json({ message: "Account created successfully." });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    console.error("Registration failed:", error.message);
    return res.status(500).json({ message: "Registration failed. Please try again." });
  }
};

exports.Login = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const { password } = req.body;

  if (!email || typeof password !== "string" || !password) {
    return res.status(400).json({ message: "Enter your email and password." });
  }

  try {
    const user = await userModel.findOne({ email }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });

    return res.status(200).json({
      message: "Login successful.",
      user: publicUser(user),
      token,
    });
  } catch (error) {
    console.error("Login failed:", error.message);
    return res.status(500).json({ message: "Login failed. Please try again." });
  }
};
