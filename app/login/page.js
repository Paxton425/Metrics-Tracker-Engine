"use client";

import React, { useState } from "react";
import { signIn } from "next-auth/react";
import { LayoutDashboard, ShieldCheck, RefreshCw } from "lucide-react";

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    setIsLoading(true);
    try {
      await signIn("facebook", { callbackUrl: "/" });
    } catch (error) {
      console.error("Login failed:", error);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B132B] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background glows */}
      <div className="absolute inset-0 bg-[radial-gradient(at_top_left,#64DFDF_0%,transparent_50%)] opacity-10" />
      <div className="absolute inset-0 bg-[radial-gradient(at_bottom_right,#E0A96D_0%,transparent_50%)] opacity-10" />

      <div className="w-full max-w-md relative z-10">
        {/* Login Card */}
        <div className="bg-[#1C2541]/90 backdrop-blur-xl border border-[#3A506B]/60 rounded-3xl shadow-2xl p-10">
          {/* Header */}
          <div className="flex flex-col items-center mb-10">
            <div className="h-16 w-16 bg-[#0F1A38] border border-[#3A506B] rounded-2xl flex items-center justify-center mb-6 shadow-inner">
              <LayoutDashboard className="text-[#64DFDF] h-9 w-9" />
            </div>

            <h1 className="text-3xl font-bold text-white tracking-tight">
              Meta<span className="text-[#E0A96D]">Analytics</span>
            </h1>
            <p className="text-gray-400 text-sm mt-2 text-center max-w-[260px]">
              Connect your Facebook assets and unlock powerful campaign insights
            </p>
          </div>

          {/* Login Button */}
          <button
            onClick={handleLogin}
            disabled={isLoading}
            className="w-full group flex items-center justify-center gap-3 bg-[#1877F2] hover:bg-[#166FE5] active:bg-[#0E5CC2] disabled:bg-[#1877F2]/70 text-white font-semibold py-4 px-6 rounded-2xl transition-all duration-200 shadow-lg shadow-[#1877F2]/30 hover:shadow-xl hover:-translate-y-0.5 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <RefreshCw className="h-5 w-5 animate-spin" />
                <span>Connecting to Facebook...</span>
              </>
            ) : (
              <>
                <svg
                  className="h-6 w-6"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
                <span className="text-base">Continue with Facebook</span>
              </>
            )}
          </button>

          {/* Security footer */}
          <div className="mt-8 flex gap-3 text-left">
            <ShieldCheck className="h-5 w-5 text-[#64DFDF] mt-0.5 flex-shrink-0" />
            <div className="text-xs text-gray-400 leading-relaxed">
              Secured by official Facebook Login for Business.<br />
              Read-only access to Pages and analytics data.
            </div>
          </div>
        </div>

        {/* Subtle footer text */}
        <p className="text-center text-gray-500 text-xs mt-8">
          Protected by NextAuth • Enterprise-grade security
        </p>
      </div>
    </div>
  );
}