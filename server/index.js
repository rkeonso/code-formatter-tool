import express from 'express';
import cors from 'cors';
import prettier from 'prettier';

const app = express();
const PORT = process.env.PORT || 5001;

const allowedOrigins = [
  'http://localhost:5173',
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(cors({
  origin: process.env.CLIENT_URL ? allowedOrigins : '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
}));

app.use(express.json());

app.get('/', (req, res) => {
  res.send('🚀 Code Formatter API is live and running!');
});

// A custom Express middleware function always takes (req, res, next)
const validateFormatInput = (req, res, next) => {
  const { code } = req.body;

  // 1. Check if code exists
  if (!code || typeof code !== 'string') {
    return res.status(400).json({
      error: 'Invalid Request Body',
      details: 'The "code" field is required and must be a string.',
    });
  }

  // 2. Check if code is empty or just whitespace
  if (code.trim().length === 0) {
    return res.status(400).json({
      error: 'Empty Input',
      details: 'Cannot format empty code blocks.',
    });
  }

  // If validation passes, hand control over to the next middleware/route handler
  next();
};

app.post('/api/format', validateFormatInput, async (req, res) => {
  const { code, config } = req.body;

  if (!code) {
    return res.status(400).json({ error: 'No code provided to format.' });
  }

  try {
    // Run Prettier with dynamic configuration options sent from React
    const formattedCode = await prettier.format(code, {
      parser: 'babel', // Parses standard JavaScript & JSX
      singleQuote: config?.useSingleQuotes ?? true,
      semi: !(config?.removeSemicolons ?? false),
      tabWidth: config?.tabWidth || 2,
    });

    res.json({
      originalCode: code,
      formattedCode: formattedCode,
      rulesApplied: config || {},
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    // Return syntax errors gracefully if the user types invalid JS
    const line = error.loc?.line || null;
    const column = error.loc?.column || null;

    res.status(400).json({
      error: 'Syntax Error in input code',
      details: error.message,
      location: {line, column}
    });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});