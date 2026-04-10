const express = require('express');
const app = express();
app.use(express.json());

// Configuração CORS (Permite que seu HTML no Netlify converse com este servidor)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Endpoint principal
app.post('/chat', async (req, res) => {
  try {
    const { message, history, systemInstruction } = req.body;
    
    // O SEGREDO: A chave fica escondida no servidor (Replit)
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
    
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            { role: "user", parts: [{ text: systemInstruction }] },
            ...history
          ],
          generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
        })
      }
    );
    
    const data = await response.json();
    const botReply = data.candidates[0].content.parts[0].text;
    
    res.status(200).json({ resposta: botReply });
    
  } catch (error) {
    console.error('Erro na função:', error);
    res.status(500).json({ error: 'Erro ao processar a solicitação' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});