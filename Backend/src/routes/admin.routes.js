const express = require("express");
const bcrypt = require("bcryptjs");
const Admin = require("../models/admin.model");
const jwt = require("jsonwebtoken");
const authAdmin = require("../middleware/auth.admin");
const Post = require("../models/post.model");

const router = express.Router();

/* ================= ADMIN LOGIN ================= */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    const match = await bcrypt.compare(password, admin.password);
    if (!match) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    const token = jwt.sign(
      { id: admin._id, role: admin.role },
      process.env.JWT_KEY,
      { expiresIn: "1d" }
    );

    return res.status(200).json({ token });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

/* ================= CREATE BLOG POST ================= */
router.post("/posts", authAdmin, async (req, res) => {
  try {
    const { title, content, status } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        message: "Title and content are required",
      });
    }

    if (title.length < 3 || title.length > 150) {
      return res.status(400).json({
        message: "Title must be between 3 and 150 characters",
      });
    }

    const slug = title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

    const existingPost = await Post.findOne({ slug });
    if (existingPost) {
      return res.status(400).json({
        message: "A post with this title already exists",
      });
    }

    await Post.create({
      title,
      slug,
      content,
      status: status || "draft",
    });

    return res.status(201).json({
      message: "Post created successfully",
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
});
// =====================LIST POST ROUTE ===============================
router.get("/posts", authAdmin, async (req, res) => {
  try {
    const posts = await Post.find({})
      .select("_id title slug status createdAt updatedAt")
      .sort({ createdAt: -1 });
    res.status(200).json({
      count: posts.length,
      posts,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Internal server error !",
    });
  }
});
// =========================UPDATE ROUTE =================================
router.put("/posts/:id", authAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, status } = req.body;
    if (!req.body || Object.keys(req.body).length === 0) {
     return  res
        .status(400)
        .json({ message: "No parameter provided in the request body" });
    }
    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    if (title) {
      if (title.length < 3 || title.length > 150) {
        return res.status(400).json({
          message: "the title length must be between 3 to 150 characters",
        });
      }
      const slug = title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");

      const existingPost = await Post.findOne({
        slug,
        _id: { $ne: id },
      });
      if (existingPost ) {
        return res.status(400).json({
          message: "Another post with the same title already exists",
        });
      }
      post.title = title;
      post.slug = slug;
    }
    if(typeof content !== undefined){
      post.content =content;
    }
    if(typeof status !== undefined){
      if(!["draft","published"].includes(status)){
        return res.status(400).json({message:"invalid status value"})
      }
      post.status = status;
    }
    await post.save();
    return res.status(200).json({
      message:"the post is updated ",
      post:{
        id:post._id,
        title:post.title,
        status:post.status,
        slug:post.slug,
        updatedAt:post.updatedAt,
      }
    })
  } catch (error) {
    console.error(error);
    res.status(500).json({message:"the internal server error"});
  }
});

// =======================publish/ unpublish the post ============
router.patch("/posts/:id/status",authAdmin,async (req,res)=>{
  try{
      const {id}= req.params;
      const {status}=req.body;
      if(!status || !["draft","published"].includes(status)){
        return res.status(400).json({message:"the status must be either draft or published"});
      }
      const post = await Post.findById(id);
      if(!post){
        return res.status(404).json({message:"the post does't exist "});
      }
      post.status=status;
      await post.save();
      return res.status(200).json({
        message: `Post ${status==="published"?"published":"unpublished"} successfully `,
        post:{id:post._id,
        title:post.title,
        slug:post.slug,
        status:post.status,
        updatedAt:post.updatedAt
      }
    });

  }catch(error){
      console.error(error);
      return res.status(500).json({message:"Internal server error"})
  }
});


// ====================DELETE THE POST ===========================
router.delete("/posts/:id",authAdmin,async(req,res)=>{
  try{
      const {id}= req.params;
      const post =  await Post.findById(id);
      if(!post){
        return res.status(404).json({message:"Post does not exist "});
      }
      await Post.findByIdAndDelete(id);
      return res.status(200).json({message:"the post deleted successfully"});
  }catch(error){
      console.error(error);
      return res.status(500).json({message:"Internal server error "});
  }
});
module.exports = router;
