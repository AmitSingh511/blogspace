const Comment=require("../models/Comment");
const getComments=async(req,res)=>{
    try{
        const comments=await Comment.find({post:req.params.postId}).populate("author","name email").sort({createdAt:-1});
        res.json({comments,});
    }catch(error){
        res.status(500).json({
            message:"Server Error",
            error:error.message,
        });
    }
};
const createComment=async(req,res)=>{
    try{
        const {body}=req.body;
        if(!body || !body.trim()){
            return res.status(400).json({
                message:"Comment body is required",
            });
        }
        const comment=await Comment.create({
            body:body.trim(),
            author:req.userId,
            post:req.params.postId,
        });
        const populatedComment=await comment.populate("author","name email");
        res.status(201).json({
             message: "Comment created successfully",
      comment: populatedComment,
        });

    }catch(error){
        res.status(500).json({
            message:"Server Error",
            error:error.message,
        })
    }
};
const deleteComment=async(req,res)=>{
    try{
        const comment=await Comment.findById(req.params.commentId);
        if(!comment){
            return res.status(404).json({
                message:"Comment not found",
            });
        }
        if(comment.author.toString()!==req.userId){
            return res.status(403).json({
                message:"You are not allowed to delete this comment",
            });
        }
        await Comment.findByIdAndDelete(req.params.commentId);
        res.json({
            message:"Comment deleted successfully",
        });
    }catch (error) {
    res.status(500).json({
      message: "Server Error",
      error: error.message,
    });
  }
};
module.exports = {
  getComments,
  createComment,
  deleteComment,
};