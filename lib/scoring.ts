import { FormData } from "@/context/FormContext";

export type RiskLevel = "LOW" | "MODERATE" | "HIGH";

export interface RiskDetails {
    riskLevel: RiskLevel;
    score: number | null;
    reasons: string[];
    method: "BIRADS" | "SYMPTOMS";
}

export function calculateRiskDetails(data: FormData): RiskDetails {
    // BI-RADS OVERRIDE check first
    if (data.hasMammogram === "yes" && data.biradsScore) {
        const score = data.biradsScore;
        if (score === "4" || score === "5") {
            return {
                riskLevel: "HIGH",
                score: null,
                reasons: [`BI-RADS score ${score} reported`],
                method: "BIRADS",
            };
        }
        if (score === "3") {
            return {
                riskLevel: "MODERATE",
                score: null,
                reasons: [`BI-RADS score ${score} reported`],
                method: "BIRADS",
            };
        }
        if (score === "1" || score === "2") {
            return {
                riskLevel: "LOW",
                score: null,
                reasons: [`BI-RADS score ${score} reported`],
                method: "BIRADS",
            };
        }
        // If Not Sure (0 or other), we fall back to symptom scoring
    }

    let score = 0;
    const reasons: string[] = [];

    if (data.lumpFelt === "yes" || data.armpitLump === "yes") {
        score += 5;
        reasons.push("Lump detected (breast or armpit)");
    }
    if (data.painlessLump === "yes") {
        score += 3;
        reasons.push("Painless lump reported");
    }
    if (data.bloodyDischarge === "yes") {
        score += 4;
        reasons.push("Bloody nipple discharge");
    } else if (data.nippleDischarge === "yes") {
        score += 1; // Generic discharge point
        reasons.push("Nipple discharge");
    }

    if (data.skinDimpling === "yes") {
        score += 4;
        reasons.push("Skin dimpling or puckering");
    }
    if (data.nippleInward === "yes") {
        score += 3;
        reasons.push("Nipple inversion");
    }
    if (data.familyHistory === "yes") {
        score += 3;
        reasons.push("Family history of breast/ovarian cancer");
    }
    if (data.persistentPain === "yes") {
        score += 1;
        reasons.push("Persistent localized pain");
    }
    if (data.breastChange === "yes" || data.oneLooksDifferent === "yes") {
        score += 2; // Extra point for shape change
        reasons.push("Recent size/shape changes or asymmetry");
    }

    if (score >= 8) {
        return { riskLevel: "HIGH", score, reasons, method: "SYMPTOMS" };
    }
    if (score >= 4) {
        return { riskLevel: "MODERATE", score, reasons, method: "SYMPTOMS" };
    }
    return { riskLevel: "LOW", score, reasons, method: "SYMPTOMS" };
}

export function calculateRisk(data: FormData): RiskLevel {
    return calculateRiskDetails(data).riskLevel;
}
