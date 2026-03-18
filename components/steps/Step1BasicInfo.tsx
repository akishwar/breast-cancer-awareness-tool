"use client";

import { useForm } from "@/context/FormContext";
import { motion } from "framer-motion";

export function Step1BasicInfo() {
    const { formData, updateFormData } = useForm();

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex flex-col gap-5 sm:px-4"
        >
            <h2 className="text-2xl font-bold mb-2">Let's start with the basics</h2>

            <div className="flex flex-col gap-1.5">
                <label htmlFor="age" className="text-sm font-medium text-gray-700 dark:text-gray-300">What is your age?</label>
                <input
                    id="age"
                    type="number"
                    min="1"
                    max="120"
                    value={formData.age || ""}
                    onChange={(e) => updateFormData({ age: parseInt(e.target.value, 10) || null })}
                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-base focus:border-medical-blue focus:ring-1 focus:ring-medical-blue transition outline-none"
                    placeholder="e.g. 45"
                />
            </div>

            <div className="flex flex-col gap-1.5 mt-2">
                <label htmlFor="city" className="text-sm font-medium text-gray-700 dark:text-gray-300">City (For Local Specialist Suggestions)</label>
                <input
                    id="city"
                    type="text"
                    value={formData.city || ""}
                    onChange={(e) => updateFormData({ city: e.target.value })}
                    className="w-full p-3 rounded-xl border border-gray-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-base focus:border-medical-blue focus:ring-1 focus:ring-medical-blue transition outline-none"
                    placeholder="e.g. New York, London"
                />
            </div>

            <div className="flex flex-col gap-1.5 mt-2">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Biological Gender</span>
                <div className="grid grid-cols-2 gap-3">
                    <button
                        type="button"
                        onClick={() => updateFormData({ gender: "female" })}
                        className={`p-3 rounded-xl border transition text-base font-semibold ${formData.gender === "female"
                                ? "border-medical-blue bg-medical-softblue dark:bg-blue-900/40 text-medical-blue dark:text-blue-300"
                                : "border-gray-200 dark:border-zinc-700 hover:border-gray-300 dark:hover:border-zinc-600 text-gray-600 dark:text-gray-300"
                            }`}
                    >
                        Female
                    </button>
                    <button
                        type="button"
                        onClick={() => updateFormData({ gender: "trans" })}
                        className={`p-3 rounded-xl border transition text-base font-semibold ${formData.gender === "trans"
                                ? "border-medical-blue bg-medical-softblue dark:bg-blue-900/40 text-medical-blue dark:text-blue-300"
                                : "border-gray-200 dark:border-zinc-700 hover:border-gray-300 dark:hover:border-zinc-600 text-gray-600 dark:text-gray-300"
                            }`}
                    >
                        Trans
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
