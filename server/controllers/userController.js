const User = require("../models/user");

const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select("name username email bio avatar location website createdAt");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({ user });
  } catch (error) {
    console.error("GET USER ERROR:", error);

    res.status(500).json({
      message: "Failed to fetch user",
    });
  }
};
const checkUsername = async (req, res) => {
  try {
    const username = req.query.username?.trim().toLowerCase();

    if (!username || !/^[a-z0-9_]{3,30}$/.test(username)) {
      return res.status(400).json({
        available: false,
        message:
          "Use 3–30 characters: letters, numbers, and underscores only.",
      });
    }

    const existingUser = await User.findOne({ username }).select("_id");

    return res.status(200).json({
      available: !existingUser,
      message: existingUser
        ? "Username is not available"
        : "Username is available",
    });
  } catch (error) {
    console.error("CHECK USERNAME ERROR:", error);

    return res.status(500).json({
      message: "Failed to check username availability",
    });
  }
};

module.exports = {
  getUserById,
   checkUsername,
};