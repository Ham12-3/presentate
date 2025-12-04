import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Lazy initialization - validate only when needed
let genAI: GoogleGenerativeAI | null = null;

function getGenAI(): GoogleGenerativeAI {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not set in environment variables. Please check your .env file in the backend directory.');
    }
    genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
}

// Cache for the working model
let cachedModel: any = null;
let cachedModelName: string | null = null;
let triedModels: string[] = [];

// Cache for available models
let availableModels: string[] | null = null;

/**
 * Fetch available models from the API
 */
async function fetchAvailableModels(): Promise<string[]> {
  if (availableModels) {
    return availableModels;
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set');
  }

  try {
    // Try v1 endpoint first
    let response: Response;
    try {
      response = await fetch(
        `https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    } catch (fetchError: any) {
      // If fetch itself fails (network error), try v1beta
      console.log('v1 endpoint network error, trying v1beta...');
      response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );
    }
    
    if (!response.ok) {
      // Try v1beta if v1 fails
      if (response.status === 404 || response.status >= 500) {
        console.log('v1 endpoint failed, trying v1beta for model list...');
        response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
      }
    }
    
    if (!response.ok) {
      throw new Error(`Failed to fetch models: ${response.status} ${response.statusText}`);
    }
    
    const data: any = await response.json();
    
    if (data.models && data.models.length > 0) {
      // Filter models that support generateContent
      const models = data.models
        .filter((m: any) => 
          m.supportedGenerationMethods?.includes('generateContent') ||
          !m.supportedGenerationMethods // Include if not specified
        )
        .map((m: any) => m.name.replace('models/', ''))
        .filter((name: string) => name); // Remove empty names
      
      if (models.length > 0) {
        availableModels = models;
        console.log(`✓ Found ${models.length} available models: ${models.join(', ')}`);
        return models;
      }
    }
    
    throw new Error('No models with generateContent support found');
  } catch (error: any) {
    console.error('Error fetching available models:', error.message);
    console.log('Falling back to common model names...');
    // Fallback to newer model names based on what's typically available
    return ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash', 'gemini-1.5-flash', 'gemini-1.5-pro'];
  }
}

/**
 * Get a working Gemini model with fallback mechanism
 * Tries multiple model names in order of preference
 */
async function getModel() {
  // Return cached model if available
  if (cachedModel && cachedModelName) {
    return cachedModel;
  }

  const genAIInstance = getGenAI();
  
  // Try models in order of preference
  const modelNames = [
    'gemini-1.5-flash',      // Fast, commonly available
    'gemini-1.5-pro',        // Better quality
    'gemini-1.0-pro',        // Older but stable
    'gemini-pro',            // Legacy
  ];

  // Filter out already tried models
  const modelsToTry = modelNames.filter(name => !triedModels.includes(name));

  for (const modelName of modelsToTry) {
    const model = genAIInstance.getGenerativeModel({ model: modelName });
    console.log(`Trying Gemini model: ${modelName}`);
    cachedModel = model;
    cachedModelName = modelName;
    return model;
  }
  
  throw new Error('No available Gemini models found. Please check your API key and model availability. Run: npx tsx src/utils/listGeminiModels.ts to see available models.');
}

/**
 * Helper function to retry with next model if current one fails
 */
async function executeWithModelFallback<T>(
  operation: (model: any) => Promise<T>
): Promise<T> {
  // Fetch available models dynamically
  const modelNames = await fetchAvailableModels();
  
  const genAIInstance = getGenAI();
  let lastError: any = null;

  for (const modelName of modelNames) {
    try {
      const model = genAIInstance.getGenerativeModel({ model: modelName });
      const result = await operation(model);
      
      // Success! Cache this model
      if (!cachedModelName || cachedModelName !== modelName) {
        console.log(`✓ Successfully using Gemini model: ${modelName}`);
        cachedModel = model;
        cachedModelName = modelName;
      }
      
      return result;
    } catch (error: any) {
      lastError = error;
      const errorMessage = error.message || '';
      
      if (
        errorMessage.includes('404') ||
        errorMessage.includes('not found') ||
        errorMessage.includes('is not found for API version')
      ) {
        console.log(`✗ Model ${modelName} not available, trying next...`);
        triedModels.push(modelName);
        continue;
      }
      // If it's a different error (not model-related), throw it
      throw error;
    }
  }
  
  throw new Error(
    `No available Gemini models found. Tried: ${modelNames.join(', ')}. ` +
    `Last error: ${lastError?.message}. ` +
    `Run: npx tsx src/utils/listGeminiModels.ts to see available models.`
  );
}

interface Slide {
  title: string;
  bullets: string[];
}

interface RefinedSlide extends Slide {
  speakerNotes: string;
  imageSuggestion: string;
}

/**
 * Generate presentation outline based on user prompt
 */
export async function generateOutline(
  topic: string,
  numSlides: number,
  audience: string,
  tone: string
): Promise<Slide[]> {
  const prompt = `You are a professional presentation designer. Create a ${numSlides}-slide presentation outline on the topic: "${topic}".

Requirements:
- Audience: ${audience}
- Tone: ${tone}
- Number of slides: ${numSlides}

Return ONLY a valid JSON array with this exact structure (no markdown, no code blocks):
[
  {
    "title": "Slide title here",
    "bullets": ["Bullet point 1", "Bullet point 2", "Bullet point 3"]
  }
]

Make sure:
- Each slide has a clear, engaging title
- Each slide has 3-5 concise bullet points
- The flow is logical and progressive
- Content is appropriate for the audience and tone
- Return valid JSON only, no other text`;

  return executeWithModelFallback(async (model) => {
    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // Clean the response (remove markdown code blocks if present)
      let cleanedText = text.trim();
      if (cleanedText.startsWith('```json')) {
        cleanedText = cleanedText.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      } else if (cleanedText.startsWith('```')) {
        cleanedText = cleanedText.replace(/```\n?/g, '');
      }

      const outline: Slide[] = JSON.parse(cleanedText);
      return outline;
    } catch (error: any) {
      console.error('Gemini API error:', error);
      throw new Error(`Failed to generate outline: ${error.message}`);
    }
  });
}

/**
 * Refine slide content and add speaker notes
 */
export async function refineSlideContent(
  slide: Slide,
  topic: string,
  audience: string,
  tone: string
): Promise<RefinedSlide> {
  const prompt = `You are refining a presentation slide. 

Topic: ${topic}
Audience: ${audience}
Tone: ${tone}

Current slide:
Title: ${slide.title}
Bullets: ${slide.bullets.join(', ')}

Return ONLY valid JSON with this exact structure:
{
  "title": "Refined title (keep it concise)",
  "bullets": ["Refined bullet 1", "Refined bullet 2", "Refined bullet 3"],
  "speakerNotes": "Detailed speaker notes for this slide (2-3 sentences)",
  "imageSuggestion": "Brief description of a suitable image for this slide"
}

Make bullets concise (max 8 words each). Return valid JSON only, no markdown.`;

  try {
    return await executeWithModelFallback(async (model) => {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      let text = response.text().trim();

      // Clean markdown if present
      if (text.startsWith('```json')) {
        text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '');
      } else if (text.startsWith('```')) {
        text = text.replace(/```\n?/g, '');
      }

      const refined: RefinedSlide = JSON.parse(text);
      return refined;
    });
  } catch (error: any) {
    console.error('Gemini refinement error:', error);
    // Fallback to original slide if refinement fails
    return {
      ...slide,
      speakerNotes: '',
      imageSuggestion: ''
    };
  }
}

