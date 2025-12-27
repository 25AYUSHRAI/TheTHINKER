const express = require('express');
const router = express.Router();
const Post = require("../models/post.model");

router.get("/",async(req,res)=>{
    try{
            const posts =await Post.find({ status:"published" }).select("title slug createdAt").sort({ createdAt : -1 });
            return res.status(200).json({
                count:posts.length,
                posts,
            });
    }catch(error){
        console.error(error);
        res.status(500).json({message:"Internal server error "});
    }
})

router.get("/:slug",async(req,res)=>{
    try{
            const {slug}=req.params;
            const post = await Post.findOne({slug,
                status:"published"
            }).select("title slug content createdAt");
            if(!post){
                return res.status(404).json({message:"the post not found  "});
            }
            return res.status(200).json(post)
    }catch(error){
        console.error(error);
        res.status(500).json({message:"Internal server error "});
    }
})

module.exports = router;
