const Comment=require("../models/Comment");
const getComments=async(req,res)=>{
    try{
        const comments=await Comment.find({post:req.params.postId}).populate("author","name email").populate("parentComment", "_id").sort({createdAt:-1});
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
        const {body,parentComment}=req.body;
        if(!body || !body.trim()){
            return res.status(400).json({
                message:"Comment body is required",
            });
        }
        const comment=await Comment.create({
            body:body.trim(),
            author:req.userId,
            post:req.params.postId,
            parentComment: parentComment || null,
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
const likeComment=async(req,res)=>{
    try{
        const comment=await Comment.findById(req.params.commentId);
        if(!comment){
            return res.status(404).json({
                 message: "Comment not found",
            });
        }
        const userId=req.userId;
        const alreadyLiked=comment.likes.some((id)=>id.toString()===userId);// some() return true if condition mets.
        if(alreadyLiked){
            //Remove Liked
            comment.likes=comment.likes.filter((id)=>id.toString()!==userId);
        }else{
            comment.likes.push(userId);
            comment.dislikes=comment.dislikes.filter((id)=>id.toString()!==userId);
        }
         await comment.save();
          res.json({
      message: alreadyLiked
        ? "Comment unliked successfully"
        : "Comment liked successfully",
      comment,
    });
    }catch (error) {
    console.error("LIKE COMMENT ERROR:", error);

    res.status(500).json({
      message: "Server Error",
      error: error.message,
    });
  }
};
const dislikeComment=async(req,res)=>{
    try{
        const comment=await Comment.findById(req.params.commentId);
        if (!comment) {
      return res.status(404).json({
        message: "Comment not found",
      });
    }
        const userId = req.userId;
        const alreadyDisliked=comment.dislikes.some((id)=>id.toString()===userId);
        if(alreadyDisliked){
             // Remove dislike
            comment.dislikes.filter((id)=>id.toString()!=userId);
        }else{
              // Add dislike and remove like
              comment.dislikes.push(userId);
              comment.likes=comment.likes.filter((id)=>id.toString()!=userId);
        }
           await comment.save();

    res.json({
      message: alreadyDisliked
        ? "Comment undisliked successfully"
        : "Comment disliked successfully",
      comment,
    });
    }catch(error){
        console.error("DISLIKE COMMENT ERROR:", error);

    res.status(500).json({
      message: "Server Error",
      error: error.message,
    });
    }
}
module.exports = {
  getComments,
  createComment,
  deleteComment,
    likeComment,
  dislikeComment,
};