"use client";

import { useState, useEffect } from 'react';
import { BarChart3, Users, Layers, MessageSquare } from 'lucide-react';

const ICON_LOOKUP = {
  followers: Users,
  impressions: Layers,
  engagement: BarChart3,
};

// Map backend response keys to human-readable UI Titles
const TITLE_LOOKUP = {
  followers: "Total Followers",
  impressions: "Page Impressions",
  engagement: "Post Engagements"
};

function OverviewTab({ activePageId }) {
  const [pageName, setPageName] = useState("");
  const [posts, setPosts] = useState([]);
  const [apiStats, setApiStats] = useState({ followers: 0, engagement: 0, impressions: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!activePageId) return;
      
      try {
        setLoading(true);
        setError(null);

        // Call the unified backend API proxy with the required pageId
        const response = await fetch(`/api/facebook_posts?pageId=${activePageId}`);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch channel assets (Status ${response.status})`);
        }

        const data = await response.json();
        
        setPageName(data.pageName || "");
        setApiStats(data.stats || { followers: 0, engagement: 0, impressions: 0 });
        setPosts(data.feed || []);
        
        setLoading(false);
      } catch (err) {
        console.error("Error fetching live Meta payload:", err);
        setError(err.message);
        setLoading(false);
      }
    };

    fetchData();
  }, [activePageId]);

  // Transform the stats object into an array for the grid layout display mapping
  const statsGridData = Object.keys(apiStats).map((key) => {
    const rawValue = apiStats[key] || 0;
    return {
      id: key,
      title: TITLE_LOOKUP[key] || key,
      // Format big numbers cleanly (e.g. 52400 -> 52.4K)
      value: rawValue >= 1000 ? `${(rawValue / 1000).toFixed(1)}K` : rawValue.toLocaleString(),
      icon: ICON_LOOKUP[key] || BarChart3
    };
  });

  return (
    <div>
      {/* Heading */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-1">
          {pageName ? `${pageName} Performance` : "Performance Dashboard"}
        </h2>
        <p className="text-sm text-gray-400">
          Live streaming analytics directly connected to Meta Graph API Engine v25.0.
        </p>
      </div>

      {error && (
        <div className="bg-red-900/30 border border-red-500/50 text-red-200 p-4 rounded-xl mb-6 text-sm">
          ⚠️ {error}. Using local development interface states.
        </div>
      )}

      {/* Top Level Summary Matrix Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-6">
        {loading ? (
          [1, 2, 3].map((n) => (
            <div key={n} className="bg-[#1C2541] p-6 h-32 rounded-xl border border-[#3A506B]/30 animate-pulse" />
          ))
        ) : (
          statsGridData.map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.id} className="bg-[#1C2541] p-6 rounded-xl border border-[#3A506B]/30 hover:border-[#E0A96D]/40 transition-all shadow-xl">
                <div className="flex justify-between items-start">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">{stat.title}</p>
                  <Icon className="h-5 w-5 text-[#64DFDF]" />
                </div>
                <p className="text-3xl font-bold mt-2 text-white">{stat.value}</p>
                <span className="text-xs text-gray-400 font-medium">Live lifetime metrics snapshot</span>
              </div>
            );
          })
        )}
      </div>

      {/* Meta Feed List Container */}
      <div className="posts-container bg-[#1C2541] rounded-xl border border-[#3A506B]/30 shadow-xl overflow-hidden">
        <div className="p-5 border-b border-[#3A506B]/30 flex justify-between items-center">
          <h3 className="font-bold text-white">Recent Facebook Feed Activity</h3>
          <span className="text-xs text-gray-400">Published Posts Pipeline</span>
        </div>
        
        <div className="p-6">
          {loading ? (
            <p className="text-center text-gray-400 text-sm py-4">Loading Meta Stream Metadata...</p>
          ) : posts.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-4">No public posts found on this page timeline asset.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {posts.map((post) => {
                // Safely crawl Meta's complex attachment payload structure for a picture
                const mediaUrl = post.attachments?.data?.[0]?.media?.image?.src || null;
                
                return (
                  <div key={post.id} className="bg-[#151D35] rounded-xl overflow-hidden border border-[#3A506B]/20 shadow-lg flex flex-col justify-between">
                    <div>
                      {/* Media Container conditionally rendered only if an image exists */}
                      {mediaUrl && (
                        <div className="h-48 w-full bg-black/40">
                          <img src={mediaUrl} alt="Post Content" className="w-full h-full object-cover" />
                        </div>
                      )}
                      
                      <div className="p-4">
                        <span className="text-[10px] text-[#E0A96D] font-bold uppercase">
                          {new Date(post.created_time).toLocaleDateString(undefined, { dateStyle: 'medium' })}
                        </span>
                        <p className="text-sm text-gray-200 mt-2 whitespace-pre-wrap line-clamp-4">
                          {post.message || <span className="text-gray-500 italic">No text status provided</span>}
                        </p>
                      </div>
                    </div>

                    {/* Shared Core Metrics Tracking Footer */}
                    <div className="p-4 bg-black/10 border-t border-[#3A506B]/10 flex items-center justify-between text-xs text-gray-400">
                      <div className="flex items-center gap-1">
                        <MessageSquare className="h-3.5 w-3.5 text-[#64DFDF]" />
                        <span>Shared Object ID:</span>
                      </div>
                      <span className="font-mono text-[11px] text-gray-300">{post.id}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default OverviewTab;