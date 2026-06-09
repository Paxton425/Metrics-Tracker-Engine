import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth";
import { authOptions } from '../auth/[...nextauth]/options'; 
import dbConnect from '../../lib/db';
import User from '../../models/User';

export async function GET(request) {
  console.log("===== Live Meta Fetch Start =====");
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
    const dbUser = await User.findById(session.user.id);
    
    // Find the specific page token authorized by Sphelele
    const targetPage = dbUser?.facebook?.connectedPages.find(p => p.pageId === pageId);
    if (!targetPage) {
      return NextResponse.json({ error: "Target page asset or token not found" }, { status: 404 });
    }

    const token = targetPage.pageAccessToken;

    // 1. Define your Graph API source endpoints
    const postsUrl = `https://graph.facebook.com/v20.0/${pageId}/published_posts?fields=id,message,created_time,shares,attachments{media}&access_token=${token}`;
    
    // We target aggregate page metrics over the last 30 days
    const statsUrl = `https://graph.facebook.com/v20.0/${pageId}/insights?metric=page_impressions,page_post_engagements,page_views_total&period=days_28&access_token=${token}`;

    console.log("-> Querying live endpoints concurrently...");
    
    // 2. Fire both HTTP requests in parallel to save runtime latency
    const [postsRes, statsRes] = await Promise.all([
      fetch(postsUrl),
      fetch(statsUrl)
    ]);

    const postsData = await postsRes.json();
    const statsData = await statsRes.json();

    // 3. Clean and format the raw Meta insights structure for your UI charts
    const formattedStats = {
      impressions: statsData?.data?.find(m => m.name === 'page_impressions')?.values?.slice(-1)[0]?.value || 0,
      engagement: statsData?.data?.find(m => m.name === 'page_post_engagements')?.values?.slice(-1)[0]?.value || 0,
      views: statsData?.data?.find(m => m.name === 'page_views_total')?.values?.slice(-1)[0]?.value || 0,
    };

    // 4. Send the completely unified payload straight to your client component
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