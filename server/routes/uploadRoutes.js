const express = require("express");
const multer = require("multer");

const { uploadImage } = require("../controllers/uploadController");

const router = express.Router();

// Store image in RAM (req.file.buffer) instead of local disk
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
});

router.post("/", upload.single("image"), uploadImage);

module.exports = router;