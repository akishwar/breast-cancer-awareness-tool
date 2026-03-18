"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "@/context/FormContext";
import { motion, AnimatePresence } from "framer-motion";
import { ProgressBar } from "./ProgressBar";
import { ChevronLeft, ArrowRight } from "lucide-react";

import { Step1BasicInfo } from "./steps/Step1BasicInfo";
import { Step2Lump } from "./steps/Step2Lump";
import { Step3NippleChanges } from "./steps/Step3NippleChanges";
import { Step4SkinChanges } from "./steps/Step4SkinChanges";
import { Step5Pain } from "./steps/Step5Pain";
import { Step6BreastChanges } from "./steps/Step6BreastChanges";
import { Step7MedicalHistory } from "./steps/Step7MedicalHistory";
import { Step8Mammogram } from "./steps/Step8Mammogram";
import { calculateRiskDetails } from "@/lib/scoring";

const TOTAL_STEPS = 8;

export function FormWizard() {
    const router = useRouter();
    const { currentStep, setCurrentStep, formData } = useForm();

    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleNext = () => {
        if (currentStep < TOTAL_STEPS) {
            setCurrentStep(currentStep + 1);
        } else {
            submitForm();
        }
    };

    const handleBack = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
        }
    };

    const submitForm = () => {
        setIsSubmitting(true);
        const details = calculateRiskDetails(formData);

        // Save to localStorage
        const report = {
            riskLevel: details.riskLevel,
            date: new Date().toISOString(),
            scoreData: formData,
            riskDetails: details,
        };
        localStorage.setItem("bcRiskReport", JSON.stringify(report));

        setTimeout(() => {
            router.push("/result");
        }, 1000);
    };

    const isValidCurrentStep = () => {
        if (currentStep === 1) {
            return formData.age !== null && formData.gender !== "";
        }
        if (currentStep === 2) {
            return (
                formData.lumpFelt !== null &&
                formData.armpitLump !== null &&
                formData.painlessLump !== null &&
                formData.lumpGrowing !== null
            );
        }
        if (currentStep === 3) {
            return (
                formData.nippleDischarge !== null &&
                formData.bloodyDischarge !== null &&
                formData.nippleInward !== null
            );
        }
        if (currentStep === 4) {
            return (
                formData.skinDimpling !== null &&
                formData.skinRedness !== null &&
                formData.skinSwelling !== null
            );
        }
        if (currentStep === 5) {
            return formData.persistentPain !== null && formData.painNotPeriods !== null;
        }
        if (currentStep === 6) {
            return formData.breastChange !== null && formData.oneLooksDifferent !== null;
        }
        if (currentStep === 7) {
            return (
                formData.familyHistory !== null &&
                formData.previousLump !== null &&
                formData.previousBiopsy !== null
            );
        }
        if (currentStep === 8) {
            if (formData.hasMammogram === null) return false;
            if (formData.hasMammogram === "yes") return formData.biradsScore !== null;
            return true;
        }
        return false;
    };

    const renderStep = () => {
        switch (currentStep) {
            case 1: return <Step1BasicInfo key="step1" />;
            case 2: return <Step2Lump key="step2" />;
            case 3: return <Step3NippleChanges key="step3" />;
            case 4: return <Step4SkinChanges key="step4" />;
            case 5: return <Step5Pain key="step5" />;
            case 6: return <Step6BreastChanges key="step6" />;
            case 7: return <Step7MedicalHistory key="step7" />;
            case 8: return <Step8Mammogram key="step8" />;
            default: return null;
        }
    };

    return (
        <div className="max-w-2xl w-full mx-auto p-6 md:p-8 mb-12 bg-white dark:bg-zinc-900 rounded-[32px] shadow-[0_10px_40px_rgba(0,0,0,0.08)] dark:shadow-[0_10px_40px_rgba(0,0,0,0.5)] border border-gray-100 dark:border-zinc-800 relative">
            <div className="flex items-center justify-between mb-2">
                <p className="font-semibold text-gray-500 text-sm">Step {currentStep} of {TOTAL_STEPS}</p>
                <div className="bg-medical-softpink text-medical-red px-3 py-1 rounded-full text-xs font-bold tracking-wide">
                    CONFIDENTIAL
                </div>
            </div>

            <ProgressBar totalSteps={TOTAL_STEPS} />

            <div className="min-h-[280px]">
                <AnimatePresence mode="wait">
                    {renderStep()}
                </AnimatePresence>
            </div>

            <div className="mt-10 flex items-center justify-between pt-6 border-t border-gray-100 dark:border-zinc-800">
                <button
                    type="button"
                    onClick={handleBack}
                    disabled={currentStep === 1 || isSubmitting}
                    className={`flex items-center gap-2 py-3 px-6 rounded-full font-semibold transition ${currentStep === 1
                            ? "text-gray-300 dark:text-gray-600 cursor-not-allowed"
                            : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-zinc-800"
                        }`}
                >
                    <ChevronLeft size={20} />
                    Back
                </button>

                <motion.button
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleNext}
                    disabled={!isValidCurrentStep() || isSubmitting}
                    className={`flex items-center gap-2 py-3 px-8 rounded-full font-bold text-white shadow-lg transition-all ${!isValidCurrentStep() || isSubmitting
                            ? "bg-gray-400 cursor-not-allowed shadow-none"
                            : "bg-medical-blue hover:bg-blue-700 hover:shadow-blue-500/30"
                        }`}
                >
                    {isSubmitting ? (
                        <span className="animate-pulse">Analyzing...</span>
                    ) : currentStep === TOTAL_STEPS ? (
                        "See Results"
                    ) : (
                        <>
                            Next <ArrowRight size={20} />
                        </>
                    )}
                </motion.button>
            </div>
        </div>
    );
}
