import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { transitions } from '@/lib/animations';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  success?: boolean;
  icon?: React.ReactNode;
  helperText?: string;
  floatingLabel?: boolean;
  maxLength?: number;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, success, icon, helperText, floatingLabel = true, maxLength, ...props }, ref) => {
    const [isFocused, setIsFocused] = useState(false);
    const [value, setValue] = useState(props.value || '');
    const inputRef = useRef<HTMLInputElement>(null);
    const hasValue = value && value.toString().length > 0;
    const showLabel = floatingLabel ? (isFocused || hasValue) : true;

    useEffect(() => {
      if (props.value !== undefined) {
        setValue(props.value);
      }
    }, [props.value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setValue(e.target.value);
      if (props.onChange) {
        props.onChange(e);
      }
    };

    return (
      <div className="w-full">
        <div className="relative">
          {icon && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 z-10"
            >
              {icon}
            </motion.div>
          )}
          
          {floatingLabel && label && (
            <motion.label
              initial={false}
              animate={{
                y: showLabel ? (icon ? -32 : -28) : 0,
                x: icon ? 40 : 0,
                scale: showLabel ? 0.85 : 1,
              }}
              transition={transitions.fast}
              className={cn(
                'absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none origin-left',
                icon ? 'left-10' : 'left-3',
                showLabel
                  ? 'text-brand-600 font-medium'
                  : 'text-neutral-500',
                error && showLabel && 'text-error-600',
                success && showLabel && 'text-success-600'
              )}
            >
              {label}
            </motion.label>
          )}

          <motion.input
            ref={(node) => {
              if (typeof ref === 'function') ref(node);
              else if (ref) ref.current = node;
              inputRef.current = node;
            }}
            className={cn(
              'w-full rounded-lg border bg-white px-4 py-3.5 text-neutral-900 transition-all duration-200',
              'placeholder:text-neutral-400',
              'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent',
              icon && 'pl-10',
              floatingLabel && label && showLabel && (icon ? 'pt-5 pb-1.5' : 'pt-5 pb-1.5'),
              error && 'border-error-500 focus:ring-error-500',
              success && 'border-success-500 focus:ring-success-500',
              !error && !success && 'border-neutral-300 hover:border-neutral-400',
              className
            )}
            onFocus={(e) => {
              setIsFocused(true);
              if (props.onFocus) props.onFocus(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              if (props.onBlur) props.onBlur(e);
            }}
            onChange={handleChange}
            value={value}
            maxLength={maxLength}
            {...props}
          />

          <AnimatePresence>
            {success && !error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, x: 10 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.8, x: 10 }}
                transition={transitions.fast}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                <CheckCircle2 className="h-5 w-5 text-success-500" />
              </motion.div>
            )}
            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, x: 10 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.8, x: 10 }}
                transition={transitions.fast}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                <AlertCircle className="h-5 w-5 text-error-500" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Focus ring animation */}
          {isFocused && (
            <motion.div
              className={cn(
                'absolute inset-0 rounded-lg pointer-events-none',
                error ? 'ring-2 ring-error-500/20' : success ? 'ring-2 ring-success-500/20' : 'ring-2 ring-brand-500/20'
              )}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={transitions.fast}
            />
          )}
        </div>

        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              transition={transitions.fast}
              className="mt-1.5 text-sm text-error-600"
            >
              {error}
            </motion.p>
          )}
          {helperText && !error && (
            <p className="mt-1.5 text-sm text-neutral-500">{helperText}</p>
          )}
          {maxLength && (
            <div className="mt-1.5 flex justify-between items-center">
              <span className="text-xs text-neutral-400"></span>
              <span className={cn(
                'text-xs',
                value.toString().length > maxLength * 0.9 ? 'text-warning-600' : 'text-neutral-400'
              )}>
                {value.toString().length} / {maxLength}
              </span>
            </div>
          )}
        </AnimatePresence>
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
