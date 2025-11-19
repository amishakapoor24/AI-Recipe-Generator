// This is the backend server. It keeps your API key secret and communicates with Google.

// Import necessary packages
import express from 'express';
import fetch from 'node-fetch';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables from your .env file
dotenv.config();

// Initialize the Express app
const app = express();
const port = 5000;

// Get your secret API Key from the environment variables
const API_KEY = process.env.GEMINI_API_KEY;

// --- Middleware Setup ---
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json()); // Allow the server to understand JSON formatted data

// --- Serve the Frontend ---
// This part makes sure that when someone visits http://localhost:5000, they see your index.html file.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, '/')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});


// --- API Endpoints ---

// Endpoint to handle the recipe text generation
app.post('/generate-recipe', async (req, res) => {
    if (!API_KEY) {
        return res.status(500).json({ error: "API key is not configured. Please check your .env file." });
    }
    try {
        const { prompt, schema } = req.body;
        const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${API_KEY}`;
        
        const payload = {
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
                responseMimeType: "application/json",
                responseSchema: schema
            }
        };

        const apiResponse = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });

        if (!apiResponse.ok) {
            const errorText = await apiResponse.text();
            throw new Error(`Google API failed with status ${apiResponse.status}: ${errorText}`);
        }

        const data = await apiResponse.json();
        res.json(data);

    } catch (error) {
        console.error('Error in /generate-recipe:', error);
        res.status(500).json({ error: 'Failed to generate recipe.' });
    }
});

// Endpoint to handle the image generation
app.post('/generate-image', async (req, res) => {
     if (!API_KEY) {
        return res.status(500).json({ error: "API key is not configured. Please check your .env file." });
    }
    try {
        const { prompt } = req.body;
        const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${API_KEY}`;

        const payload = {
            instances: [{ prompt: prompt }],
            parameters: { "sampleCount": 1 }
        };

        const apiResponse = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        
        if (!apiResponse.ok) {
            const errorText = await apiResponse.text();
            throw new Error(`Google Image API failed with status ${apiResponse.status}: ${errorText}`);
        }

        const data = await apiResponse.json();
        res.json(data);

    } catch (error) {
        console.error('Error in /generate-image:', error);
        res.status(500).json({ error: 'Failed to generate image.' });
    }
});


// --- Start the server ---
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});

