"use client";

import { motion } from "framer-motion";
import { ArrowRight, Check, Activity, HeartPulse, ShieldCheck, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function Hero({ onStart }: { onStart: () => void }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <div className="relative w-full min-h-screen overflow-hidden bg-gradient-to-br from-[#f8fafc] via-[#e2e8f0] to-[#cbd5e1] dark:from-[#3b27ba] dark:via-[#5c4dff] dark:to-[#809fff] text-gray-900 dark:text-white flex flex-col justify-center font-sans py-20 px-4 md:px-8 transition-colors duration-500">
      {/* Background abstract elements to simulate the 3D depth */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-300/30 dark:bg-[#2a1b80] rounded-full blur-[100px] opacity-60"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-pink-300/30 dark:bg-[#9ba8ff] rounded-full blur-[100px] opacity-40"></div>
      <div className="absolute top-[30%] left-[20%] w-[300px] h-[600px] bg-indigo-300/30 dark:bg-pink-500/20 rounded-full blur-[120px] opacity-50 rotate-45"></div>

      <div className="absolute top-6 right-6 z-50">
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="p-3 rounded-full bg-white/50 dark:bg-white/10 backdrop-blur-md border border-gray-300 dark:border-white/20 shadow-lg hover:bg-white/80 dark:hover:bg-white/20 transition flex items-center justify-center text-gray-800 dark:text-white"
          aria-label="Toggle Dark Mode"
        >
          {mounted && theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>

      <div className="max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 items-center z-10 relative">
        
        {/* Left Side: Headline & Graphic */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="flex flex-col relative"
        >
          {/* Main aesthetic graphic representation (mocking the skeleton with a sleek data node) */}
          <div className="relative w-full aspect-square max-w-[400px] mx-auto lg:mx-0 flex items-center justify-center mb-8">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-full border border-gray-400/50 dark:border-white/20 border-dashed"
            />
            <motion.div 
              animate={{ rotate: -360 }}
              transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
              className="absolute inset-8 rounded-[40px] border border-gray-300/50 dark:border-white/10"
            />
            <div className="w-48 h-48 bg-gradient-to-tr from-pink-400 to-indigo-400 rounded-full shadow-[0_0_80px_rgba(79,70,229,0.3)] dark:shadow-[0_0_80px_rgba(236,72,153,0.5)] flex items-center justify-center">
              <HeartPulse size={80} className="text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]" />
            </div>
            
            {/* Glowing nodes (similar to UI image) */}
            <div className="absolute top-[20%] right-[15%] w-4 h-4 bg-lime-400 rounded-full shadow-[0_0_15px_#a3e635]"></div>
            <div className="absolute bottom-[25%] left-[10%] w-3 h-3 bg-pink-400 rounded-full shadow-[0_0_15px_#f472b6]"></div>
            <div className="absolute top-[60%] right-[10%] w-2 h-2 bg-indigo-500 dark:bg-white rounded-full shadow-[0_0_10px_gray] dark:shadow-[0_0_10px_white]"></div>
          </div>

          <div className="flex gap-3 mb-6 flex-wrap justify-center lg:justify-start">
            <span className="px-4 py-1.5 rounded-full bg-white/50 dark:bg-white/10 backdrop-blur-md border border-gray-300 dark:border-white/10 text-sm font-medium">Global Health</span>
            <span className="px-4 py-1.5 rounded-full bg-white/50 dark:bg-white/10 backdrop-blur-md border border-gray-300 dark:border-white/10 text-sm font-medium text-pink-600 dark:text-pink-200">Breast Cancer</span>
            <span className="px-4 py-1.5 rounded-full bg-white/50 dark:bg-white/10 backdrop-blur-md border border-gray-300 dark:border-white/10 text-sm font-medium">Prevention</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1] mb-6 text-center lg:text-left drop-shadow-sm dark:drop-shadow-md">
            Health Journey <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-pink-500 dark:from-white dark:to-pink-200">Starts Here</span>
          </h1>

          <p className="text-lg md:text-xl text-gray-700 dark:text-white/80 mb-10 max-w-lg text-center lg:text-left">
            Ready to take control of your health? Early detection saves lives. 
            Just a few simple steps to understand your breast cancer risk.
          </p>

          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onStart}
            className="group cursor-pointer flex items-center justify-between w-full max-w-[340px] p-2 pr-4 bg-white/60 dark:bg-white/10 backdrop-blur-xl border border-gray-300 dark:border-white/20 rounded-[40px] shadow-xl dark:shadow-2xl mx-auto lg:mx-0 overflow-hidden"
          >
            <span className="pl-6 text-xl font-medium tracking-wide text-gray-900 dark:text-white">Get an Assessment Now</span>
            <div className="flex gap-2 text-gray-400 dark:text-white/50 px-4">
               <ArrowRight size={20} className="group-hover:text-indigo-600 dark:group-hover:text-white transition-colors" />
               <ArrowRight size={20} className="group-hover:text-indigo-600 dark:group-hover:text-white transition-colors delay-75" />
            </div>
            <div className="w-14 h-14 bg-indigo-600 dark:bg-white rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(79,70,229,0.4)] dark:shadow-[0_0_15px_rgba(255,255,255,0.4)] group-hover:scale-110 transition-transform flex-shrink-0">
               <Check size={28} strokeWidth={3} className="text-white dark:text-[#3b27ba]" />
            </div>
          </motion.div>
        </motion.div>

        {/* Right Side: Glassmorphism Info Dashboard */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, type: "spring" }}
          className="bg-white/60 dark:bg-white/10 backdrop-blur-xl border border-gray-300 dark:border-white/20 rounded-[40px] p-6 lg:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.1)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] w-full max-w-[480px] mx-auto"
        >
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-pink-400 to-medical-red border-2 border-white/50 flex items-center justify-center shadow-md">
                <HeartPulse className="text-white" size={28} />
              </div>
              <div>
                <p className="text-gray-500 dark:text-white/70 text-sm font-medium">Awareness</p>
                <h3 className="text-2xl font-bold tracking-wide">Dashboard</h3>
              </div>
            </div>
            <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-white/10 flex items-center justify-center border border-indigo-200 dark:border-white/20">
              <Activity size={18} className="text-indigo-600 dark:text-lime-300" />
            </div>
          </div>

          <div className="bg-white/80 dark:bg-white/5 rounded-3xl p-4 mb-6 border border-gray-200 dark:border-white/10 flex justify-between items-center shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-lime-500 dark:bg-lime-400 shadow-[0_0_8px_#84cc16] dark:shadow-[0_0_8px_#a3e635]"></div>
              <span className="font-semibold text-lg">1 in 8 Women</span>
            </div>
            <span className="text-sm font-medium px-3 py-1 bg-gray-100 dark:bg-white/10 rounded-full text-gray-700 dark:text-white">Lifetime Risk</span>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-white/80 dark:bg-white/10 backdrop-blur-md rounded-[28px] p-5 border border-gray-200 dark:border-white/10 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <span className="text-sm font-medium text-gray-500 dark:text-white/80">Survival Rate</span>
                <Activity size={18} className="text-pink-500 dark:text-pink-300" />
              </div>
              <div>
                <h4 className="text-3xl font-bold mb-1 tracking-tight text-indigo-900 dark:text-white">99%</h4>
                <p className="text-xs text-gray-500 dark:text-white/60 leading-tight">If detected early and localized.</p>
              </div>
            </div>

            <div className="bg-white/80 dark:bg-white/10 backdrop-blur-md rounded-[28px] p-5 border border-gray-200 dark:border-white/10 relative overflow-hidden shadow-sm">
               <div className="absolute top-[-20px] right-[-20px] w-20 h-20 bg-lime-200 dark:bg-lime-400/20 blur-xl rounded-full"></div>
               <div className="flex justify-between items-start mb-4">
                <span className="text-sm font-medium text-gray-500 dark:text-white/80">Early Checks</span>
                <ShieldCheck size={18} className="text-lime-600 dark:text-lime-400 relative z-10" />
              </div>
              <div className="relative z-10">
                <h4 className="text-3xl font-bold mb-1 tracking-tight text-indigo-900 dark:text-white drop-shadow-sm">Yes</h4>
                <p className="text-xs text-gray-500 dark:text-white/60 leading-tight">Monthly self-exams are critical.</p>
              </div>
            </div>
          </div>

          <div className="w-full bg-white/80 dark:bg-white/5 rounded-[30px] p-2 border border-gray-200 dark:border-white/10 flex items-center relative shadow-sm">
             <div className="w-1/3 text-center py-3 text-sm font-medium text-gray-500 dark:text-white/60">Risk</div>
             <div className="w-1/3 text-center py-3 text-sm font-medium text-gray-500 dark:text-white/60">Signs</div>
             <div className="w-1/3 text-center py-3 text-sm font-medium text-white dark:text-black bg-indigo-600 dark:bg-lime-400 rounded-[24px] shadow-[0_5px_15px_rgba(79,70,229,0.3)] dark:shadow-[0_5px_15px_rgba(163,230,53,0.3)]">Prevention</div>
          </div>

        </motion.div>
      </div>
    </div>
  );
}
