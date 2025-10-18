import React, { useState, useRef, useEffect } from 'react';
import { SendIcon, MicrophoneIcon } from './Icons';

// Define interfaces for SpeechRecognition API to avoid TypeScript errors
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: any) => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
}

interface SpeechRecognitionStatic {
  new (): SpeechRecognition;
}

declare global {
  interface Window {
    SpeechRecognition: SpeechRecognitionStatic;
    webkitSpeechRecognition: SpeechRecognitionStatic;
  }
}

interface InputBoxProps {
  onSend: (text: string) => void;
  isLoading: boolean;
}

const InputBox: React.FC<InputBoxProps> = ({ onSend, isLoading }) => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [text]);

  useEffect(() => {
    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognitionAPI) {
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = false; // Automatically stop when user pauses
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        const transcript = Array.from(event.results)
          .map((result) => result[0])
          .map((result) => result.transcript)
          .join('');
        setText(transcript);
      };
      recognitionRef.current = recognition;
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim() && !isLoading) {
      if(isListening) {
        recognitionRef.current?.stop();
      }
      onSend(text.trim());
      setText('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };
  
  const handleToggleListening = () => {
    if (isLoading || !recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setText(''); // Clear text before starting new dictation
      recognitionRef.current.start();
    }
  };

  const isSpeechRecognitionSupported = !!recognitionRef.current;

  return (
    <form onSubmit={handleSubmit} className="relative">
      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Message Gemini..."
        className="w-full bg-gpt-gray rounded-lg p-4 pr-28 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-gpt-accent resize-none text-white"
        rows={1}
        disabled={isLoading}
      />
      {isSpeechRecognitionSupported && (
        <button
          type="button"
          onClick={handleToggleListening}
          disabled={isLoading}
          className={`absolute right-14 bottom-3 p-2 rounded-md text-white transition-colors disabled:opacity-50 ${
            isListening
              ? 'bg-red-500 animate-pulse'
              : 'bg-gray-500 hover:bg-gray-600'
          }`}
          aria-label={isListening ? 'Stop listening' : 'Start listening'}
        >
          <MicrophoneIcon />
        </button>
      )}
      <button
        type="submit"
        disabled={isLoading || !text.trim()}
        className="absolute right-3 bottom-3 p-2 bg-gray-500 rounded-md text-white disabled:bg-gray-700 disabled:cursor-not-allowed enabled:hover:bg-gpt-accent transition-colors"
        aria-label="Send message"
      >
        <SendIcon />
      </button>
    </form>
  );
};

export default InputBox;