import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Send, Bot, User, Loader2, AlertCircle, CheckCircle2, Mic, Image as ImageIcon, Paperclip, StopCircle } from 'lucide-react';
import { Transaction } from '../types';
import { formatCurrency } from '../utils';
import { getCategoryConfig } from '../data';

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64String = reader.result?.toString().split(',')[1];
      resolve(base64String || '');
    };
    reader.onerror = error => reject(error);
  });
};

interface Message {
  role: 'user' | 'assistant';
  content: string;
  isError?: boolean;
  errorCode?: number;
  isFunctionCall?: boolean;
}

interface AssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterExpense: (tx: Omit<Transaction, 'id'>) => Promise<void>;
  userName: string;
  budgetSummary: {
    availableBalance: number;
    totalSpent: number;
    monthlyBudget: number;
  };
}

export default function AssistantDrawer({ isOpen, onClose, onRegisterExpense, userName, budgetSummary }: AssistantDrawerProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: `¡Hola, ${userName}! Soy Plexus AI. ¿En qué puedo ayudarte hoy con tus finanzas?` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e?: React.FormEvent, fileData?: { mimeType: string, data: string }) => {
    if (e) e.preventDefault();
    if ((!input.trim() && !fileData) || isLoading) return;

    const userMessage = input.trim();
    if (userMessage) {
      setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
      setInput('');
    }
    
    if (fileData) {
      const typeLabel = fileData.mimeType.startsWith('image/') ? 'Imagen' : 'Audio';
      setMessages(prev => [...prev, { role: 'user', content: `[${typeLabel} cargado]` }]);
    }

    setIsLoading(true);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: userMessage,
          fileData,
          chatHistory: messages.map(m => ({ 
            role: m.role === 'assistant' ? 'model' : 'user', 
            parts: [{ text: m.content }] 
          })),
          context: {
            userName,
            budgetSummary,
            currentDate: new Date().toISOString()
          }
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        let errorMsg = 'Lo siento, hubo un error al procesar tu mensaje.';
        const code = data.code || response.status;
        
        if (code === 429) {
          errorMsg = 'He alcanzado mi límite de mensajes por ahora. Intenta de nuevo más tarde.';
        } else if (code === 503) {
          errorMsg = 'El asistente está muy solicitado en este momento. Por favor, intenta de nuevo en un minuto.';
        } else {
          errorMsg = data.error || errorMsg;
        }
        
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: errorMsg, 
          isError: true,
          errorCode: code 
        }]);
        return;
      }

      if (data.text) {
        setMessages(prev => [...prev, { role: 'assistant', content: data.text }]);
      }

      if (data.functionCall) {
        const call = data.functionCall;
        if (call.name === 'registerExpense') {
          const { amount, date, description, category, type } = call.args;
          const castedAmount = Math.abs(Number(amount));
          const categoryConfig = getCategoryConfig(category);
          
          let finalDate: string;
          try {
            const now = new Date();
            let parsedDate: Date;
            
            if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
              const parts = date.split('-');
              const year = parseInt(parts[0], 10);
              const month = parseInt(parts[1], 10) - 1;
              const day = parseInt(parts[2], 10);
              // Conservamos la fecha deseada en la zona horaria local con la hora actual para el orden descendente
              parsedDate = new Date(year, month, day, now.getHours(), now.getMinutes(), now.getSeconds(), now.getMilliseconds());
            } else {
              parsedDate = new Date(date);
            }
            
            if (isNaN(parsedDate.getTime())) throw new Error();
            finalDate = parsedDate.toISOString();
          } catch {
            finalDate = new Date().toISOString();
          }
          
          try {
            await onRegisterExpense({
              amount: castedAmount,
              date: finalDate,
              description: description || 'Movimiento registrado vía AI',
              category: categoryConfig.name,
              type: type === 'income' ? 'income' : 'expense',
              paymentMethod: type === 'expense' ? 'Efectivo' : 'Transferencia bancaria',
              icon: categoryConfig.icon
            });
            
            setMessages(prev => [...prev, { 
              role: 'assistant', 
              content: `✅ ¡Listo! He registrado el ${type === 'income' ? 'ingreso' : 'gasto'} de ${formatCurrency(castedAmount)} por "${description}" en la categoría ${category}.`,
              isFunctionCall: true 
            }]);
          } catch (err) {
            setMessages(prev => [...prev, { 
              role: 'assistant', 
              content: '⚠️ Hubo un problema al guardar la transacción. Por favor, intenta hacerlo manualmente.',
              isError: true 
            }]);
          }
        }
      }

    } catch (error) {
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'No pude conectarme con el servidor. Revisa tu conexión.',
        isError: true 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const mime = mediaRecorder.mimeType || 'audio/webm';
        const audioBlob = new Blob(audioChunksRef.current, { type: mime });
        const base64 = await fileToBase64(new File([audioBlob], 'recording', { type: mime }));
        handleSend(undefined, { mimeType: mime, data: base64 });
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      setMessages(prev => [...prev, { role: 'assistant', content: 'No pude acceder al micrófono. Por favor revisa los permisos.', isError: true }]);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'El archivo es demasiado grande (máx 4MB).', isError: true }]);
      return;
    }

    try {
      const base64 = await fileToBase64(file);
      handleSend(undefined, { mimeType: file.type, data: base64 });
    } catch (err) {
      console.error('Error reading file:', err);
    }
    
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 lg:hidden"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full sm:w-[400px] bg-white shadow-2xl z-[60] flex flex-col"
          >
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-indigo-600 text-white">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-xl">
                  <Bot size={24} />
                </div>
                <div>
                  <h3 className="font-black tracking-tight">Plexus AI</h3>
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Asistente Inteligente</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-xl transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`flex gap-2 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      msg.role === 'user' ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                    </div>
                    <div className={`p-3 rounded-2xl text-sm font-medium ${
                      msg.role === 'user' 
                        ? 'bg-indigo-600 text-white rounded-tr-none shadow-md shadow-indigo-100' 
                        : msg.isError 
                          ? 'bg-red-50 text-red-600 border border-red-100'
                          : msg.isFunctionCall
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                            : 'bg-gray-50 text-gray-700 rounded-tl-none'
                    }`}>
                      {msg.isError && <AlertCircle size={14} className="inline mr-1 mb-0.5" />}
                      {msg.isFunctionCall && <CheckCircle2 size={14} className="inline mr-1 mb-0.5" />}
                      {msg.content}
                    </div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="flex gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gray-100 text-gray-600 flex items-center justify-center">
                      <Bot size={16} />
                    </div>
                    <div className="bg-gray-50 p-3 rounded-2xl rounded-tl-none flex items-center gap-2">
                      <span className="text-xs font-bold text-gray-400">Escribiendo</span>
                      <Loader2 size={14} className="animate-spin text-gray-400" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t border-gray-100 bg-white">
              <div className="flex gap-2 mb-3">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*,audio/*"
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isLoading || isRecording}
                  className="p-2.5 bg-gray-50 text-gray-600 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition-all active:scale-95 disabled:opacity-50"
                  title="Subir ticket o nota de voz"
                >
                  <Paperclip size={18} />
                </button>
                <button
                  onClick={() => {
                    if (fileInputRef.current) {
                      fileInputRef.current.accept = "image/*";
                      fileInputRef.current.click();
                    }
                  }}
                  disabled={isLoading || isRecording}
                  className="p-2.5 bg-gray-50 text-gray-600 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition-all active:scale-95 disabled:opacity-50"
                  title="Tomar foto de ticket"
                >
                  <ImageIcon size={18} />
                </button>
                <button
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={isLoading}
                  className={`p-2.5 rounded-xl transition-all active:scale-95 flex-1 flex items-center justify-center gap-2 font-bold text-xs uppercase tracking-widest ${
                    isRecording 
                      ? 'bg-red-500 text-white animate-pulse' 
                      : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                  }`}
                >
                  {isRecording ? (
                    <>
                      <StopCircle size={18} />
                      Detener Grabación
                    </>
                  ) : (
                    <>
                      <Mic size={18} />
                      Nota de Voz
                    </>
                  )}
                </button>
              </div>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Ej: Gasté 15000 en transporte hoy"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  className="w-full bg-gray-50 border-none rounded-2xl py-4 pl-4 pr-12 text-sm font-bold focus:ring-2 focus:ring-indigo-600 transition-all shadow-inner"
                />
                <button
                  onClick={() => handleSend()}
                  disabled={(!input.trim()) || isLoading || isRecording}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-100 hover:scale-110 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
                >
                  <Send size={18} />
                </button>
              </div>
              <p className="text-[10px] text-gray-400 font-bold text-center mt-3 uppercase tracking-widest">
                Soporta Voz e Imágenes • Plexus AI Engine
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
