'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { X, Download } from 'lucide-react';

interface Slide {
  title: string;
  bullets: string[];
  speakerNotes?: string;
  imageSuggestion?: string;
}

interface PresentationPreviewProps {
  slides: Slide[];
  topic: string;
  isOpen: boolean;
  onClose: () => void;
  onDownload?: () => void;
}

const PresentationPreview: React.FC<PresentationPreviewProps> = ({
  slides,
  topic,
  isOpen,
  onClose,
  onDownload,
}) => {
  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-neutral-200">
          <div>
            <h2 className="text-2xl font-bold text-neutral-900">{topic}</h2>
            <p className="text-sm text-neutral-500 mt-1">
              {slides.length} slides
            </p>
          </div>
          <div className="flex items-center space-x-2">
            {onDownload && (
              <button
                onClick={onDownload}
                className="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors flex items-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>Download</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-neutral-100 transition-colors"
            >
              <X className="h-5 w-5 text-neutral-600" />
            </button>
          </div>
        </div>

        {/* Preview Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Title Slide */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="aspect-video bg-gradient-to-br from-brand-600 to-accent-500 rounded-xl p-8 flex flex-col items-center justify-center text-white shadow-lg"
            >
              <h1 className="text-3xl font-bold text-center mb-4">{topic}</h1>
              <p className="text-brand-100 text-sm">Created with Presentate AI</p>
            </motion.div>

            {/* Content Slides */}
            {slides.map((slide, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="aspect-video bg-white border-2 border-neutral-200 rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow"
              >
                <div className="h-full flex flex-col">
                  <h3 className="text-xl font-bold text-neutral-900 mb-4 pb-3 border-b border-neutral-200">
                    {slide.title}
                  </h3>
                  <ul className="flex-1 space-y-2">
                    {slide.bullets.map((bullet, bulletIndex) => (
                      <li key={bulletIndex} className="flex items-start space-x-2">
                        <span className="text-brand-600 mt-1">•</span>
                        <span className="text-neutral-700 text-sm">{bullet}</span>
                      </li>
                    ))}
                  </ul>
                  {slide.speakerNotes && (
                    <div className="mt-4 pt-4 border-t border-neutral-200">
                      <p className="text-xs text-neutral-500 italic">
                        {slide.speakerNotes}
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default PresentationPreview;

