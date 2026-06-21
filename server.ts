import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

// Load environment variables
dotenv.config();

// Create instances
const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini Client
let aiClient: GoogleGenAI | null = null;

function getGeminiClient() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === 'MY_GEMINI_API_KEY') {
      throw new Error('GEMINI_API_KEY is not configured or is using default placeholder. Please configure your Gemini API Key in Settings > Secrets.');
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// -----------------------------------------------------------------------------
// API Endpoints
// -----------------------------------------------------------------------------

// Basic health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// Post endpoint to generate insights based on carbon footprint stats and logged entries
app.post('/api/insights', async (req, res) => {
  try {
    const { footprint, currentHabits, pledgesCompleted } = req.body;

    if (!footprint) {
      return res.status(400).json({ error: 'Missing carbon footprint breakdown data.' });
    }

    const ai = getGeminiClient();

    // Fabricate a thorough prompt for Gemini
    const prompt = `
      You are a high-level Environmental Sustainability Specialist and personal Carbon Footprint Coach.
      Analyze the following user data carefully:
      
      CARBON FOOTPRINT DATA (Annual Metric Tons of CO2e):
      - Transport Emissions: ${footprint.transport} tons CO2e/year
      - Home Energy Emissions: ${footprint.energy} tons CO2e/year
      - Diet & Food Emissions: ${footprint.food} tons CO2e/year
      - Lifestyle & Consumption Emissions: ${footprint.consumption} tons CO2e/year
      - Total Calculated Footprint: ${footprint.total} tons CO2e/year
      
      CURRENT COMPLETED DAILY HABITS:
      ${JSON.stringify(currentHabits || [])}
      
      PLEDGED OR COMPLETED COMMITMENTS:
      ${JSON.stringify(pledgesCompleted || [])}
      
      Provide tailored, professional advice to help this individual understand, prioritize, and systematically reduce their carbon footprint. Compare their total footprint of ${footprint.total} tons CO2e/year to standard average targets (Global: ~4.8 tons, Europe: ~6.8 tons, US: ~15.5 tons) and craft high-impact recommendations.
    `;

    const systemInstruction = `
      You are an eco-advisor who gives clear, practical, structured, and science-grounded sustainability feedback.
      Do not exaggerate; use precise tons of CO2 numbers and offer actionable steps.
      Your response must conform strictly to the JSON schema requested, containing specific insights per categories (transport, energy, food, consumption), custom recommendations list, and a concluding motivational mantra.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            co2ScoreAnalysis: { 
              type: Type.STRING, 
              description: 'A comprehensive evaluation of the user\'s total CO2 emission score compared to global standard targets, specifying major positive callouts and key areas of heavy impact.' 
            },
            transportAdvice: { 
              type: Type.STRING, 
              description: 'Exhaustive and tailored advice addressing the user\'s specific vehicle miles, flights, or transit hours, offering actionable fuel and mileage reductions.' 
            },
            energyAdvice: { 
              type: Type.STRING, 
              description: 'Exhaustive and tailored advice regarding home energy usage, heating sources, solar configurations, and phantom load reductions.' 
            },
            foodAdvice: { 
              type: Type.STRING, 
              description: 'Insights focused on the diet and food waste metrics, providing advice on plant-rich eating and carbon credits of regional foods.' 
            },
            consumptionAdvice: { 
              type: Type.STRING, 
              description: 'Insights based on clothing and electronic shopping stats, specifying ways to embrace recycling or a circular-consumption lifestyle.' 
            },
            tailoredActions: {
              type: Type.ARRAY,
              description: 'A list of 3 specific novel or tailored high-impact carbon offset actions the user could take next.',
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: 'Simple name of the action.' },
                  description: { type: Type.STRING, description: 'Brief description of how to complete it.' },
                  category: { type: Type.STRING, description: 'Must be one of: transport, energy, food, consumption' },
                  estimatedSavingsKgYear: { type: Type.INTEGER, description: 'Approximate CO2 saved annually in kg.' },
                  priority: { type: Type.STRING, description: 'Must be one of: high, medium, low' }
                },
                required: ['title', 'description', 'category', 'estimatedSavingsKgYear', 'priority']
              }
            },
            motivationalEcoMantra: { 
              type: Type.STRING, 
              description: 'A punchy, memorable, modern motivational mantra to spur the user on their sustainable journey.' 
            }
          },
          required: [
            'co2ScoreAnalysis',
            'transportAdvice',
            'energyAdvice',
            'foodAdvice',
            'consumptionAdvice',
            'tailoredActions',
            'motivationalEcoMantra'
          ]
        }
      }
    });

    if (!response.text) {
      throw new Error('Empirical Gemini response stream returned empty.');
    }

    // Try parsing the json output
    const insights = JSON.parse(response.text.trim());
    return res.json(insights);

  } catch (error: any) {
    console.error('Insights endpoint error:', error);
    return res.status(500).json({ 
      error: error.message || 'An error occurred while generating carbon eco-insights.' 
    });
  }
});

// -----------------------------------------------------------------------------
// Vite Middleware / Build Asset Distribution
// -----------------------------------------------------------------------------
async function setupViteOrStaticAndListen() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    // Use Vite's connect middleware to handle request redirection
    app.use(vite.middlewares);
    console.log('Server is running in DEVELOPMENT mode with Vite middleware active.');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('Server is running in PRODUCTION mode serving bundled web assets.');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Application successfully listening on port ${PORT}`);
  });
}

setupViteOrStaticAndListen().catch((error) => {
  console.error('Critical boot failure during initialization:', error);
});
