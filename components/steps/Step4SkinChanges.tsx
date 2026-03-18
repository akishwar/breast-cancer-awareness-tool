"use client";

import { motion } from "framer-motion";
import { YesNoGroup } from "../YesNoGroup";

export function Step4SkinChanges() {
    return (
        <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="flex flex-col gap-2"
        >
            <h2 className="text-3xl font-bold mb-4">Skin Changes</h2>
            <YesNoGroup fieldKey="skinDimpling" question="Do you notice skin dimpling (looks like an orange peel)?" />
            <YesNoGroup fieldKey="skinRedness" question="Is there unusual redness or a rash?" />
            <YesNoGroup fieldKey="skinSwelling" question="Is there noticeable swelling in part of the breast?" />
        </motion.div>
    );
}
