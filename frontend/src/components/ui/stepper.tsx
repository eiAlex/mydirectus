"use client";

import { Check } from "lucide-react";

interface Step {
  id: string;
  label: string;
}

interface StepperProps {
  steps: Step[];
  currentStep: string;
  completedSteps?: string[];
}

export function Stepper({ steps, currentStep, completedSteps = [] }: StepperProps) {
  const currentIndex = steps.findIndex((s) => s.id === currentStep);

  return (
    <div className="flex items-center gap-2">
      {steps.map((step, idx) => {
        const isCompleted = completedSteps.includes(step.id);
        const isCurrent = step.id === currentStep;
        const isPast = idx < currentIndex;

        return (
          <div key={step.id} className="flex items-center gap-2">
            {idx > 0 && (
              <div
                className={`h-px w-8 ${
                  isPast || isCompleted ? "bg-directus-purple" : "bg-gray-200 dark:bg-gray-700"
                }`}
              />
            )}
            <div className="flex items-center gap-2">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                  isCompleted
                    ? "bg-directus-purple text-white"
                    : isCurrent
                      ? "border-2 border-directus-purple text-directus-purple"
                      : "border-2 border-gray-200 text-gray-400 dark:border-gray-700"
                }`}
              >
                {isCompleted ? <Check size={12} /> : idx + 1}
              </div>
              <span
                className={`text-xs font-medium ${
                  isCurrent
                    ? "text-directus-purple"
                    : isCompleted
                      ? "text-gray-700 dark:text-gray-300"
                      : "text-gray-400 dark:text-gray-500"
                }`}
              >
                {step.label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
