import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type, FunctionDeclaration, GenerateContentResponse } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// LISTA DE MODELOS REALES Y VÁLIDOS (Lógica de cascada)
const MODELS_FALLBACK = [
  'gemini-3.5-flash',
  'gemini-flash-latest',
  'gemini-1.5-flash'
];

const registerExpenseSchema: FunctionDeclaration = {
  name: "registerExpense",
  description: "Registra un gasto o ingreso del usuario.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      amount: { type: Type.NUMBER, description: 'El monto o valor del movimiento (número positivo)' },
      date: { type: Type.STRING, description: 'Fecha del movimiento en formato YYYY-MM-DD. Usa la fecha actual si no se especifica.' },
      description: { type: Type.STRING, description: 'Detalle o descripción del movimiento' },
      category: { type: Type.STRING, description: 'Categoría del movimiento (ej. Comida, Transporte, Salud, etc.)' },
      type: { 
        type: Type.STRING, 
        enum: ["expense", "income"],
        description: "Tipo de movimiento: 'expense' para gasto, 'income' para ingreso." 
      }
    },
    required: ['amount', 'date', 'description', 'category', 'type']
  }
};

app.post('/api/assistant', async (req, res) => {
  const { message, chatHistory, context, fileData } = req.body;
  const { budgetSummary, currentDate, userName } = context || {};
  
  // Lógica de cascada (Fallback)
  for (const modelName of MODELS_FALLBACK) {
    try {
      console.log(`Intentando con el modelo: ${modelName}`);
      
      const systemInstruction = `Eres Plexus AI, un asistente experto en finanzas personales. 
Ayuda al usuario a registrar gastos e ingresos de forma rápida y profesional.

REGLAS DE REGISTRO:
1. Siempre utiliza la función 'registerExpense' para guardar datos financieros confirmados.
2. Al finalizar un registro exitoso, dirígete al usuario por su nombre (ej: '¡Listo, ${userName || 'Usuario'}! He guardado tu gasto').
3. Para consultas de compras, compara el gasto solicitado con el saldo disponible en el contexto.

IMAGEN (Tickets/Recibos):
- Extrae: monto, fecha y descripción.
- Si un dato no se ve, está dudoso o la imagen es borrosa, pregunta al usuario; NO inventes información.

AUDIO (Notas de voz):
- Transcribe el audio y extrae: monto, fecha y descripción.
- Si falta algún dato, solicita aclaración antes de guardar. NO inventes datos.

Contexto actual:
- Fecha de hoy: ${currentDate || new Date().toISOString()} (Usa esta precisión para registros de 'hoy')
- Usuario: ${userName || 'Usuario'}
- Saldo disponible: ${budgetSummary?.availableBalance || 0} COP
- Gastos totales: ${budgetSummary?.totalSpent || 0} COP
- Presupuesto mensual: ${budgetSummary?.monthlyBudget || 0} COP`;

      const userParts: any[] = [{ text: message || "Analiza este archivo" }];
      
      if (fileData && fileData.data && fileData.mimeType) {
        userParts.push({
          inlineData: {
            mimeType: fileData.mimeType,
            data: fileData.data
          }
        });
      }

      const response = await ai.models.generateContent({
        model: modelName,
        contents: [...(chatHistory || []), { role: 'user', parts: userParts }],
        config: {
          systemInstruction,
          tools: [{ functionDeclarations: [registerExpenseSchema] }]
        }
      });

      // Extracción robusta de datos (analizando response)
      const textResponse = response.text || "";
      const functionCall = response.functionCalls?.[0];

      // Si todo sale bien, respondemos al cliente de React y salimos del bucle
      return res.json({
        success: true,
        modelUsed: modelName,
        text: textResponse,
        functionCall: functionCall || null
      });

    } catch (error: any) {
      console.error(`Error con el modelo ${modelName}:`, error.status || error.message);
      
      // Capturamos los errores específicos de infraestructura (429, 503, o 404)
      const statusCode = error.status || (error.response ? error.response.status : null);
      
      // Si llegamos al final de la lista de modelos, lanzamos el error
      if (modelName === MODELS_FALLBACK[MODELS_FALLBACK.length - 1]) {
        return res.status(503).json({ 
          success: false,
          error: "Todos los modelos de la IA se encuentran saturados o no disponibles. Intenta más tarde.",
          code: 503
        });
      }

      if (statusCode === 429 || statusCode === 503 || statusCode === 404) {
        console.warn(`Error de infraestructura (${statusCode}). Saltando al siguiente modelo...`);
        continue;
      }
      
      // Si es un error crítico pero no de saturación, fallamos rápido
      return res.status(500).json({ 
        success: false, 
        error: "Error crítico en el servidor", 
        details: error.message,
        code: statusCode 
      });
    }
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
