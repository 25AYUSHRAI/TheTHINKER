const mongoose = require("mongoose");
const postSchema = new mongoose.Schema({
  title: { type: String, require: true , trim:true },
  slug: { type: String, unique: true, lowercase: true , required:true},
  content: { type: String, require: true },
  status: { type:String , enum:["draft","published"] , default:"draft",
   },
   author:{
    type:String,
    default:"admin",
   },

},{
    timestamps:true,
});
const postModel=mongoose.model("Posts",postSchema);
module.exports = postModel ;    
