import React, { useEffect, useRef, useState } from 'react';
import { Check, MessageSquare, Plus, Ruler, Send, X } from 'lucide-react';
import {
  AssistantMessage,
  ColorSwatch,
  Product,
  Size,
} from '../types';
import { generateStyleRecommendation } from '../utils/styleAssistant';

interface StyleAssistantWidgetProps {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  onAddToBag: (product: Product, size: Size, color: ColorSwatch) => void;
}

const STARTER_PROMPTS = [
  `5'8", 68kg, wants a relaxed everyday outfit for mild weather`,
  `6'1", 84kg, oversized layering for cool windy evenings`,
  `5'5", 58kg, smart casual dinner in warm weather`,
];

const INITIAL_MESSAGE: AssistantMessage = {
  id: 'welcome',
  sender: 'assistant',
  text: 'Share your height, weight, fit preference (slim, regular, or oversized), and weather or occasion. I will recommend your exact size and curate a matching Verve Threads pairing.',
};

export const StyleAssistantWidget: React.FC<StyleAssistantWidgetProps> = ({
  isOpen,
  onToggle,
  onAddToBag,
}) => {
  const [messages, setMessages] = useState<AssistantMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [addedKeys, setAddedKeys] = useState<Record<string, boolean>>({});
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    const userMsg: AssistantMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    const reply = generateStyleRecommendation(trimmed);

    setMessages((prev) => [...prev, userMsg, reply]);
    setInput('');
  };

  const handleAddSingle = (
    msgId: string,
    product: Product,
    size: Size,
    color: ColorSwatch
  ) => {
    onAddToBag(product, size, color);
    const key = `${msgId}-${product.id}`;
    setAddedKeys((prev) => ({ ...prev, [key]: true }));
  };

  const handleAddFullLook = (msg: AssistantMessage) => {
    if (!msg.recommendations) return;
    const nextAdded: Record<string, boolean> = {};
    msg.recommendations.forEach((rec) => {
      onAddToBag(rec.product, rec.recommendedSize, rec.recommendedColor);
      nextAdded[`${msg.id}-${rec.product.id}`] = true;
    });
    setAddedKeys((prev) => ({ ...prev, ...nextAdded }));
  };

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => onToggle(true)}
          aria-label="Open Style and Size Assistant"
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 h-11 px-4 bg-[#141413] text-[#FAFAF8] text-xs sm:text-sm font-medium rounded-full shadow-lg border border-[#2D2D2B] hover:bg-[#2B2B29] active:scale-[0.98] transition-all duration-150 inline-flex items-center gap-2 whitespace-nowrap"
        >
          <Ruler className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Style &amp; Size Assistant</span>
        </button>
      )}

      {/* Assistant Chat Panel */}
      {isOpen && (
        <section
          aria-label="Style and Size Assistant"
          className="fixed bottom-0 right-0 sm:bottom-6 sm:right-6 z-50 w-full sm:w-[400px] h-[82vh] sm:h-[560px] bg-[#FAFAF8] border border-[#E5E3DD] sm:rounded-2xl rounded-t-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="h-14 px-4 bg-[#141413] text-[#FAFAF8] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
              <div className="truncate">
                <div className="text-sm font-semibold leading-none">
                  Style &amp; Size Assistant
                </div>
                <div className="text-[11px] text-[#B8B5AF] mt-1 leading-none">
                  Fit guidance &amp; outfit pairing
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onToggle(false)}
              aria-label="Close Style and Size Assistant"
              className="w-9 h-9 flex items-center justify-center rounded-lg text-[#FAFAF8] hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[90%] rounded-xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#141413] text-[#FAFAF8]'
                      : 'bg-white border border-[#E5E3DD] text-[#141413]'
                  }`}
                >
                  {msg.recommendedSizeSummary && (
                    <div className="text-xs font-semibold font-mono text-[#1E40AF] mb-1.5">
                      {msg.recommendedSizeSummary}
                    </div>
                  )}
                  <p>{msg.text}</p>
                </div>

                {/* Curated Outfit Product Cards */}
                {msg.recommendations && msg.recommendations.length > 0 && (
                  <div className="w-full mt-2.5 space-y-2">
                    {msg.recommendations.map((rec) => {
                      const addedKey = `${msg.id}-${rec.product.id}`;
                      const isAdded = Boolean(addedKeys[addedKey]);

                      return (
                        <div
                          key={rec.product.id}
                          className="p-2.5 bg-white border border-[#E5E3DD] rounded-xl flex items-center gap-3"
                        >
                          <img
                            src={rec.product.image}
                            alt={rec.product.name}
                            referrerPolicy="no-referrer"
                            className="w-14 h-[72px] rounded-lg object-cover bg-[#EAE8E3] shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline justify-between gap-2">
                              <h4 className="text-xs font-semibold text-[#141413] truncate">
                                {rec.product.name}
                              </h4>
                              <span className="text-xs font-semibold tabular-nums text-[#141413] shrink-0">
                                ${rec.product.price}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#6A6760] mt-0.5">
                              Size {rec.recommendedSize} ·{' '}
                              {rec.recommendedColor.name}
                            </div>
                            <p className="text-[11px] text-[#5C5A55] mt-1 line-clamp-2 leading-snug">
                              {rec.reason}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              handleAddSingle(
                                msg.id,
                                rec.product,
                                rec.recommendedSize,
                                rec.recommendedColor
                              )
                            }
                            aria-label={`Add ${rec.product.name} size ${rec.recommendedSize} to bag`}
                            className={`h-9 px-2.5 rounded-lg text-[11px] font-semibold shrink-0 inline-flex items-center gap-1 transition-colors ${
                              isAdded
                                ? 'bg-[#1E5631] text-white'
                                : 'bg-[#141413] text-[#FAFAF8] hover:bg-[#2B2B29]'
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                Added
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                Add {rec.recommendedSize}
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}

                    {msg.recommendations.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleAddFullLook(msg)}
                        className="w-full h-9 bg-[#F2F1EE] hover:bg-[#E5E3DD] text-[#141413] border border-[#E5E3DD] rounded-lg text-xs font-semibold transition-colors"
                      >
                        Add Full Recommended Look to Bag
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
            <div ref={scrollEndRef} />
          </div>

          {/* Quick Prompt Starters */}
          <div className="px-3.5 py-2 border-t border-[#E5E3DD] bg-[#F5F4F0] flex gap-1.5 overflow-x-auto shrink-0">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSend(prompt)}
                className="px-2.5 py-1.5 bg-white border border-[#E5E3DD] hover:border-[#141413] rounded-md text-[11px] text-[#141413] whitespace-nowrap shrink-0 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="p-3 bg-white border-t border-[#E5E3DD] flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='e.g. 5&apos;8", 68kg, relaxed fit for mild weather'
              aria-label="Describe your height, weight, fit preference, and weather"
              className="flex-1 h-10 px-3 text-xs sm:text-sm bg-[#F2F1EE] border border-transparent focus:border-[#141413] focus:bg-white rounded-lg text-[#141413] placeholder:text-[#78746C] outline-none"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#141413] text-[#FAFAF8] hover:bg-[#2B2B29] transition-colors shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}
    </>
  );
};
