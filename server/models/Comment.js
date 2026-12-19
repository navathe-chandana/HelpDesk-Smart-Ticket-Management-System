
import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
  {
    ticket: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
      required: true
    },

    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    message: {
      type: String,
      required: [true, "Comment message is required"],
      trim: true,
      minlength: 1,
      maxlength: 2000
    }
  },
  {
    timestamps: true
  }
);

// Helps retrieve comments belonging to a ticket
commentSchema.index({ ticket: 1, createdAt: 1 });

const Comment = mongoose.model("Comment", commentSchema);

export default Comment;
