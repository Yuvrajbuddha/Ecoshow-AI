import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../../types';
import { aiService } from '../../services/AIService';
import { optimizeImageForAI } from '../../lib/imageOptimizer';
import { EcoSortLogo } from '../EcoSortLogo';
import {
  Send,
  Image as ImageIcon,
  User,
  Database,
  Info,
  X,
  HelpCircle,
  ChevronRight,
  Layers,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AskAIPageProps {
  isDemoMode: boolean;
}

/**
 * Safely formats lightweight markdown (**bold** and *italic*) into React elements
 * without raw HTML injection.
 */
function renderFormattedMessage(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const tokens = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
    return (
      <React.Fragment key={lineIdx}>
        {tokens.map((token, tokIdx) => {
          if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
            return (
              <strong key={tokIdx} className="font-semibold">
                {token.slice(2, -2)}
              </strong>
            );
          }
          if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
            return (
              <em key={tokIdx} className="italic opacity-90">
                {token.slice(1, -1)}
              </em>
            );
          }
          return <React.Fragment key={tokIdx}>{token}</React.Fragment>;
        })}
        {lineIdx < lines.length - 1 && '\n'}
      </React.Fragment>
    );
  });
}

export const AskAIPage: React.FC<AskAIPageProps> = ({ isDemoMode: _isDemoMode }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'ai',
      text: 'Hi! How can I help you sort better today? Ask me any waste disposal question or upload a photo of an item you want to identify.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ragSources: ['EcoSort Global Segregation Guidelines'],
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedImageMimeType, setSelectedImageMimeType] = useState<string>('image/jpeg');
  const [showRagDrawer, setShowRagDrawer] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [lastFailedRequest, setLastFailedRequest] = useState<{
    query: string;
    image?: string;
    mimeType?: string;
    isQuickQuestion?: boolean;
  } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isSendingRef = useRef(false);
  const activeRequestAbortRef = useRef<AbortController | null>(null);

  const quickQuestions = [
    'How do I recycle plastic bottles?',
    'Can pizza boxes be recycled?',
    'Where should I dispose of old batteries?',
    'Is broken glass recyclable?',
    'How should I dispose of electronic waste?',
    'Can food waste be composted?',
  ];

  useEffect(() => {
    return () => {
      activeRequestAbortRef.current?.abort();
    };
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSending]);

  const handleSendMessage = async (
    textToSend?: string,
    overrideImage?: string,
    overrideMimeType?: string,
    isQuickQuestion = false
  ) => {
    if (isSendingRef.current) return;

    const query = (textToSend !== undefined ? textToSend : inputText).trim();
    const currentImg = overrideImage !== undefined ? overrideImage : selectedImage;
    const currentMime = overrideMimeType || selectedImageMimeType || 'image/jpeg';

    if (!query && !currentImg) return;

    isSendingRef.current = true;
    setChatError(null);
    setLastFailedRequest(null);

    // Standalone quick questions skip prior history so unrelated earlier topics never bias the answer.
    // Free-form conversation sends only the last 4 concise turns to keep latency low.
    const historyForApi = isQuickQuestion
      ? []
      : messages
          .filter((m) => m.id !== 'welcome-1' && !m.id.startsWith('ai-err-') && m.text.trim().length > 0)
          .slice(-4)
          .map((m) => ({
            role: (m.sender === 'user' ? 'user' : 'model') as 'user' | 'model',
            text: m.text.trim().slice(0, 360),
          }));

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: 'user',
      text: query || 'Please identify this waste item and tell me how to dispose of it.',
      timestamp,
      imageAttachment: currentImg || undefined,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (textToSend === undefined) {
      setInputText('');
    }
    if (overrideImage === undefined) {
      setSelectedImage(null);
      setSelectedImageMimeType('image/jpeg');
    }
    setIsSending(true);
    setStreamingMessageId(null);

    const controller = new AbortController();
    activeRequestAbortRef.current = controller;

    const aiMsgId = `ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    let hasCreatedStreamMsg = false;

    try {
      const response = await aiService.sendChatMessage(
        query,
        currentImg || undefined,
        currentImg ? currentMime : undefined,
        historyForApi,
        {
          isQuickQuestion,
          stream: true,
          signal: controller.signal,
          onDelta: (chunk) => {
            if (!chunk) return;
            if (!hasCreatedStreamMsg) {
              hasCreatedStreamMsg = true;
              setStreamingMessageId(aiMsgId);
              setMessages((prev) => [
                ...prev,
                {
                  id: aiMsgId,
                  sender: 'ai',
                  text: chunk,
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                },
              ]);
            } else {
              setMessages((prev) =>
                prev.map((m) => (m.id === aiMsgId ? { ...m, text: m.text + chunk } : m))
              );
            }
          },
        }
      );

      if (hasCreatedStreamMsg) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMsgId
              ? {
                  ...m,
                  text: response.answer,
                  ragSources: response.ragSources,
                }
              : m
          )
        );
      } else {
        const aiMsg: ChatMessage = {
          id: aiMsgId,
          sender: 'ai',
          text: response.answer,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          ragSources: response.ragSources,
        };
        setMessages((prev) => [...prev, aiMsg]);
      }
    } catch (err: any) {
      if (hasCreatedStreamMsg) {
        setMessages((prev) => prev.filter((m) => m.id !== aiMsgId));
      }
      if (err?.name === 'AbortError') {
        return;
      }
      const message =
        err?.message ||
        'EcoSort AI could not respond right now. Please try again in a moment.';
      setChatError(message);
      setLastFailedRequest({
        query,
        image: currentImg || undefined,
        mimeType: currentImg ? currentMime : undefined,
        isQuickQuestion,
      });
    } finally {
      activeRequestAbortRef.current = null;
      isSendingRef.current = false;
      setStreamingMessageId(null);
      setIsSending(false);
    }
  };

  const handleImageAttach = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setChatError(null);
    try {
      const optimized = await optimizeImageForAI(file, 1024, 0.85);
      setSelectedImage(optimized.dataUrl);
      setSelectedImageMimeType(optimized.mimeType || 'image/jpeg');
    } catch {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setSelectedImage(reader.result);
          setSelectedImageMimeType(file.type || 'image/jpeg');
        }
      };
      reader.onerror = () => {
        setChatError('Could not read the selected image file. Please try another photo.');
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 py-8 space-y-6">
      {/* Header & RAG Architecture Trigger */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5EBD8]">
        <div className="space-y-1.5">
          <p className="eyebrow">AI Disposal Assistant</p>
          <h1 className="font-editorial font-medium text-3xl sm:text-4xl text-[#303832]">
            Ask EcoSort AI
          </h1>
          <p className="text-[#777E79] text-sm">
            Your personal waste-sorting and circular economy assistant.
          </p>
        </div>

        {/* RAG Architecture Drawer Trigger */}
        <button
          id="btn-toggle-rag-info"
          onClick={() => setShowRagDrawer(!showRagDrawer)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-[#E5EBD8] text-[#303832] text-xs font-semibold border border-[#E5EBD8] transition-colors"
        >
          <Layers className="w-3.5 h-3.5 text-[#526B50]" />
          <span>RAG Pipeline</span>
          <ChevronRight
            className={`w-3.5 h-3.5 transition-transform ${showRagDrawer ? 'rotate-90' : ''}`}
          />
        </button>
      </div>

      {/* RAG ARCHITECTURE EXPLAINER PANEL (When toggled) */}
      <AnimatePresence>
        {showRagDrawer && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-[#30483B] text-white rounded-2xl p-5 border border-[#526B50] space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#91A779] flex items-center gap-1.5 uppercase tracking-wider">
                  <Database className="w-3.5 h-3.5" />
                  RAG Architecture & Knowledge Pipeline
                </span>
                <span className="text-[#E5EBD8]">Context Grounded AI</span>
              </div>

              {/* Step diagram */}
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center py-2">
                <div className="p-2 rounded-lg bg-white/8 border border-[#91A779]/25">
                  <div className="font-bold text-white">1. Question</div>
                  <div className="text-[10px] text-[#E5EBD8]/80">User Input</div>
                </div>
                <div className="p-2 rounded-lg bg-white/8 border border-[#91A779]/25">
                  <div className="font-bold text-white">2. Query</div>
                  <div className="text-[10px] text-[#E5EBD8]/80">Processing</div>
                </div>
                <div className="p-2 rounded-lg bg-[#526B50] border border-[#91A779]/60 text-white">
                  <div className="font-bold">3. Knowledge</div>
                  <div className="text-[10px] text-[#E5EBD8]">Vector / Docs</div>
                </div>
                <div className="p-2 rounded-lg bg-white/8 border border-[#91A779]/25">
                  <div className="font-bold text-white">4. Retrieve</div>
                  <div className="text-[10px] text-[#E5EBD8]/80">Relevant Context</div>
                </div>
                <div className="p-2 rounded-lg bg-[#526B50] border border-[#91A779]/60 text-white">
                  <div className="font-bold">5. Model</div>
                  <div className="text-[10px] text-[#E5EBD8]">EcoSort Engine</div>
                </div>
                <div className="p-2 rounded-lg bg-white/8 border border-[#91A779]/25">
                  <div className="font-bold text-white">6. Answer</div>
                  <div className="text-[10px] text-[#E5EBD8]/80">Transparent Result</div>
                </div>
              </div>

              <div className="text-[#E5EBD8]/90 flex items-center gap-2 pt-1 border-t border-white/15 text-[11px]">
                <Info className="w-3.5 h-3.5 text-[#91A779] shrink-0" />
                <span>
                  Grounds answers in verified municipal guidelines, resin standards, and hazardous precautions.
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Question Buttons */}
      <div className="space-y-1.5">
        <span className="text-xs font-bold uppercase tracking-wider text-[#777E79] flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-[#526B50]" />
          Common Sorting Inquiries
        </span>
        <div className="flex flex-wrap gap-2">
          {quickQuestions.map((q, idx) => (
            <button
              key={idx}
              type="button"
              id={`quick-question-${idx}`}
              disabled={isSending}
              onClick={() => handleSendMessage(q, undefined, undefined, true)}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#E5EBD8] disabled:opacity-50 text-[#303832] hover:text-[#30483B] text-xs font-medium border border-[#E5EBD8] hover:border-[#91A779] shadow-xs transition-all active:scale-95"
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Container */}
      <div className="premium-card p-4 sm:p-6 min-h-[420px] max-h-[560px] overflow-y-auto flex flex-col space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${
              msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            {/* Avatar */}
            {msg.sender === 'user' ? (
              <div className="w-8 h-8 rounded-full bg-[#30483B] text-white flex items-center justify-center shrink-0 text-sm shadow-xs">
                <User className="w-4 h-4" />
              </div>
            ) : (
              <EcoSortLogo
                variant="avatar"
                alt="EcoSort AI"
                className="w-8 h-8"
              />
            )}

            {/* Message Bubble */}
            <div
              className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 text-sm leading-relaxed space-y-2 ${
                msg.sender === 'user'
                  ? 'bg-[#30483B] text-white rounded-tr-xs shadow-xs'
                  : 'bg-[#F0F0E7] border border-[#E5EBD8] text-[#303832] rounded-tl-xs shadow-xs'
              }`}
            >
              {/* Image attachment if user uploaded */}
              {msg.imageAttachment && (
                <div className="mb-2 rounded-xl overflow-hidden border border-white/20 max-w-[200px]">
                  <img
                    src={msg.imageAttachment}
                    alt="Attached waste preview"
                    className="w-full h-auto object-cover"
                  />
                </div>
              )}

              {/* Message text formatted */}
              <div className="whitespace-pre-wrap">{renderFormattedMessage(msg.text)}</div>

              {/* RAG sources pill if present */}
              {msg.ragSources && msg.ragSources.length > 0 && (
                <div className="pt-2 border-t border-[#E5EBD8] flex flex-wrap items-center gap-1.5 text-[11px] text-[#777E79]">
                  <span className="font-semibold text-[#526B50]">Source:</span>
                  {msg.ragSources.map((source, sIdx) => (
                    <span
                      key={sIdx}
                      className="px-2 py-0.5 rounded-md bg-[#E5EBD8] text-[#30483B] border border-[#91A779]/40 font-medium"
                    >
                      {source}
                    </span>
                  ))}
                </div>
              )}

              <div
                className={`text-[10px] text-right font-medium ${
                  msg.sender === 'user' ? 'text-[#E5EBD8]/75' : 'text-[#777E79]'
                }`}
              >
                {msg.timestamp}
              </div>
            </div>
          </div>
        ))}

        {/* Thinking Indicator */}
        {isSending && !streamingMessageId && (
          <div className="flex items-start gap-3">
            <EcoSortLogo
              variant="avatar"
              alt="EcoSort AI"
              className="w-8 h-8"
            />
            <div className="bg-[#F0F0E7] border border-[#E5EBD8] rounded-2xl p-4 text-xs text-[#777E79] flex items-center gap-3 shadow-xs">
              <div className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#526B50] animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 rounded-full bg-[#91A779] animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 rounded-full bg-[#30483B] animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <span className="font-medium">EcoSort AI is researching verified guidelines...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Inline Error Banner with Retry */}
      {chatError && (
        <div
          role="alert"
          className="p-3.5 rounded-2xl bg-[#F0F0E7] border border-[#91A779] text-[#303832] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-[#30483B] shrink-0 mt-0.5" />
            <span>{chatError}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {lastFailedRequest && (
              <button
                type="button"
                onClick={() =>
                  handleSendMessage(
                    lastFailedRequest.query,
                    lastFailedRequest.image,
                    lastFailedRequest.mimeType,
                    Boolean(lastFailedRequest.isQuickQuestion)
                  )
                }
                disabled={isSending}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#30483B] hover:bg-[#526B50] text-white font-semibold transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setChatError(null)}
              aria-label="Dismiss error"
              className="p-1 rounded-lg text-[#777E79] hover:text-[#303832] hover:bg-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Image Preview attachment box before sending */}
      {selectedImage && (
        <div className="p-3 bg-[#E5EBD8] rounded-2xl border border-[#91A779]/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={selectedImage}
              alt="Ready to analyze"
              className="w-12 h-12 rounded-xl object-cover border border-[#91A779]"
            />
            <span className="text-xs font-semibold text-[#30483B]">
              Image attached for multimodal analysis
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedImage(null);
              setSelectedImageMimeType('image/jpeg');
            }}
            className="p-1 rounded-full text-[#777E79] hover:text-[#303832] bg-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Input Box with Attachment Support */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="relative flex items-center gap-2 bg-white p-2 rounded-2xl border border-[#E5EBD8] shadow-xs focus-within:border-[#526B50] focus-within:ring-2 focus-within:ring-[#E5EBD8] transition-all"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageAttach}
          className="hidden"
          id="chat-image-input"
        />

        <button
          type="button"
          id="btn-attach-image"
          onClick={() => fileInputRef.current?.click()}
          className="p-2.5 rounded-xl text-[#777E79] hover:text-[#30483B] hover:bg-[#E5EBD8] transition-colors shrink-0"
          title="Attach waste photo"
        >
          <ImageIcon className="w-5 h-5" />
        </button>

        <input
          type="text"
          id="chat-text-input"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ask about any waste or material (e.g., polystyrene, styrofoam, paint cans)..."
          className="flex-1 bg-transparent text-sm text-[#303832] placeholder:text-[#777E79] focus:outline-none px-2 py-1.5"
        />

        <button
          type="submit"
          id="btn-send-chat"
          disabled={(!inputText.trim() && !selectedImage) || isSending}
          className="p-2.5 rounded-xl bg-[#30483B] hover:bg-[#526B50] disabled:bg-[#E5EBD8] disabled:text-[#777E79] text-white shadow-xs transition-all shrink-0 active:scale-95"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
