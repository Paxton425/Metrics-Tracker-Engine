import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth";
import { authOptions } from '../auth/[...nextauth]/options'; 
import dbConnect from '../../lib/db';
import Post from '../../models/Post';
import User from '../../models/User'; // Bring in your User model to resolve the profile mapping

export async function GET(request) {
  console.log("===== Secured API Start =====");
  try {
    // 1. Fetch the server session token layout
    console.log("1. Validating user session...");
    const session = await getServerSession(authOptions);

    // Guard: Check if the token/session exists. We check session.user.id (or session.user.name as a backup)
    if (!session) {
      console.warn("!!! UNAUTHORIZED ACCESS ATTEMPT REJECTED: No Session !!!");
      return NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 });
    }

    // 2. Access the user's database internal ID or the Meta user ID mapped during login
    // NextAuth places the account provider ID inside token.sub, which populates user.id via your session callback
    const userId = session.user.id; 
    console.log(`2. Session verified. Target User internal ID identifier: ${userId}`);

    // 3. Connecting to the DB
    console.log("3. Connecting to DB...");
    await dbConnect();

    // 4. Verification Check: Look up the user document to ensure they exist and pull their Meta details
    const dbUser = await User.findById(userId);
    if (!dbUser || !dbUser.facebook?.userId) {
      console.warn("!!! USER ACCOUNT NOT VALIDATED IN DATABASE !!!");
      return NextResponse.json({ error: "User configuration profile not found." }, { status: 404 });
    }

    const metaUserId = dbUser.facebook.userId;
    console.log(`4. Target Meta Account ID Resolved: ${metaUserId}`);
    
    // 5. CRITICAL DATA ISOLATION: Filter posts matching this specific Meta account owner
    console.log(`5. Fetching isolated posts for Meta User: ${metaUserId}...`);
    const posts = await Post.find({ facebookUserId: metaUserId }).sort({ timestamp: -1 });
    
    console.log(`6. Success! Found ${posts.length} private posts for this workspace environment.`);
    return NextResponse.json(posts);
    
  } catch (error) {
    console.error("!!! API ERROR:", error.message);
    return NextResponse.json({ 
      error: "Server Error", 
      message: error.message,
      stack: error.stack 
    }, { status: 500 });
  }
}