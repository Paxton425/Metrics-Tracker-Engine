"use client";

import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, DollarSign, Layers } from 'lucide-react';

const ICON_LOOKUP = {
  spend: DollarSign,
  impressions: Layers,
  clicks: TrendingUp,
  engagement: BarChart3,
};

function OverviewTab() {
  const [posts, setPosts] = useState([]);
  const [dbStats, setDbStats] = useState([]); // Raw stats array fetched from MongoDB
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postsRes, statsRes] = await Promise.all([
          fetch('/api/posts'),
          fetch('/api/stats') // Fetching your raw DB data here
        ]);
        setPosts(await postsRes.json());
        setDbStats(await statsRes.json());
        setLoading(false);
      } catch (err) {
        console.error("Error fetching data:", err);
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // 2. Format numbers nicely for the UI and pair them with their UI icons
  const stats = dbStats.map(stat => ({
    title: stat.title,
    // Format values on the fly (e.g., 45230 -> "R 45,230" or 892400 -> "892.4K")
    value: stat.id === 'spend' 
      ? `R ${stat.value.toLocaleString()}` 
      : stat.value >= 1000 ? `${(stat.value / 1000).toFixed(1)}K` : stat.value.toLocaleString(),
    change: `+${stat.change}%`,
    icon: ICON_LOOKUP[stat.id] || BarChart3 // Attach the react component locally
  }));

  return (
    <div>
      {/* Heading */}
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">Performance Dashboard</h2>
        <p className="text-sm text-gray-400">Real-time metrics calculated from mock Facebook tracking streams.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 my-6">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="bg-[#1C2541] p-6 rounded-xl border border-[#3A506B]/30 hover:border-[#E0A96D]/40 transition-all shadow-xl">
              <div className="flex justify-between items-start">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">{stat.title}</p>
                <Icon className="h-5 w-5 text-[#64DFDF]" />
              </div>
              <p className="text-2xl font-bold mt-2 text-white">{stat.value}</p>
              <span className="text-xs text-emerald-400 font-medium">{stat.change} <span className="text-gray-400">vs last week</span></span>
            </div>
          );
        })}
      </div>

      {/* Sample Data Table Container */}
      <div className="posts-container bg-[#1C2541] rounded-xl border border-[#3A506B]/30 shadow-xl overflow-hidden">
        <div className="p-5 border-b border-[#3A506B]/30 flex justify-between items-center">
          <h3 className="font-bold text-white">Recent Post Activities</h3>
          <span className="text-xs text-gray-400">Showing top results</span>
        </div>
        <div className="p-6 text-center text-gray-400 text-sm">
          {loading ? (
              <p>Loading Posts Matadata...</p>
            ) : (
            (posts.length < 1)? ("No Facebook Posts Ingested yet.") :(
              posts.map((post) => (
                <div key={post._id} className="bg-[#1C2541] my-6 rounded-xl overflow-hidden border border-[#3A506B]/30 shadow-xl">
                  {/* Media Image */}
                  <div className="h-40 bg-gray-800">
                    <img src={post.content.media} alt="Post" className="w-full h-full object-cover" />
                  </div>
        
                  <div className="p-4">
                    <span className="text-[10px] text-[#E0A96D] font-bold uppercase">{post.category}</span>
                    <p className="text-sm text-gray-200 mt-1 line-clamp-2">{post.content.caption}</p>
          
                    {/* Metrics Footer */}
                    <div className="mt-4 flex justify-between border-t border-[#3A506B]/30 pt-3 text-[11px]">
                      <div className="text-center">
                        <p className="text-gray-400 uppercase">Spend</p>
                        <p className="font-bold">R{post.metrics.adSpend}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-gray-400 uppercase">Clicks</p>
                        <p className="font-bold text-[#64DFDF]">{post.metrics.clicks}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-gray-400 uppercase">CTR</p>
                        <p className="font-bold text-emerald-400">
                          {((post.metrics.clicks / post.metrics.impressions) * 100).toFixed(2)}%
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )
          )}
        </div>
      </div>
    </div>
  );
}

export default OverviewTab;