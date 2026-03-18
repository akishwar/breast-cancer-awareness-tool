"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

export interface FormData {
    age: number | null;
    gender: string;
    city: string;
    lumpFelt: "yes" | "no" | null;
    armpitLump: "yes" | "no" | null;
    painlessLump: "yes" | "no" | null;
    lumpGrowing: "yes" | "no" | null;
    nippleDischarge: "yes" | "no" | null;
    bloodyDischarge: "yes" | "no" | null;
    nippleInward: "yes" | "no" | null;
    skinDimpling: "yes" | "no" | null;
    skinRedness: "yes" | "no" | null;
    skinSwelling: "yes" | "no" | null;
    persistentPain: "yes" | "no" | null;
    painNotPeriods: "yes" | "no" | null;
    breastChange: "yes" | "no" | null;
    oneLooksDifferent: "yes" | "no" | null;
    familyHistory: "yes" | "no" | null;
    previousLump: "yes" | "no" | null;
    previousBiopsy: "yes" | "no" | null;
    hasMammogram: "yes" | "no" | null;
    biradsScore: string | null;
}

const defaultFormData: FormData = {
    age: null,
    gender: "",
    city: "",
    lumpFelt: null,
    armpitLump: null,
    painlessLump: null,
    lumpGrowing: null,
    nippleDischarge: null,
    bloodyDischarge: null,
    nippleInward: null,
    skinDimpling: null,
    skinRedness: null,
    skinSwelling: null,
    persistentPain: null,
    painNotPeriods: null,
    breastChange: null,
    oneLooksDifferent: null,
    familyHistory: null,
    previousLump: null,
    previousBiopsy: null,
    hasMammogram: null,
    biradsScore: null
};

interface FormContextType {
    formData: FormData;
    updateFormData: (newData: Partial<FormData>) => void;
    currentStep: number;
    setCurrentStep: (step: number) => void;
    resetForm: () => void;
}

const FormContext = createContext<FormContextType>({
    formData: defaultFormData,
    updateFormData: () => { },
    currentStep: 1,
    setCurrentStep: () => { },
    resetForm: () => { }
});

export const FormProvider = ({ children }: { children: ReactNode }) => {
    const [formData, setFormData] = useState<FormData>(defaultFormData);
    const [currentStep, setCurrentStep] = useState(1);

    const updateFormData = (newData: Partial<FormData>) => {
        setFormData((prev) => ({ ...prev, ...newData }));
    };

    const resetForm = () => {
        setFormData(defaultFormData);
        setCurrentStep(1);
    };

    return (
        <FormContext.Provider value={{ formData, updateFormData, currentStep, setCurrentStep, resetForm }}>
            {children}
        </FormContext.Provider>
    );
};

export const useForm = () => useContext(FormContext);
