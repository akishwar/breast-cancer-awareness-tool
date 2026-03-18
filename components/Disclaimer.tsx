"use client";

import { AlertTriangle } from "lucide-react";

export function Disclaimer() {
    return (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 p-4 mt-8 rounded-r-lg max-w-3xl mx-auto flex items-start gap-4">
            <AlertTriangle className="text-yellow-500 mt-1 flex-shrink-0" size={24} />
            <div>
                <h4 className="font-bold text-yellow-800 dark:text-yellow-400">Important Medical Disclaimer</h4>
                <p className="text-sm text-yellow-700 dark:text-yellow-500 mt-1">
                    This tool is designed to provide breast health awareness and risk assessment based on generalized statistical factors. <strong>This is NOT a medical diagnosis, and it cannot replace a consultation with a qualified healthcare professional.</strong>
                </p>
            </div>
        </div>
    );
}
