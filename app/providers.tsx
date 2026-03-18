"use client";

import { FormProvider } from "@/context/FormContext";
import { ThemeProvider as NextThemesProvider } from "next-themes";

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <NextThemesProvider attribute="class" defaultTheme="system" enableSystem>
            <FormProvider>{children}</FormProvider>
        </NextThemesProvider>
    );
}
