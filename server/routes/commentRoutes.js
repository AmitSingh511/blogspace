const express=require("express");
const router=express.Router();
const{getComments,createComment,deleteComment}=require("../controllers/commentController");
const authMiddleware=require("../middleware/authMiddleware");
router.get("/:postId/comments",getComments);
router.post("/:postId/comments",authMiddleware,createComment);
router.delete("/comments/:commentId",authMiddleware,deleteComment);
module.exports = router;