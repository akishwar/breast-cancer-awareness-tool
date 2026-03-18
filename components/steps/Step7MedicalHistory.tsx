"use client";

import { motion } from "framer-motion";
import { YesNoGroup } from "../YesNoGroup";

export function Step7MedicalHistory() {
    return (
        <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="flex flex-col gap-2"
        >
            <h2 className="text-3xl font-bold mb-4">Medical History</h2>
            <YesNoGroup fieldKey="familyHistory" question="Do you have a family history of breast or ovarian cancer?" />
            <YesNoGroup fieldKey="previousLump" question="Have you had a breast lump before?" />
            <YesNoGroup fieldKey="previousBiopsy" question="Have you ever had a breast biopsy?" />
        </motion.div>
    );
}
