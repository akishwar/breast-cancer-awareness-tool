"use client";

import { useForm } from "@/context/FormContext";
import { motion } from "framer-motion";
import { YesNoGroup } from "../YesNoGroup";

export function Step2Lump() {
    const { formData } = useForm();

    const hasLump = formData.lumpFelt === "yes" || formData.armpitLump === "yes";

    return (
        <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="flex flex-col gap-2"
        >
            <h2 className="text-3xl font-bold mb-4">Lump or Mass</h2>

            <YesNoGroup fieldKey="lumpFelt" question="Do you feel a lump or thickening in your breast?" />
            <YesNoGroup fieldKey="armpitLump" question="Do you feel a lump in your armpit?" />

            {hasLump && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="border-l-4 border-medical-pink pl-4 ml-2 mt-4"
                >
                    <p className="text-sm text-gray-500 mb-2 uppercase tracking-wide font-semibold">More details about the lump</p>
                    <YesNoGroup fieldKey="painlessLump" question="Is it painless?" />
                    <YesNoGroup fieldKey="lumpGrowing" question="Is it growing or changing in size?" />
                </motion.div>
            )}
        </motion.div>
    );
}
