const connectDB=require("./config/db")
const authRoutes=require('./routes/authRoutes');
const testRoutes = require("./routes/testRoutes");
const postRoutes=require("./routes/postRoutes");
const commentRoutes=require("./routes/commentRoutes");
const express=require('express');
const cors=require('cors');
require('dotenv').config();
const app=express();
connectDB();
app.use(cors());
app.use(express.json());
app.use("/api/auth",authRoutes);
app.use("/api/test", testRoutes);
app.use("/api/posts",postRoutes);
app.use("/api/posts",commentRoutes);
app.get("/",(req,res)=>{
    res.json({message:"Blog API is running"});
});
const PORT=process.env.PORT||5000;
app.listen(PORT,()=>{
    console.log(`Server running on port ${PORT}`);
});