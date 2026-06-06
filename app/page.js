"use client";
import React, { useState } from 'react';
import { 
  BarChart3, 
  Search, 
  Menu,
  Sparkles,
  LayoutDashboard
} from 'lucide-react';

import { getServerSession } from "next-auth";
import { authOptions } from "./api/auth/[...nextauth]/options";

import OverviewTab from './components/OverviewTab.js'
import AITab from './components/AIChatTab';
import './page.css';

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  const [activeTab, setActiveTab] = useState('overview');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false); // Controls mobile menu state

  return (
    <div className="flex h-screen bg-[#0B132B] text-[#F4F5F7] font-sans overflow-hidden">
      
      {/* 1. SIDEBAR */}
      <aside id="side-bar" className="w-64 bg-[#1C2541] border-r border-[#3A506B]/40 flex flex-col justify-between">
        <div>
          {/* Logo / Title */}
          <div className="p-6 border-b border-[#3A506B]/40 flex items-center gap-3">
            <LayoutDashboard className="text-[#64DFDF] h-6 w-6" /> 
            <h1 className="text-xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-white to-[#64DFDF]">
              Meta<span className="text-[#E0A96D] font-medium ml-1">Analytics</span>
            </h1>
          </div>

          {/* Navigation Items */}
          <nav className="p-4 space-y-2">
            <button 
              onClick={() => setActiveTab('overview')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'overview' 
                  ? 'bg-[#3A506B]/60 text-[#E0A96D] border-l-4 border-[#E0A96D]' 
                  : 'text-gray-400 hover:bg-[#3A506B]/30 hover:text-white'
              }`}
            >
              <BarChart3 className="h-5 w-5" />
              Metrics Overview
            </button>
            <button 
              onClick={() => setActiveTab('ai-insights')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'ai-insights' 
                  ? 'bg-[#3A506B]/60 text-[#E0A96D] border-l-4 border-[#E0A96D]' 
                  : 'text-gray-400 hover:bg-[#3A506B]/30 hover:text-white'
              }`}
            >
              <Sparkles className="h-5 w-5" />
              AI Assistant
            </button>
          </nav>
        </div>

        {/* User profile footer section */}
        <div className="p-4 border-t border-[#3A506B]/40 flex items-center gap-3 bg-[#111A36]">
          <div className="h-9 w-9 rounded-full bg-[#E0A96D] flex items-center justify-center text-[#0B132B] font-bold">
            {(session?.user?.avatar)? (<image src={session?.user?.avatar}/>):SM}
          </div>
          <div>
            <p className="text-sm font-medium">{session?.user?.name}</p>
            <p className="text-xs text-gray-400">{session?.user?.role}</p>
          </div>
        </div>
      </aside>

      {/* 2. MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        
        {/* Top bar / Search Header */}
        <header className="h-16 bg-[#1C2541]/50 backdrop-blur-md px-4 lg:px-8 md:gap-1 flex items-center justify-between border-b border-[#3A506B]/30">
          <div className='flex flex-row h-full items-center relative'>
            
            {/* Dropdown Wrapper Container */}
            <div style={{display: 'none'}} className="dropdown h-full">
              <button 
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className='mobile-memu h-full px-2'
              >
                <Menu className='text-gray-400' />
              </button>
              
              {/* Conditional dropdown content renderer */}
              {isDropdownOpen && (
                <div className="dropdown-content">
                  <a 
                    href="#overview" 
                    className={activeTab === 'overview' ? 'active-link' : ''}
                    onClick={(e) => {
                      e.preventDefault();
                      setActiveTab('overview');
                      setIsDropdownOpen(false);
                    }}
                  >
                    <BarChart3 className="h-4 w-4" />
                    Metrics Overview
                  </a>
                  <a 
                    href="#ai-insights" 
                    className={activeTab === 'ai-insights' ? 'active-link' : ''}
                    onClick={(e) => {
                      e.preventDefault();
                      setActiveTab('ai-insights');
                      setIsDropdownOpen(false);
                    }}
                  >
                    <Sparkles className="h-4 w-4" />
                    AI Assistant
                  </a>
                </div>
              )}
            </div>

            <div className="relative w-72">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Quick search data..." 
                className="w-full bg-[#0B132B] text-sm text-white pl-10 pr-4 py-2 rounded-full border border-[#3A506B]/50 focus:outline-none focus:border-[#E0A96D] transition-colors"
              />
            </div>
          </div>
          <div className="assessment-badge flex items-center gap-2 text-xs bg-[#E0A96D]/10 text-[#E0A96D] px-3 py-1.5 rounded-full font-semibold border border-[#E0A96D]/30">
            <span className="h-2 w-2 rounded-full bg-[#E0A96D] animate-pulse"></span>
            Assessment Mode
          </div>
        </header>

        {/* Dynamic Dashboard Body */}
        <div className="p-4 lg:p-8 flex-1 space-y-8">
          
          {activeTab === 'overview' ? (
            <OverviewTab />
          ) : (
            <AITab />
          )}

        </div>
      </main>
    </div>
  );
}