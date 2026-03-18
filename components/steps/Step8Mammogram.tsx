"use client";

import { useForm } from "@/context/FormContext";
import { motion } from "framer-motion";
import { YesNoGroup } from "../YesNoGroup";

const biradsOptions = ["0", "1", "2", "3", "4", "5", "Not Sure"];

export function Step8Mammogram() {
    const { formData, updateFormData } = useForm();

    return (
        <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="flex flex-col gap-2"
        >
            <h2 className="text-3xl font-bold mb-2">Recent Mammogram (Optional)</h2>
            <p className="text-gray-500 mb-4">Do you have a recent mammogram report?</p>

            <YesNoGroup fieldKey="hasMammogram" question="Do you have a recent mammogram test result?" />

            {formData.hasMammogram === "yes" && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mt-6 p-4 rounded-xl bg-gray-50 dark:bg-zinc-800 border-2 border-gray-100 dark:border-zinc-700"
                >
                    <label className="text-lg font-medium block mb-4">If known, what is your BI-RADS score?</label>
                    <div className="flex flex-wrap gap-3">
                        {biradsOptions.map((opt) => (
                            <button
                                type="button"
                                key={opt}
                                onClick={() => updateFormData({ biradsScore: opt })}
                                className={`py-3 px-6 rounded-lg font-semibold transition-all ${formData.biradsScore === opt
                                        ? "bg-medical-blue text-white shadow-md shadow-blue-500/20"
                                        : "bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 hover:border-medical-blue hover:text-medical-blue"
                                    }`}
                            >
                                {opt}
                            </button>
                        ))}
                    </div>
                </motion.div>
            )}
        </motion.div>
    );
}
