'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronRight, ChevronLeft } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { cn } from '@/lib/utils';

interface Step {
  id: string;
  title: string;
  description: string;
}

interface FormWizardProps {
  steps: Step[];
  children: (stepIndex: number) => React.ReactNode;
  onSubmit: () => void;
  isLoading?: boolean;
}

const FormWizard: React.FC<FormWizardProps> = ({
  steps,
  children,
  onSubmit,
  isLoading = false,
}) => {
  const [currentStep, setCurrentStep] = useState(0);

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = () => {
    onSubmit();
  };

  const isLastStep = currentStep === steps.length - 1;
  const isFirstStep = currentStep === 0;

  return (
    <div className="w-full">
      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          {steps.map((step, index) => (
            <React.Fragment key={step.id}>
              <div className="flex items-center">
                <div
                  className={cn(
                    'flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all',
                    index < currentStep
                      ? 'bg-brand-600 border-brand-600 text-white'
                      : index === currentStep
                      ? 'border-brand-600 bg-brand-50 text-brand-600'
                      : 'border-neutral-300 bg-white text-neutral-400'
                  )}
                >
                  {index < currentStep ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <span className="font-semibold">{index + 1}</span>
                  )}
                </div>
                <div className="ml-3 hidden sm:block">
                  <p
                    className={cn(
                      'text-sm font-medium',
                      index <= currentStep ? 'text-neutral-900' : 'text-neutral-500'
                    )}
                  >
                    {step.title}
                  </p>
                  <p className="text-xs text-neutral-500">{step.description}</p>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    'flex-1 h-0.5 mx-4 transition-all',
                    index < currentStep ? 'bg-brand-600' : 'bg-neutral-300'
                  )}
                />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Step content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-neutral-900 mb-2">
              {steps[currentStep].title}
            </h3>
            <p className="text-neutral-600">{steps[currentStep].description}</p>
          </div>

          <div className="min-h-[300px]">
            {children(currentStep)}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-6 border-t border-neutral-200">
        <Button
          variant="ghost"
          onClick={prevStep}
          disabled={isFirstStep}
          className={cn(isFirstStep && 'invisible')}
        >
          <ChevronLeft className="h-4 w-4 mr-2" />
          Previous
        </Button>

        {isLastStep ? (
          <Button
            onClick={handleSubmit}
            isLoading={isLoading}
            size="lg"
          >
            Generate Presentation
          </Button>
        ) : (
          <Button onClick={nextStep} size="lg">
            Next
            <ChevronRight className="h-4 w-4 ml-2" />
          </Button>
        )}
      </div>
    </div>
  );
};

export default FormWizard;

