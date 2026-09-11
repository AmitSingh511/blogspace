const Post=require("../models/Posts");
const sanitizeHTML = require("../utils/sanitize");
const createPost=async(req,res)=>{
    try{
       const{title,body,tags,image}=req.body;
       const cleanBody=sanitizeHTML(body);
       const post=await Post.create({
        title,body:cleanBody,tags,image,author:req.userId,
       });
       res.status(200).json({
         message: "Post created successfully",
            post
       });
       
}
catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
}
};
const getPosts = async (req, res) => {
    try {
           const { tag } = req.query;
           let posts;
         if (tag) {
      posts = await Post.find({ tags: tag }).populate("author", "name email");
        
    } else {
      posts = await Post.find().populate("author", "name email");
          
    }

        res.status(200).json({
            posts
        });
    } catch (error) {
        console.error("GET POSTS ERROR:", error);

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};
const getPostById = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id).populate("author","name email");

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        res.status(200).json({
            post
        });
    } catch (error) {
        console.error("GET POST ERROR:", error);

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};
const updatePost = async (req, res) => {
    try {
        const { title, body,tags } = req.body;

        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        if (post.author.toString() !== req.userId) {
            return res.status(403).json({
                message: "You are not allowed to update this post"
            });
        }
           const cleanBody = sanitizeHTML(body);
        post.title = title;
        post.body = cleanBody;
        post.tags = tags;
        await post.save();

        res.status(200).json({
            message: "Post updated successfully",
            post
        });
    } catch (error) {
        console.error("UPDATE POST ERROR:", error);

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};
const deletePost=async(req,res)=>{
    try{
        const post=await Post.findById(req.params.id);
        if(!post){
            return res.status(400).json({
                message:"Post Not Found",
            });
        }
        if(post.author.toString()!== req.userId){
            return res.status(403).json({
                message:"You are not allowed to delete this post",
            });
        }
        await post.deleteOne();
        res.status(200).json({
            message:"Post Deleted Successfully",
        });
    }catch(error){
        console.log("DELETE POST ERROR",error);
        res.status(500).json({
            message:"Server Error",
            error:error.message,
        });
    }
};
const getPostsByAuthor=async(req,res)=>{
try{
    const posts=await Post.find({author:req.params.authorId,}).populate("author","name email").sort({createdAt:-1});
    res.json({posts});
}catch(error){
    console.error("GET POSTS BY AUTHOR ERROR:", error);
      res.status(500).json({
      message: "Failed to fetch author's posts",
    });
}
}
module.exports={createPost,getPosts,getPostById,updatePost,deletePost,getPostsByAuthor};