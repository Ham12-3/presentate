import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { transitions } from '@/lib/animations';

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Loading: React.FC<LoadingProps> = ({ size = 'md', className }) => {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  };

  return (
    <div className={cn('flex items-center justify-center', className)}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      >
        <Loader2 className={cn('text-brand-600', sizes[size])} />
      </motion.div>
    </div>
  );
};

export const Skeleton: React.FC<{ className?: string; rounded?: boolean }> = ({ 
  className, 
  rounded = true 
}) => {
  return (
    <div
      className={cn(
        'animate-shimmer bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 bg-[length:1000px_100%]',
        rounded ? 'rounded' : '',
        className
      )}
    />
  );
};

export const SkeletonCard: React.FC = () => {
  return (
    <div className="rounded-xl bg-white border border-neutral-200 p-6 shadow-soft">
      <Skeleton className="h-6 w-3/4 mb-4 rounded-md" />
      <Skeleton className="h-4 w-full mb-2 rounded-md" />
      <Skeleton className="h-4 w-5/6 mb-4 rounded-md" />
      <div className="flex space-x-2 mt-4">
        <Skeleton className="h-8 w-20 rounded-md" />
        <Skeleton className="h-8 w-20 rounded-md" />
      </div>
    </div>
  );
};

export const ProgressBar: React.FC<{ 
  progress: number; 
  className?: string;
  showPercentage?: boolean;
}> = ({ progress, className, showPercentage = true }) => {
  return (
    <div className={cn('w-full', className)}>
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm font-medium text-neutral-700">Progress</span>
        {showPercentage && (
          <span className="text-sm text-neutral-500">{Math.round(progress)}%</span>
        )}
      </div>
      <div className="w-full bg-neutral-200 rounded-full h-2 overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-brand-600 to-brand-700 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={transitions.normal}
        />
      </div>
    </div>
  );
};

export const Spinner: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={cn('flex items-center justify-center p-8', className)}>
      <div className="relative">
        <motion.div
          className="h-12 w-12 rounded-full border-4 border-neutral-200"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        />
        <div className="absolute top-0 left-0 h-12 w-12 rounded-full border-4 border-brand-600 border-t-transparent" />
      </div>
    </div>
  );
};
