"use client";

import { useForm, FormData } from "@/context/FormContext";
import { motion } from "framer-motion";

interface YesNoGroupProps {
    fieldKey: keyof FormData;
    question: string;
}

export function YesNoGroup({ fieldKey, question }: YesNoGroupProps) {
    const { formData, updateFormData } = useForm();

    const value = formData[fieldKey];

    return (
        <div className="flex flex-col gap-2 my-4 sm:px-4">
            <h3 className="text-lg font-medium text-gray-800 dark:text-gray-200">{question}</h3>
            <div className="grid grid-cols-2 gap-3">
                <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => updateFormData({ [fieldKey]: "yes" })}
                    className={`p-3 rounded-xl border transition text-base font-semibold ${value === "yes"
                            ? "border-medical-blue bg-medical-softblue dark:bg-blue-900/40 text-medical-blue dark:text-blue-300"
                            : "border-gray-200 dark:border-zinc-700 hover:border-gray-300 dark:hover:border-zinc-600 text-gray-600 dark:text-gray-300"
                        }`}
                >
                    Yes
                </motion.button>
                <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => updateFormData({ [fieldKey]: "no" })}
                    className={`p-3 rounded-xl border transition text-base font-semibold ${value === "no"
                            ? "border-medical-blue bg-medical-softblue dark:bg-blue-900/40 text-medical-blue dark:text-blue-300"
                            : "border-gray-200 dark:border-zinc-700 hover:border-gray-300 dark:hover:border-zinc-600 text-gray-600 dark:text-gray-300"
                        }`}
                >
                    No
                </motion.button>
            </div>
        </div>
    );
}
