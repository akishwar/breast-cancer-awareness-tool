"use client";

import { motion } from "framer-motion";
import { YesNoGroup } from "../YesNoGroup";

export function Step3NippleChanges() {
    return (
        <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="flex flex-col gap-2"
        >
            <h2 className="text-3xl font-bold mb-4">Nipple Changes</h2>
            <YesNoGroup fieldKey="nippleDischarge" question="Is there any discharge from your nipple?" />
            <YesNoGroup fieldKey="bloodyDischarge" question="Is it bloody or clear?" />
            <YesNoGroup fieldKey="nippleInward" question="Has the nipple recently turned inward (inverted)?" />
        </motion.div>
    );
}
