import mongoose, { Schema } from "mongoose";

/** Shilpa Sharma's knowledge read from the Moksha Voyage website (modules/chat/chat.website.ts): one passage of a page */
const chatWebPassageSchema = new Schema(
  {
    url: { type: String, default: "" },
    title: { type: String, default: "" },
    text: { type: String, required: true },
    hash: { type: String, required: true, unique: true },
    embedding: { type: [Number], default: [] },
  },
  { timestamps: true }
);

export const ChatWebPassage = mongoose.model("ChatWebPassage", chatWebPassageSchema);
