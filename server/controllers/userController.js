const User = require("../models/user");

const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select("name email");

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

module.exports = {
  getUserById,
};