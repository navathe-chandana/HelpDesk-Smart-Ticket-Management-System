
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";

dotenv.config();

const createAdmin = async () => {
  try {
    // Check whether required environment variables exist
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;

    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
      throw new Error("Please provide ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD in .env");
    }

    if (ADMIN_PASSWORD.length < 8) {
      throw new Error("Admin password must contain at least 8 characters");
    }

    await connectDB();

    // Check whether an Admin already exists with this email
    const existingUser = await User.findOne({
      email: ADMIN_EMAIL.toLowerCase()
    });

    if (existingUser) {
      console.log("A user with this email already exists.");
      return;
    }

    // Create Admin. User model hashes the password automatically.
    const admin = await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role: "Admin"
    });

    console.log("Admin created successfully!");
    console.log("Admin email:", admin.email);

  } catch (error) {
    console.error("Admin creation failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
