import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth";
import { authOptions } from '../auth/[...nextauth]/options'; 
import dbConnect from '../../lib/db';
import User from '../../models/User';

export async function GET(request) {
  console.log("===== Live Meta Fetch Start (v25.0 Engine) =====");
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const pageId = searchParams.get('pageId');
    
    if (!pageId) {
      return NextResponse.json({ error: "Missing pageId parameter" }, { status: 400 });
    }

    await dbConnect();
    
    // Using the fixed unique cross-reference pointer
    const dbUser = await User.findOne({ "facebook.userId": session.user.id });
    if (!dbUser) {
      return NextResponse.json({ error: "Target user profile environment not found." }, { status: 404 });
    }
    
    const targetPage = dbUser?.facebook?.connectedPages.find(p => p.pageId === pageId);
    if (!targetPage) {
      return NextResponse.json({ error: "Target page asset or token not found" }, { status: 404 });
    }

    const token = targetPage.pageAccessToken;

    // v25.0 ENDPOINT PIPELINES
    const postsUrl = `https://graph.facebook.com/v25.0/${pageId}/published_posts?fields=id,message,created_time,shares,attachments{media}&access_token=${token}`;
    
    const statsUrl = `https://graph.facebook.com/v25.0/${pageId}/insights?metric=page_daily_follows_unique,page_impressions_unique,page_total_actions,page_follows&access_token=${token}&period=lifetime`;

    console.log("-> Launching parallel requests into Meta v25.0 gateway...");
    const [postsRes, statsRes] = await Promise.all([
      fetch(postsUrl),
      fetch(statsUrl)
    ]);

    const postsData = await postsRes.json();
    const statsData = await statsRes.json();

    // Check if Meta returned any root OAuthExceptions before sorting fields
    if (statsData.error) {
      console.error("Meta API Return Exception:", statsData.error);
      return NextResponse.json({ error: "Meta API Verification Failed", details: statsData.error }, { status: 400 });
    }

    const formattedStats = {
      followers: statsData?.data?.find(m => m.name === 'page_daily_follows_unique')?.values?.slice(-1)[0]?.value || 0,
      engagement: statsData?.data?.find(m => m.name === 'page_post_engagements')?.values?.slice(-1)[0]?.value || 0,
      impressions: statsData?.data?.find(m => m.name === 'page_impressions')?.values?.slice(-1)[0]?.value || 0,
    };

    return NextResponse.json({
      pageName: targetPage.pageName,
      stats: formattedStats,
      feed: postsData.data || []
    });
    
  } catch (error) {
    console.error("!!! LIVE FETCH ERROR:", error.message);
    return NextResponse.json({ error: "Server Error", message: error.message }, { status: 500 });
  }
}