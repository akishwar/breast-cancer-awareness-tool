"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ResultCard } from "@/components/ResultCard";
import { DoctorSuggestions } from "@/components/DoctorSuggestions";
import { Disclaimer } from "@/components/Disclaimer";
import { calculateRiskDetails, RiskDetails, RiskLevel } from "@/lib/scoring";
import { ArrowLeft } from "lucide-react";
import { useForm } from "@/context/FormContext";

export default function ResultPage() {
    const router = useRouter();
    const { resetForm } = useForm();

    const [riskLevel, setRiskLevel] = useState<RiskLevel | null>(null);
    const [riskDetails, setRiskDetails] = useState<RiskDetails | null>(null);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        const data = localStorage.getItem("bcRiskReport");
        if (data) {
            try {
                const parsed = JSON.parse(data);
                if (parsed.riskLevel) {
                    setRiskLevel(parsed.riskLevel);
                    if (parsed.riskDetails) {
                        setRiskDetails(parsed.riskDetails);
                    } else if (parsed.scoreData) {
                        setRiskDetails(calculateRiskDetails(parsed.scoreData));
                    }
                } else {
                    router.push("/");
                }
            } catch (e) {
                router.push("/");
            }
        } else {
            router.push("/");
        }
        setLoaded(true);
    }, [router]);

    const startOver = () => {
        resetForm();
        router.push("/");
    };

    if (!loaded || !riskLevel) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="animate-pulse flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-medical-blue animate-bounce"></div>
                    <div className="w-4 h-4 rounded-full bg-medical-pink animate-bounce delay-75"></div>
                    <div className="w-4 h-4 rounded-full bg-medical-red animate-bounce delay-150"></div>
                </div>
            </div>
        );
    }

    return (
        <main className="min-h-screen pb-24 pt-10 px-4 md:px-8">
            <div className="max-w-5xl mx-auto flex items-center justify-between mb-8">
                <button
                    onClick={startOver}
                    className="flex items-center gap-2 px-4 py-2 hover:bg-gray-200 dark:hover:bg-zinc-800 rounded-lg transition font-medium"
                >
                    <ArrowLeft size={20} /> Start Over
                </button>

                <div />
            </div>

            <ResultCard riskLevel={riskLevel} />

            <div className="max-w-3xl mx-auto mt-8 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Why this result?</h3>
                {riskDetails ? (
                    <>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                            {riskDetails.method === "BIRADS"
                                ? "This assessment used your reported BI-RADS score."
                                : "This assessment is based on the symptom checklist you completed."}
                            {riskDetails.score !== null && ` Total score: ${riskDetails.score}.`}
                        </p>
                        {riskDetails.reasons.length > 0 ? (
                            <ul className="list-disc pl-5 text-gray-700 dark:text-gray-300 space-y-1">
                                {riskDetails.reasons.map((reason) => (
                                    <li key={reason}>{reason}</li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-gray-700 dark:text-gray-300">
                                No high-risk symptoms were selected.
                            </p>
                        )}
                    </>
                ) : (
                    <p className="text-gray-700 dark:text-gray-300">
                        The reasoning details are not available for this report.
                    </p>
                )}
            </div>

            <Disclaimer />

            {riskLevel !== "LOW" && <DoctorSuggestions />}

            {riskLevel === "LOW" && (
                <div className="max-w-4xl mx-auto mt-10 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-3xl p-6 md:p-8 shadow-md">
                    <h3 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">5 Tips for Healthy Breast Care</h3>
                    <ul className="list-disc pl-5 text-gray-700 dark:text-gray-300 space-y-2">
                        <li>Do a monthly self-exam to understand your normal baseline.</li>
                        <li>Maintain a healthy weight with regular activity and balanced meals.</li>
                        <li>Limit alcohol intake and avoid tobacco use.</li>
                        <li>Schedule routine checkups and age-appropriate screenings.</li>
                        <li>Seek medical advice if you notice new lumps, changes, or persistent pain.</li>
                    </ul>
                </div>
            )}
        </main>
    );
}
