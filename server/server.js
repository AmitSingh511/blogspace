const dns = require('node:dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
const connectDB=require("./config/db")
const authRoutes=require('./routes/authRoutes');
const postRoutes=require("./routes/postRoutes");
const commentRoutes=require("./routes/commentRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const userRoutes = require("./routes/userRoutes");
const express=require('express');
const cors=require('cors');
require('dotenv').config();
const app=express();
connectDB();
 app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use("/api/auth",authRoutes);
app.use("/api/posts",postRoutes);
app.use("/api/posts",commentRoutes);
app.use("/api/users", userRoutes);
app.use("/api/uploads", uploadRoutes);
app.get("/",(req,res)=>{
    res.json({message:"Blog API is running"});
});
const PORT=process.env.PORT||5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});