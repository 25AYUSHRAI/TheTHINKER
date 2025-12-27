const connectDb = require("../db/db.js");
const bcrypt = require("bcryptjs");
const Admin = require("../models/admin.model");
require("dotenv").config();
async function seedAdmin() {
  try {
    await connectDb();
    const email = process.env.email;
    const password = process.env.password;
    if (!email || !password)
      throw new Error("admin email and password is not present in .env");
    const existAdmin = await Admin.findOne({ email });
    if (existAdmin) {
        console.log("MONGO_URI:", process.env.MONGO_URI);
        console.log("ADMIN_EMAIL:", process.env.ADMIN_EMAIL);
        console.log("ADMIN_PASSWORD:", process.env.ADMIN_PASSWORD);
        console.log("Admin already exist no need to seed");

      process.exit(0);
    }
    const hashpass = await bcrypt.hash(password, 13);
    await Admin.create({
      email,
      password: hashpass,
      role: "admin",
    });
    console.log("admin created successfully");
    process.exit(0);
  } catch (error) {
    console.error(error.message);
  }
}

seedAdmin();
