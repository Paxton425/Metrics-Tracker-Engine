"use client";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0B132B] px-4">
      {/* Container Card */}
      <div className="w-full max-w-md bg-[#1C2541] rounded-2xl border border-[#3A506B]/40 p-8 shadow-2xl text-center">
        
        {/* Header Text */}
        <h1 className="text-2xl font-bold text-white mb-2 tracking-wide">
          Meta Ads Assistant
        </h1>
        <p className="text-[#5BC0BE] text-sm mb-8">
          Connect your account to initialize database metrics sync.
        </p>

        {/* The Action Button */}
        <button
          onClick={() => signIn("facebook", { callbackUrl: "/" })}
          className="w-full px-6 py-4 bg-[#3A506B] hover:bg-[#3A506B]/80 text-white font-semibold rounded-xl border border-[#5BC0BE]/20 shadow-lg hover:shadow-[#5BC0BE]/10 transition-all active:scale-[0.98]"
        >
          Connect Facebook Business Page
        </button>

        {/* Small Footer Notice */}
        <p className="text-xs text-gray-400 mt-6 leading-relaxed">
          Secured via Facebook Login for Business.<br />
          Requires access to Page insights and metrics profiles.
        </p>

      </div>
    </div>
  );
}