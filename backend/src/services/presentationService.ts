import PptxGenJS from 'pptxgenjs';
import { generateOutline } from './geminiService.js';
import { refineSlideContent } from './geminiService.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface PresentationResult {
  fileName: string;
  filePath: string;
  slides: any[];
}

/**
 * Generate a complete presentation
 */
export async function generatePresentation(
  topic: string,
  numSlides: number,
  audience: string,
  tone: string,
  userId: string
): Promise<PresentationResult> {
  try {
    // Step 1: Generate outline
    console.log('Generating outline...');
    const outline = await generateOutline(topic, numSlides, audience, tone);

    // Step 2: Refine each slide in parallel (much faster than sequential)
    console.log('Refining slides...');
    const refinedSlides = await Promise.all(
      outline.map(slide => refineSlideContent(slide, topic, audience, tone))
    );

    // Step 3: Create PowerPoint
    console.log('Creating PowerPoint...');
    const pptx = new PptxGenJS();

    // Set presentation properties
    pptx.author = 'Presentate AI';
    pptx.company = 'Presentate';
    pptx.title = topic;
    pptx.subject = `Presentation on ${topic}`;

    // Define color scheme
    pptx.defineLayout({ name: 'CUSTOM', width: 10, height: 7.5 });
    pptx.layout = 'CUSTOM';

    // Add title slide
    const titleSlide = pptx.addSlide();
    titleSlide.background = { color: '1E3A8A' }; // Blue background
    titleSlide.addText(topic, {
      x: 0.5,
      y: 2.5,
      w: 9,
      h: 1.5,
      fontSize: 44,
      bold: true,
      color: 'FFFFFF',
      align: 'center',
      valign: 'middle'
    });
    titleSlide.addText(`Created with Presentate AI`, {
      x: 0.5,
      y: 4.5,
      w: 9,
      h: 0.5,
      fontSize: 18,
      color: 'E0E7FF',
      align: 'center'
    });

    // Add content slides
    refinedSlides.forEach((slide, index) => {
      const contentSlide = pptx.addSlide();
      
      // Title
      contentSlide.addText(slide.title, {
        x: 0.5,
        y: 0.5,
        w: 9,
        h: 0.8,
        fontSize: 36,
        bold: true,
        color: '1E3A8A'
      });

      // Bullet points
      const bulletY = 1.8;
      const lineHeight = 0.6;
      slide.bullets.forEach((bullet, bulletIndex) => {
        contentSlide.addText(`• ${bullet}`, {
          x: 0.8,
          y: bulletY + (bulletIndex * lineHeight),
          w: 8.5,
          h: lineHeight,
          fontSize: 20,
          color: '1F2937',
          bullet: { type: 'number', code: '1.' }
        });
      });

      // Add speaker notes if available
      if (slide.speakerNotes) {
        contentSlide.addNotes(slide.speakerNotes);
      }
    });

    // Step 4: Save file
    const fileName = `presentation_${userId}_${Date.now()}.pptx`;
    const outputDir = path.join(__dirname, '../../generated_presentations');
    
    // Ensure directory exists
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const filePath = path.join(outputDir, fileName);
    await pptx.writeFile({ fileName: filePath });
    
    // Check file size (prevent disk space exhaustion)
    const stats = fs.statSync(filePath);
    const fileSizeInMB = stats.size / (1024 * 1024);
    const maxFileSizeMB = 50; // 50MB limit
    
    if (fileSizeInMB > maxFileSizeMB) {
      // Delete oversized file
      fs.unlinkSync(filePath);
      throw new Error(`Generated file exceeds maximum size of ${maxFileSizeMB}MB`);
    }

    return {
      fileName,
      filePath: `/generated_presentations/${fileName}`,
      slides: refinedSlides
    };
  } catch (error: any) {
    console.error('Presentation generation error:', error);
    throw new Error(`Failed to generate presentation: ${error.message}`);
  }
}

