"use client";

import { useForm } from "@/context/FormContext";
import { motion } from "framer-motion";

export function ProgressBar({ totalSteps }: { totalSteps: number }) {
    const { currentStep } = useForm();

    const percentage = Math.min(100, Math.max(0, ((currentStep - 1) / (totalSteps - 1)) * 100));

    return (
        <div className="w-full bg-gray-200 dark:bg-zinc-800 h-2 rounded-full overflow-hidden mt-4 mb-8">
            <motion.div
                className="h-full bg-medical-blue"
                initial={{ width: 0 }}
                animate={{ width: `${percentage}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
            />
        </div>
    );
}
