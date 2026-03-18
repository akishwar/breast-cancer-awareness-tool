"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Hero } from "@/components/Hero";
import { FormWizard } from "@/components/FormWizard";

export default function Home() {
  const formRef = useRef<HTMLDivElement>(null);
  const [showForm, setShowForm] = useState(false);

  const startCheck = () => {
    setShowForm(true);
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth" });
    });
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-between pb-24">
      <Hero onStart={startCheck} />

      {showForm && (
        <motion.div
          ref={formRef}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full pt-20 px-4 md:px-8 max-w-5xl"
        >
          <div className="mb-12 text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold mb-4">Risk Assessment Form</h2>
            <p className="text-gray-500 text-lg">
              Answer these simple questions. This process is fully confidential and anonymous.
            </p>
          </div>

          <FormWizard />
        </motion.div>
      )}
    </main>
  );
}
