import "server-only";

import { NextResponse } from "next/server";
import dbConnect from "@/app/lib/db";
import Stats from "@/app/models/Stats";
export async function GET() {
  console.log("===== API Start =====");
  try {
    console.log("1. Connecting to DB...");
    await dbConnect();
    
    console.log("2. Connection successful. Fetching stats...");
    const posts = await Stats.find({});
    
    console.log(`3. Success! Found ${posts.length} entries.`);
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