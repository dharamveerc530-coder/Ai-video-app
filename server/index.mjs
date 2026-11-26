import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { fal } from '@fal-ai/client';

const app = express();
app.use(cors());
app.use(express.json());

fal.config({
  credentials: process.env.FAL_KEY,
});

app.post('/api/generate-video', async (req, res) => {
  try {
    const { prompt, style } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt जरूरी है' });
    }
    
    const cleanStyle = style ? `${style} style` : 'Cinematic style';
    const fullPrompt = `${cleanStyle}, ${prompt}, smooth motion, clear subjects, high visual clarity`;
   

    const result = await fal.subscribe('fal-ai/ltx-video', {
      input: {
        prompt: fullPrompt,
      },
    });

    const videoUrl = result.data?.video?.url || '';
    res.json({ videoUrl, data: result.data });
  } catch (error) {
    console.error('Fal API error:', error);
    res.status(500).json({ error: 'वीडियो जनरेट करने में समस्या आई' });
  }
});

app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});