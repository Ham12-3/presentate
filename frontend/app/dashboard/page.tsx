'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { authAPI, presentationAPI } from '@/lib/api';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import FormWizard from '@/components/features/FormWizard';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';
import { Sparkles, FileText, Download, CheckCircle2, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import PresentationPreview from '@/components/features/PresentationPreview';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [presentationSlides, setPresentationSlides] = useState<any[]>([]);

  // Form state
  const [topic, setTopic] = useState('');
  const [numSlides, setNumSlides] = useState(10);
  const [audience, setAudience] = useState('');
  const [tone, setTone] = useState('professional');

  useEffect(() => {
    const currentUser = authAPI.getCurrentUser();
    if (!currentUser) {
      router.push('/login');
    } else {
      setUser(currentUser);
    }
  }, [router]);

  const handleGenerate = async () => {
    setLoading(true);
    setShowSuccess(false);
    setDownloadUrl('');

    try {
      const result = await presentationAPI.generate({
        topic,
        numSlides,
        audience,
        tone,
      });

      // Use the downloadUrl directly from the response (already includes full URL)
      setDownloadUrl(result.downloadUrl);
      setPresentationSlides(result.slides || []); // Store slides for preview
      setShowSuccess(true);
      toast.success('Presentation generated successfully!');
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to generate presentation';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!downloadUrl) {
      toast.error('No download URL available');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Please log in to download');
        router.push('/login');
        return;
      }

      toast.loading('Preparing download...', { id: 'download' });

      const response = await fetch(downloadUrl, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        if (response.status === 401) {
          toast.error('Authentication required. Please log in again.', { id: 'download' });
          router.push('/login');
          return;
        }
        throw new Error(`Download failed: ${response.statusText}`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = downloadUrl.split('/').pop() || 'presentation.pptx';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success('Download started!', { id: 'download' });
    } catch (error: any) {
      console.error('Download error:', error);
      toast.error(error.message || 'Failed to download presentation', { id: 'download' });
    }
  };

  const handleLogout = () => {
    authAPI.logout();
    router.push('/');
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  const wizardSteps = [
    {
      id: 'topic',
      title: 'Choose Your Topic',
      description: 'What would you like to create a presentation about?',
    },
    {
      id: 'details',
      title: 'Set the Details',
      description: 'Customize your presentation settings',
    },
    {
      id: 'review',
      title: 'Review & Generate',
      description: 'Review your settings and generate your presentation',
    },
  ];

  const renderStepContent = (stepIndex: number) => {
    switch (stepIndex) {
      case 0:
        return (
          <div className="space-y-6">
            <Input
              label="Presentation Topic"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., AI in Healthcare, Climate Change Solutions, Digital Marketing Strategies"
              required
              helperText="Be specific about what you want to present"
            />
            <div className="p-4 bg-brand-50 rounded-lg border border-brand-200">
              <p className="text-sm text-brand-800">
                <strong>Tip:</strong> The more specific your topic, the better the AI can generate relevant content.
              </p>
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Number of Slides
              </label>
              <input
                type="range"
                min="5"
                max="30"
                value={numSlides}
                onChange={(e) => setNumSlides(parseInt(e.target.value))}
                className="w-full h-2 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-brand-600"
              />
              <div className="flex justify-between text-xs text-neutral-500 mt-1">
                <span>5</span>
                <span className="font-semibold text-brand-600">{numSlides} slides</span>
                <span>30</span>
              </div>
            </div>

            <Input
              label="Target Audience"
              type="text"
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="e.g., Business executives, Students, General public"
              required
              helperText="Who will be viewing this presentation?"
            />

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Tone
              </label>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {['professional', 'casual', 'friendly', 'formal', 'simple'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTone(t)}
                    className={`
                      px-4 py-3 rounded-lg border-2 transition-all text-sm font-medium
                      ${
                        tone === t
                          ? 'border-brand-600 bg-brand-50 text-brand-700'
                          : 'border-neutral-300 bg-white text-neutral-700 hover:border-neutral-400'
                      }
                    `}
                  >
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <Card>
              <div className="space-y-4">
                <div className="flex items-center space-x-3 pb-4 border-b border-neutral-200">
                  <div className="h-12 w-12 rounded-lg bg-brand-100 flex items-center justify-center">
                    <FileText className="h-6 w-6 text-brand-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-neutral-900">Topic</h4>
                    <p className="text-sm text-neutral-600">{topic || 'Not set'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-neutral-500 mb-1">Slides</p>
                    <p className="font-semibold text-neutral-900">{numSlides}</p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-500 mb-1">Audience</p>
                    <p className="font-semibold text-neutral-900">{audience || 'Not set'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-neutral-500 mb-1">Tone</p>
                    <p className="font-semibold text-neutral-900 capitalize">{tone}</p>
                  </div>
                </div>
              </div>
            </Card>

            {showSuccess && downloadUrl && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 bg-success-50 border border-success-200 rounded-lg"
              >
                <div className="flex items-start space-x-3">
                  <CheckCircle2 className="h-6 w-6 text-success-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-success-900 mb-2">
                      Presentation Generated!
                    </h4>
                    <p className="text-sm text-success-700 mb-4">
                      Your presentation is ready to download.
                    </p>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setShowPreview(true)}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-neutral-100 text-neutral-700 rounded-lg hover:bg-neutral-200 transition-colors text-sm font-medium"
                      >
                        <Eye className="h-4 w-4" />
                        <span>Preview</span>
                      </button>
                      <button
                        onClick={handleDownload}
                        className="inline-flex items-center space-x-2 px-4 py-2 bg-success-600 text-white rounded-lg hover:bg-success-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Download className="h-4 w-4" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      <Sidebar onLogout={handleLogout} />
      <div className="lg:pl-64">
        <Header user={user} />
        <main className="p-6 lg:p-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto"
          >
            {/* Welcome Section */}
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-neutral-900 mb-2">
                Create New Presentation
              </h1>
              <p className="text-neutral-600">
                Let AI help you create a professional presentation in minutes
              </p>
            </div>

            {/* Form Wizard */}
            <Card className="p-8">
              <FormWizard
                steps={wizardSteps}
                onSubmit={handleGenerate}
                isLoading={loading}
              >
                {(stepIndex) => renderStepContent(stepIndex)}
              </FormWizard>
            </Card>
          </motion.div>
        </main>
      </div>

      {/* Presentation Preview Modal */}
      <PresentationPreview
        slides={presentationSlides}
        topic={topic}
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        onDownload={handleDownload}
      />
    </div>
  );
}
