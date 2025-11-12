const express = require('express');
const { AzureOpenAI } = require('openai');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(express.json());

app.use(cors());

// Azure OpenAI Configuration
const endpoint = "https://sailpointchatbot.cognitiveservices.azure.com/";
const apiKey = process.env.AZURE_OPENAI_API_KEY;
const deployment = "gpt-4.1";
const apiVersion = "2024-12-01-preview";

// Initialize Azure OpenAI client
const client = new AzureOpenAI({
  apiVersion,
  endpoint,
  apiKey
});

// Chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, systemPrompt, temperature, maxTokens } = req.body;

    // Validation
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ 
        error: 'Messages array is required and must not be empty' 
      });
    }

    // Build messages array with system prompt
    const formattedMessages = [
      {
        role: "system",
        content: systemPrompt || "You are a helpful assistant."
      },
      ...messages
    ];

    // Call Azure OpenAI
    const response = await client.chat.completions.create({
      messages: formattedMessages,
      max_completion_tokens: maxTokens || 13107,
      temperature: temperature !== undefined ? temperature : 1.0,
      top_p: 1.0,
      frequency_penalty: 0.0,
      presence_penalty: 0.0,
      model: deployment
    });

    // Return the response
    res.json({
      success: true,
      message: response.choices[0].message.content,
      usage: response.usage,
      model: response.model
    });

  } catch (error) {
    console.error('Error calling Azure OpenAI:', error);
    res.status(500).json({ 
      success: false,
      error: error.message || 'Internal server error' 
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', service: 'Azure OpenAI Chat API' });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Chat endpoint: http://localhost:${PORT}/api/chat`);
});

module.exports = app;