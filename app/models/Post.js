import mongoose from 'mongoose';

const PostSchema = new mongoose.Schema({
  postId: String,
  facebookUserId: { type: String, required: true }, // Links directly to dbUser.facebook.userId
  content: {
    caption: String,
    media: String,
  },
  timestamp: { type: Date, default: Date.now },
  category: String, 
  metrics: {
    impressions: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    shares: { type: Number, default: 0 },
    adSpend: { type: Number, default: 0 }
  }
});

// This prevents Mongoose from creating the model over and over during Next.js hot-reloads
export default mongoose.models.Post || mongoose.model('Post', PostSchema, 'posts');