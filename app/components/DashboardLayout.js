"use client";
import React, { useState } from 'react';
import { 
  BarChart3, 
  Search, 
  Menu,
  Sparkles,
  LayoutDashboard,
  X
} from 'lucide-react';

import OverviewTab from './OverviewTab';
import AITab from './AIChatTab';
import './DashboarLayout.css';

export default function DashboardLayout({ session }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const connectedPages = session?.user?.connectedPages || [
    { pageId: "101192359514860", pageName: "Primary Tech Channel" }
  ];
  // Keeping asset state clean if needed by child views
  const [selectedPage] = useState(connectedPages[0]);

  const userInitials = session?.user?.name 
    ? session.user.name.split(" ").map(n => n[0]).join("").toUpperCase()
    : "SM";

  const navigationItems = [
    { id: 'overview', label: 'Metrics Overview', icon: BarChart3 },
    { id: 'ai-insights', label: 'AI Assistant', icon: Sparkles },
  ];

  return (
    <div className="flex h-screen bg-[#0B132B] text-[#F4F5F7] font-sans overflow-hidden">
      
      {/* 1. DESKTOP SIDEBAR */}
      <aside id="side-bar" className="hidden md:flex w-64 bg-[#1C2541] border-r border-[#3A506B]/40 flex-col justify-between z-30">
        <div>
          <div className="p-6 border-b border-[#3A506B]/40 flex items-center gap-3">
            <LayoutDashboard className="text-[#64DFDF] h-6 w-6" /> 
            <h1 className="text-xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-white to-[#64DFDF]">
              Meta<span className="text-[#E0A96D] font-medium ml-1">Analytics</span>
            </h1>
          </div>

          <nav className="p-4 space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <button 
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                    activeTab === item.id 
                      ? 'bg-[#3A506B]/60 text-[#E0A96D] border-l-4 border-[#E0A96D]' 
                      : 'text-gray-400 hover:bg-[#3A506B]/30 hover:text-white'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#3A506B]/40 flex items-center gap-3 bg-[#111A36]">
          {session?.user?.image ? (
            <img 
              src={session.user.image} 
              alt="Avatar" 
              className="h-9 w-9 rounded-full border border-[#E0A96D]/30 object-cover"
            />
          ) : (
            <div className="h-9 w-9 rounded-full bg-[#E0A96D] flex items-center justify-center text-[#0B132B] font-bold">
              {userInitials}
            </div>
          )}
          <div>
            <p className="text-sm font-medium truncate max-w-[140px]">{session?.user?.name || "User Account"}</p>
            <p className="text-xs text-gray-400">Developer</p>
          </div>
        </div>
      </aside>

      {/* 2. MOBILE OVERLAY DROPDOWN MENU */}
      {isMobileMenuOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-[#0B132B]/80 backdrop-blur-sm z-40 md:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          {/* Menu Window */}
          <div className="fixed top-16 left-4 right-4 bg-[#1C2541] border border-[#3A506B]/60 rounded-xl p-4 shadow-2xl z-50 md:hidden animate-in fade-in slide-in-from-top-4 duration-200">
            <p className="text-[10px] font-bold tracking-wider text-gray-400 uppercase mb-3 px-2">Navigation</p>
            <div className="space-y-1">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 rounded-lg text-sm flex items-center gap-3 transition-colors ${
                      activeTab === item.id
                        ? 'bg-[#3A506B]/80 text-[#E0A96D] font-semibold'
                        : 'text-gray-300 hover:bg-[#3A506B]/30 hover:text-white'
                    }`}
                  >
                    <Icon className="h-5 w-5 text-[#64DFDF]" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* 3. MAIN CONTENT CONTAINER */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        <header className="h-16 bg-[#1C2541]/50 backdrop-blur-md px-4 lg:px-8 flex items-center justify-between border-b border-[#3A506B]/30 relative z-50">
          
          <div 
            className="dropdown flex flex-row h-full items-center gap-4"
            style={{display:'none'}}>
            {/* Hamburger Mobile Navigation Toggle */}
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 m-2 bg-[#0B132B] border border-[#3A506B]/50 hover:border-[#E0A96D]/60 text-white rounded-lg transition-colors md:hidden"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5 text-[#E0A96D]" />
              ) : (
                <Menu className="h-5 w-5 text-[#64DFDF]" />
              )}
            </button>

            {/* Quick Search bar */}
            <div className="relative w-44 sm:w-64">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Quick search data..." 
                className="w-full bg-[#0B132B] text-sm text-white pl-10 pr-4 py-2 rounded-full border border-[#3A506B]/50 focus:outline-none focus:border-[#E0A96D] transition-colors"
              />
            </div>
            {/* Mobile avatar */}
            <div className="mobile_avatar float-right ml-2">
              {session?.user?.image ? (
                <img 
                  src={session.user.image} 
                  alt="Avatar" 
                  className="h-9 w-9 rounded-full border border-[#E0A96D]/30 object-cover"
                />
              ) : (
                <div className="h-9 w-9 rounded-full bg-[#E0A96D] flex items-center justify-center text-[#0B132B] font-bold">
                  {userInitials}
                </div>
              )}
            </div>
          </div>

          <div className="assessment-badge flex items-center gap-2 text-xs bg-[#E0A96D]/10 text-[#E0A96D] px-3 py-1.5 rounded-full font-semibold border border-[#E0A96D]/30">
            <span className="h-2 w-2 rounded-full bg-[#E0A96D] animate-pulse"></span>
            Assessment Mode
          </div>
        </header>

        {/* 4. ACTIVE SUB-TAB VIEW CANVAS */}
        <div className="p-4 lg:p-8 flex-1 space-y-8">
          {activeTab === 'overview' ? (
            <OverviewTab activePageId={selectedPage?.pageId} />
          ) : (
            <AITab activePageId={selectedPage?.pageId} />
          )}
        </div>
      </main>
    </div>
  );
}