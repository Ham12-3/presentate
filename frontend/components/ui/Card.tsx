import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { transitions } from '@/lib/animations';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  glow?: boolean;
  padding?: 'sm' | 'md' | 'lg';
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, hover = false, glow = false, padding = 'md', children, ...props }, ref) => {
    const paddingClasses = {
      sm: 'p-4',
      md: 'p-6',
      lg: 'p-8',
    };

    return (
      <motion.div
        ref={ref}
        className={cn(
          'rounded-xl bg-white border border-neutral-200',
          paddingClasses[padding],
          hover && 'cursor-pointer transition-all duration-300',
          glow && 'shadow-glow',
          !glow && 'shadow-soft',
          className
        )}
        whileHover={hover ? { 
          y: -4,
          scale: 1.01,
          transition: transitions.fast,
        } : {}}
        whileTap={hover ? { scale: 0.99 } : {}}
        transition={transitions.normal}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

Card.displayName = 'Card';

export default Card;
