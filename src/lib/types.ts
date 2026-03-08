export interface LegalAnalysis {
  caseSummary: string;
  caseType: string;
  applicableLaws: { act: string; section: string; description: string }[];
  courtHierarchy: string;
  appealGuidance: string;
  bailGuidance: string;
  writPetition: string;
  requiredDocuments: string[];
  riskLevel: "Low" | "Medium" | "High";
  winProbability: number;
  keyAdvice: string;
}

export type EvidenceStatus = "yes" | "no" | "not_sure";
