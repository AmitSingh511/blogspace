const bcrypt=require('bcrypt');
const jwt=require('jsonwebtoken');
const User=require('../models/user');
const signup=async(req,res)=>{
     try{
        const{name,email,password}=req.body;
        const existingUser=await User.findOne({email}); 
        if(existingUser){
            return res.status(400).json({
                message:"User already exists"
            });
        }
        const hashedpassword=await bcrypt.hash(password,10);
        const user=await User.create({name,email,password:hashedpassword});
            res.status(201).json({
                message:"User Created Successfully!",
                user:{
                    id:user._id,
                    name:user.name,
                    email:user.email
                }
            });
     }catch(error){
              res.status(500).json({
                message:"Server Error",
                error:error.message
              })
     }
}
const login=async(req,res)=>{
    try{
       const{email,password}=req.body;
       const user=await User.findOne({email});
       if(!user){
        return res.status(400).json({
            message:"Invalid email or password"
        });
       }
       const isMatch=await bcrypt.compare(password,user.password);
       if(!isMatch){
        return res.status(400).json({
            message:"Invalid email or password"
        });
       }
       const token=jwt.sign(
        { userId:user._id},process.env.JWT_SECRET,{ expiresIn: "1d" });
       res.status(200).json({
        message:"Login Successfully",token,
        user:{
            id:user._id,
            name:user.name,
            email:user.email
        }
        
       })

    }catch(error){
        res.status(500).json({
            message:"Server Error",
            error:error.message
        })
    }
};
module.exports = { signup ,login };