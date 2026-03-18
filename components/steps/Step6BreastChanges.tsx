"use client";

import { motion } from "framer-motion";
import { YesNoGroup } from "../YesNoGroup";

export function Step6BreastChanges() {
    return (
        <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="flex flex-col gap-2"
        >
            <h2 className="text-3xl font-bold mb-4">Size & Shape</h2>
            <YesNoGroup fieldKey="breastChange" question="Have you noticed a recent change in size or shape of your breast?" />
            <YesNoGroup fieldKey="oneLooksDifferent" question="Does one breast look significantly different from the other?" />
        </motion.div>
    );
}
