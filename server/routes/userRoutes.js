const express = require("express");

const { getUserById, checkUsername, } = require("../controllers/userController");

const router = express.Router();
router.get("/check-username", checkUsername);

router.get("/:userId", getUserById);

module.exports = router;