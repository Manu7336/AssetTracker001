import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { Shield, Key, Eye, HelpCircle, Leaf, Lock, Mail } from "lucide-react";

export const AuthScreen: React.FC = () => {
  const { loginEmail, signupEmail, loginGoogle, isOnline, loginLocalGuest } = useApp();
  const [isSignUp, setIsSignUp] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [orgName, setOrgName] = useState("");
  const [role, setRole] = useState<"Admin" | "Manager" | "Staff">("Staff");

  const handleInstantDemo = async () => {
    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);
    try {
      await loginLocalGuest("PNG Guest Officer", "Morobe Highlands Co-op");
      setSuccessMsg("Logged in successfully as Guest Administrator!");
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Instant access failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);

    try {
      if (isSignUp) {
        if (!fullName || !orgName) {
          throw new Error("Full Name and Agricultural Co-op Name are mandatory for registration.");
        }
        await signupEmail(email, password, fullName, orgName, role);
        setSuccessMsg("Account and Agricultural organization successfully authorized!");
      } else {
        await loginEmail(email, password);
      }
    } catch (err: any) {
      console.error(err);
      if (err.message && (err.message.includes("auth/operation-not-allowed") || err.code === "auth/operation-not-allowed")) {
        setErrorMsg("Firebase Configuration TIP: The 'Email/Password' authentication provider has not been turned on yet in your Firebase Console. Please go to your Firebase Console > Authentication > Sign-in method, click 'Add new provider', and enable 'Email/Password'. In the meantime, you can click 'Bypass & Access Instantly as Guest' below to explore the portal fully!");
      } else {
        setErrorMsg(err.message || "Authentication rejected. Please check coordinates and password.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-elegant-bg flex flex-col justify-center items-center p-4 relative overflow-hidden transition-colors duration-200">
      
      {/* Absolute high-elevation ambient graphics representing PNG highlands and agriculture */}
      <div className="absolute top-0 left-0 w-full h-[320px] bg-emerald-950/20 border-b border-emerald-900/20 select-none z-0">
        {/* Subtle decorative peaks */}
        <div className="absolute bottom-0 right-0 left-0 h-28 bg-gradient-to-t from-elegant-bg to-transparent" />
      </div>

      <div className="w-full max-w-md bg-elegant-card border border-emerald-900/25 rounded-2xl shadow-xl p-8 space-y-6 relative z-10 transition-colors">
        
        {/* Logo and Headings */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20 flex items-center justify-center mx-auto shadow-xs">
            <Leaf size={24} className="animate-spin" style={{ animationDuration: "12s" }} />
          </div>
          <h2 className="text-xl font-bold tracking-tight text-white font-sans">
            AgriTrack PNG Portal
          </h2>
          <p className="text-xs text-mono text-zinc-400">
            Papua New Guinea Asset & Livestock Co-operative tracking system.
          </p>
        </div>

        {/* Informational connection bar */}
        {!isOnline && (
          <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-400 text-center text-[10px] font-mono leading-normal">
            OFFLINE PERSISTENCE IS ACTIVE <br />
            You may register credentials cleanly; updates will align when connected to network towers.
          </div>
        )}

        {/* Status Alerts */}
        {errorMsg && (
          <div className="p-3 bg-red-500/10 border border-red-500/25 rounded-lg text-red-400 text-xs font-mono">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/25 rounded-lg text-emerald-400 text-xs font-mono">
            {successMsg}
          </div>
        )}

        {/* Form controls */}
        <form onSubmit={handleAuthSubmit} className="space-y-4 text-xs font-sans">
          
          {isSignUp && (
            <>
              <div className="space-y-1.5">
                <label className="text-zinc-400 font-mono font-medium">Registrant Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="e.g. John Kavieng"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    className="w-full h-10 px-3 bg-elegant-panel border border-emerald-900/30 rounded-lg text-slate-200 outline-none focus:border-emerald-500 text-xs transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-zinc-400 font-mono font-medium">Co-operative Organization Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Highlands Organic Coffee Co-operative"
                  value={orgName}
                  onChange={e => setOrgName(e.target.value)}
                  className="w-full h-10 px-3 bg-elegant-panel border border-emerald-900/30 rounded-lg text-slate-200 outline-none focus:border-emerald-500 text-xs transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-zinc-400 font-mono font-medium">Regulatory Role</label>
                <select
                  value={role}
                  onChange={e => setRole(e.target.value as any)}
                  className="w-full h-10 px-3 bg-elegant-panel border border-emerald-900/30 rounded-lg text-slate-200 outline-none text-xs"
                >
                  <option value="Staff">Field Staff (Vetting checkups, inspections)</option>
                  <option value="Manager">Manager (Supervise farms, dockets, approvals)</option>
                  <option value="Admin">Co-operative Admin (Full access, enroll users)</option>
                </select>
              </div>
            </>
          )}

          <div className="space-y-1.5">
            <label className="text-zinc-400 font-mono font-medium">Authorized Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 text-zinc-500" size={15} />
              <input
                type="email"
                required
                placeholder="e.g. inspector@agritrack.org.pg"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full h-10 pl-9 pr-4 bg-elegant-panel border border-emerald-900/30 rounded-lg text-slate-200 outline-none focus:border-emerald-500 text-xs transition-all animate-none"
              />
            </div>
          </div>

          <div className="space-y-1.5 font-sans">
            <div className="flex justify-between items-center text-xs">
              <label className="text-zinc-400 font-mono font-medium">Security Password</label>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-zinc-500" size={15} />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full h-10 pl-9 pr-4 bg-elegant-panel border border-emerald-900/30 rounded-lg text-slate-200 outline-none focus:border-emerald-500 text-xs transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            id="auth-submit-btn"
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-black font-bold h-11 py-2.5 rounded-lg transition-all cursor-pointer shadow-md disabled:bg-emerald-500/60 font-sans"
          >
            {loading ? "Authenticating security credentials..." : "Build Corporate Account"}
          </button>
        </form>

        {/* Separator and Instant Demo Access Bypass */}
        <div className="space-y-4 pt-2">
          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-emerald-900/20"></div>
            <span className="flex-shrink mx-4 text-zinc-500 text-[10px] font-mono">OR EXPLORE WITH ONE CLICK</span>
            <div className="flex-grow border-t border-emerald-900/20"></div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleInstantDemo}
            className="w-full bg-elegant-panel hover:bg-zinc-800 text-emerald-400 border border-emerald-500/30 font-bold h-11 py-2.5 rounded-lg transition-all cursor-pointer shadow-xs disabled:opacity-50 text-xs font-sans"
          >
            {loading ? "Bypassing..." : "⚡ Bypass & Access Instantly as Guest"}
          </button>
        </div>

        {/* Demo profiles tip panel */}
        <div className="p-3 bg-elegant-panel border border-emerald-900/20 rounded-xl space-y-1 font-mono text-[10px] text-zinc-400 select-none">
          <span className="font-bold text-zinc-300 block">PRO-TIP: QUICK ACCESS GUEST PROFILES</span>
          <p>By clicking "Bypass & Access Instantly", we'll automatically provision a transient credentials block and populate full Papua New Guinea cocoa, coffee and cattle records.</p>
        </div>

      </div>
    </div>
  );
};
