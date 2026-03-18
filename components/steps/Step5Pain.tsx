"use client";

import { motion } from "framer-motion";
import { YesNoGroup } from "../YesNoGroup";

export function Step5Pain() {
    return (
        <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="flex flex-col gap-2"
        >
            <h2 className="text-3xl font-bold mb-4">Pain or Discomfort</h2>
            <YesNoGroup fieldKey="persistentPain" question="Do you have persistent pain in one spot?" />
            <YesNoGroup fieldKey="painNotPeriods" question="Is this pain unrelated to your menstrual period?" />
        </motion.div>
    );
}
