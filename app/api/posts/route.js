import "server-only";

import { NextResponse } from 'next/server';
import dbConnect from '../../lib/db';
import Post from '../../models/Post';

export async function GET() {
  console.log("===== API Start =====");
  try {
    console.log("1. Connecting to DB...");
    await dbConnect();
    
    console.log("2. Connection successful. Fetching posts...");
    const posts = await Post.find({}).sort({ timestamp: -1 });
    
    console.log(`3. Success! Found ${posts.length} posts.`);
    return NextResponse.json(posts);
    
  } catch (error) {
    console.error("!!! API ERROR:", error.message);
    return NextResponse.json({ 
      error: "Server Error", 
      message: error.message,
      stack: error.stack // This will tell us the exact line that failed
    }, { status: 500 });
  }
}