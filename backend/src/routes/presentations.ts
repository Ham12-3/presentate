import express, { Response } from 'express';
import { body, validationResult } from 'express-validator';
import { generatePresentation } from '../services/presentationService.js';
import { AuthRequest } from '../middleware/auth.js';
import { presentationLimiter } from '../middleware/rateLimiter.js';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

// Helper function to sanitize user input
function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '') // Remove < and > characters
    .trim()
    .slice(0, 1000); // Limit length
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

interface GenerateRequest extends AuthRequest {
  body: {
    topic: string;
    numSlides: number;
    audience: string;
    tone: string;
  };
}

// Download presentation file - REQUIRES AUTHENTICATION
router.get('/download/:fileName', authenticateToken, (req: AuthRequest, res: Response) => {
  try {
    const { fileName } = req.params;
    const userId = req.user!.id;
    
    // Sanitize filename to prevent directory traversal
    const sanitizedFileName = path.basename(fileName);
    
    // Validate file ownership - file must start with user's ID
    if (!sanitizedFileName.startsWith(`presentation_${userId}_`)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    // Validate file extension
    if (!sanitizedFileName.endsWith('.pptx')) {
      return res.status(400).json({ error: 'Invalid file type' });
    }
    
    const filePath = path.join(__dirname, '../../generated_presentations', sanitizedFileName);
    
    // Additional security: Ensure path is within allowed directory (prevent path traversal)
    const resolvedPath = path.resolve(filePath);
    const allowedDir = path.resolve(path.join(__dirname, '../../generated_presentations'));
    if (!resolvedPath.startsWith(allowedDir)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found' });
    }
    
    // Send file with proper headers
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.presentationml.presentation');
    res.setHeader('Content-Disposition', `attachment; filename="${sanitizedFileName}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff'); // Prevent MIME sniffing
    res.sendFile(filePath);
  } catch (error: any) {
    console.error('Error downloading file:', error);
    // Don't expose internal error details
    res.status(500).json({ error: 'Failed to download file' });
  }
});

// Generate presentation - with rate limiting
router.post('/generate', presentationLimiter, [
  body('topic').trim().isLength({ min: 3, max: 200 }).escape(), // Escape HTML
  body('numSlides').isInt({ min: 3, max: 50 }),
  body('audience').trim().isLength({ min: 2, max: 100 }).escape(),
  body('tone').trim().isLength({ min: 2, max: 50 }).escape()
], async (req: GenerateRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { topic, numSlides, audience, tone } = req.body;
    const userId = req.user!.id;

    // Sanitize all inputs
    const sanitizedTopic = sanitizeInput(topic);
    const sanitizedAudience = sanitizeInput(audience);
    const sanitizedTone = sanitizeInput(tone);

    // Validate numSlides is within safe range
    const safeNumSlides = Math.min(Math.max(parseInt(numSlides.toString()), 3), 50);

    const isDevelopment = process.env.NODE_ENV === 'development';
    if (isDevelopment) {
      console.log(`Generating presentation for user ${userId}: ${sanitizedTopic}`);
    }

    // Set a longer timeout for this specific route (AI generation takes time)
    req.setTimeout(180000); // 3 minutes
    res.setTimeout(180000);

    const result = await generatePresentation(
      sanitizedTopic,
      safeNumSlides,
      sanitizedAudience,
      sanitizedTone,
      userId
    );

    res.json({
      success: true,
      downloadUrl: `http://localhost:8000/api/presentations/download/${result.fileName}`,
      fileName: result.fileName,
      slides: result.slides
    });
  } catch (error: any) {
    console.error('Error generating presentation:', error);
    // Don't expose internal error details
    const isDevelopment = process.env.NODE_ENV === 'development';
    res.status(500).json({ 
      error: 'Failed to generate presentation',
      message: isDevelopment ? error.message : undefined
    });
  }
});

export default router;

