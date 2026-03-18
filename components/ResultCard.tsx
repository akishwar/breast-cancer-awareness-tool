"use client";

import { motion } from "framer-motion";
import { RiskLevel } from "@/lib/scoring";

interface ResultCardProps {
    riskLevel: RiskLevel;
}

const config = {
    LOW: {
        badge: "bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-200 dark:border-green-800",
        title: "Low Risk",
        gaugeLabel: "Good",
        gaugeIndex: 0,
        message: "Based on your responses, your risk level is currently low.",
        action: "Continue to monitor your breast health regularly. Perform self-exams monthly and schedule routine check-ups with your doctor.",
    },
    MODERATE: {
        badge: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-900/20 dark:text-amber-200 dark:border-amber-800",
        title: "Moderate Risk",
        gaugeLabel: "Intermediate",
        gaugeIndex: 2,
        message: "Based on your answers, your risk level is moderate. This does NOT mean you have cancer.",
        action: "You should consider speaking with a healthcare professional to discuss your symptoms and whether further screening (like an ultrasound or mammogram) is recommended.",
    },
    HIGH: {
        badge: "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-200 dark:border-red-800",
        title: "High Risk",
        gaugeLabel: "High Risk",
        gaugeIndex: 3,
        message: "Based on your answers, you have significant risk factors. This does NOT mean you have cancer.",
        action: "We strongly recommend that you consult a doctor immediately for a comprehensive physical examination and proper diagnostic screening.",
    },
};

export function ResultCard({ riskLevel }: ResultCardProps) {
    const data = config[riskLevel] || config.LOW;

    return (
        <motion.div
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="max-w-3xl mx-auto rounded-2xl p-6 md:p-8 border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm"
        >
            <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="text-2xl md:text-3xl font-semibold text-gray-900 dark:text-white">
                    Assessment Result
                </h2>
                <span className={`px-3 py-1 rounded-full border text-sm font-semibold ${data.badge}`}>
                    {data.title}
                </span>
            </div>

            <p className="text-gray-700 dark:text-gray-300 mb-6">
                {data.message}
            </p>

            <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">Stamina Gauge</span>
                    <span className="text-sm text-gray-600 dark:text-gray-300">{data.gaugeLabel}</span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                    {["Good", "Normal", "Intermediate", "High Risk"].map((label, idx) => (
                        <div
                            key={label}
                            className={`h-2 rounded-full ${idx <= data.gaugeIndex
                                    ? idx === 0
                                        ? "bg-green-500"
                                        : idx === 1
                                            ? "bg-yellow-400"
                                            : idx === 2
                                                ? "bg-orange-500"
                                                : "bg-red-500"
                                    : "bg-gray-200 dark:bg-zinc-800"
                                }`}
                        />
                    ))}
                </div>

                <div className="mt-3 grid grid-cols-4 text-[11px] text-gray-500 dark:text-gray-400">
                    <span>Good</span>
                    <span className="text-center">Normal</span>
                    <span className="text-center">Intermediate</span>
                    <span className="text-right">High Risk</span>
                </div>
            </div>

            <div className="bg-gray-50 dark:bg-zinc-800/60 p-5 rounded-xl border border-gray-200 dark:border-zinc-800">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2 text-sm uppercase tracking-wide">
                    Suggested Next Step
                </h3>
                <p className="text-gray-700 dark:text-gray-300">
                    {data.action}
                </p>
            </div>
        </motion.div>
    );
}
