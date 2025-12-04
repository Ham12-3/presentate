import dotenv from 'dotenv';
dotenv.config();

async function listAvailableModels() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.error('GEMINI_API_KEY not set');
    return;
  }

  try {
    // Try v1 endpoint first
    let response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`
    );
    
    if (!response.ok) {
      // Try v1beta if v1 fails
      console.log('v1 endpoint failed, trying v1beta...');
      response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
      );
    }
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    
    if (data.models && data.models.length > 0) {
      console.log('\n=== Available Gemini Models ===\n');
      data.models.forEach((model: any) => {
        const modelName = model.name.replace('models/', '');
        console.log(`✓ ${modelName}`);
        if (model.displayName) {
          console.log(`  Display: ${model.displayName}`);
        }
        if (model.supportedGenerationMethods) {
          console.log(`  Methods: ${model.supportedGenerationMethods.join(', ')}`);
        }
        console.log('');
      });
      
      // Show recommended models for generateContent
      const generateContentModels = data.models.filter((m: any) => 
        m.supportedGenerationMethods?.includes('generateContent')
      );
      
      if (generateContentModels.length > 0) {
        console.log('\n=== Recommended Models for generateContent ===\n');
        generateContentModels.forEach((model: any) => {
          const modelName = model.name.replace('models/', '');
          console.log(`  → ${modelName}`);
        });
        console.log('');
      } else {
        console.log('\n⚠ No models explicitly marked with generateContent support\n');
      }
    } else {
      console.error('No models found in response:', JSON.stringify(data, null, 2));
    }
  } catch (error: any) {
    console.error('Error fetching models:', error.message);
    console.error('Full error:', error);
  }
}

listAvailableModels();
