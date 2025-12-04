import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { FileText, Search, AlertCircle, Inbox } from 'lucide-react';
import Button from './Button';
import { transitions } from '@/lib/animations';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

const iconMap = {
  file: FileText,
  search: Search,
  error: AlertCircle,
  inbox: Inbox,
};

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={transitions.normal}
      className={cn('flex flex-col items-center justify-center py-16 px-4 text-center', className)}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ ...transitions.normal, delay: 0.1 }}
        className="mb-6"
      >
        {icon ? (
          <div className="h-16 w-16 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400">
            {icon}
          </div>
        ) : (
          <div className="h-16 w-16 rounded-full bg-brand-50 flex items-center justify-center">
            <Inbox className="h-8 w-8 text-brand-600" />
          </div>
        )}
      </motion.div>

      <motion.h3
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...transitions.normal, delay: 0.2 }}
        className="text-xl font-semibold text-neutral-900 mb-2"
      >
        {title}
      </motion.h3>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...transitions.normal, delay: 0.3 }}
        className="text-neutral-600 max-w-md mb-6"
      >
        {description}
      </motion.p>

      {action && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...transitions.normal, delay: 0.4 }}
        >
          <Button onClick={action.onClick} size="lg">
            {action.label}
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
};

export default EmptyState;

