import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  avatar: String,
  role: { type: String, default: 'Developer' },
  createdAt: { type: Date, default: Date.now },
  
  // Facebook Integration Object
  facebook: {
    userId: { type: String, unique: true, sparse: true }, // Meta's unique ID for this user
    userAccessToken: { type: String }, // Temporary or Long-lived user token
    
    // An array of pages this user has granted your dashboard access to
    connectedPages: [{
      pageId: { type: String, required: true },
      pageName: { type: String, required: true },
      pageAccessToken: { type: String, required: true }, // CRITICAL: Used to fetch feed & insights
      isActive: { type: Boolean, default: true }
    }]
  }
});

// Prevent compilation errors during Next.js hot-reloads
export default mongoose.models.User || mongoose.model('User', UserSchema, 'users');