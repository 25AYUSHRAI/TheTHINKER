const express  = require('express');
const adminRoutes = require("./routes/admin.routes");
const postsRoutes = require("./routes/post.routes");
const app = express();
app.use(express.json());
app.use("/api/admin",adminRoutes)
app.use("/api/posts",postsRoutes)

module.exports = app;