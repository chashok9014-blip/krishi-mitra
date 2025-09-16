import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Language } from '../types';
import useSpeechRecognition from '../hooks/useSpeechRecognition';
import SendIcon from './icons/SendIcon';
import MicIcon from './icons/MicIcon';
import ImageIcon from './icons/ImageIcon';
import Waveform from './Waveform';

interface InputBarProps {
  onSend: (text: string, image?: File) => void;
  isLoading: boolean;
  lang: Language;
}

const InputBar: React.FC<InputBarProps> = ({ onSend, isLoading, lang }) => {
  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { isListening, transcript, startListening, stopListening } = useSpeechRecognition({ lang });

  // State and refs for audio visualizer
  const [audioData, setAudioData] = useState(new Uint8Array(0));
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const dataArrayRef = useRef<Uint8Array | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameId = useRef<number | null>(null);

  useEffect(() => {
    if (transcript) {
        setText(transcript);
    }
  }, [transcript]);

  // Animation loop for the waveform
  const renderFrame = useCallback(() => {
    if (analyserRef.current && dataArrayRef.current) {
      analyserRef.current.getByteFrequencyData(dataArrayRef.current);
      setAudioData(new Uint8Array(dataArrayRef.current));
      animationFrameId.current = requestAnimationFrame(renderFrame);
    }
  }, []);

  // Cleanup function to stop audio processing
  const stopVisualizer = useCallback(() => {
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
      animationFrameId.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (sourceRef.current) {
        sourceRef.current.disconnect();
        sourceRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    setAudioData(new Uint8Array(0));
  }, []);

  // Effect to start/stop the visualizer based on listening state
  useEffect(() => {
    const setupVisualizer = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;
            
            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            audioContextRef.current = audioContext;

            analyserRef.current = audioContext.createAnalyser();
            analyserRef.current.fftSize = 128;

            const bufferLength = analyserRef.current.frequencyBinCount;
            dataArrayRef.current = new Uint8Array(bufferLength);

            sourceRef.current = audioContext.createMediaStreamSource(stream);
            sourceRef.current.connect(analyserRef.current);

            animationFrameId.current = requestAnimationFrame(renderFrame);

        } catch (err) {
            console.error("Error setting up audio visualizer:", err);
            // If user denies permission, stop the listening process
            if (isListening) {
                stopListening();
            }
        }
    };
    
    if (isListening) {
      setupVisualizer();
    }

    return () => {
      stopVisualizer();
    };
  }, [isListening, renderFrame, stopVisualizer, stopListening]);


  const handleSendClick = () => {
    if ((text.trim() || imageFile) && !isLoading) {
      onSend(text.trim(), imageFile || undefined);
      setText('');
      setImageFile(null);
      setImagePreview(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleMicClick = () => {
    if (isListening) {
        stopListening();
    } else {
        setText('');
        startListening();
    }
  };
  
  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };
  
  return (
    <div className="bg-slate-800/80 backdrop-blur-sm p-3 border-t border-slate-700">
      <div className="max-w-4xl mx-auto flex flex-col">
        {imagePreview && (
          <div className="relative self-start mb-3 ml-1">
            <img src={imagePreview} alt="Preview" className="max-h-32 rounded-lg shadow-lg border-2 border-slate-600"/>
            <button 
              onClick={removeImage} 
              className="absolute -top-3 -right-3 bg-red-600 text-white rounded-full h-7 w-7 flex items-center justify-center text-lg font-bold shadow-lg hover:bg-red-700 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-slate-800"
              aria-label="Remove image"
            >
              &times;
            </button>
          </div>
        )}
        <div className={`flex items-center bg-slate-700/50 rounded-full p-1 w-full transition-all ${isListening ? 'ring-2 ring-emerald-500/50' : ''}`}>
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            onChange={handleImageChange}
            className="hidden"
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-slate-400 hover:text-emerald-400 transition-colors"
            disabled={isLoading}
            aria-label="Upload image"
          >
            <ImageIcon />
          </button>
          <div className="relative flex-1 h-full">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendClick()}
              placeholder={isListening ? "" : "Type your query..."}
              className={`w-full h-full bg-transparent focus:outline-none px-4 text-slate-200 placeholder:text-slate-500 ${isListening ? 'text-center' : ''}`}
              disabled={isLoading}
            />
            {isListening && <Waveform data={audioData} />}
          </div>
          <button 
            onClick={handleMicClick}
            className={`p-2 transition-colors ${isListening ? 'text-red-500 animate-pulse' : 'text-slate-400 hover:text-emerald-400'}`}
            disabled={isLoading}
            aria-label={isListening ? 'Stop listening' : 'Start listening'}
          >
            <MicIcon />
          </button>
          <button
            onClick={handleSendClick}
            disabled={isLoading || (!text.trim() && !imageFile)}
            className="bg-emerald-600 text-white rounded-full p-2.5 ml-1 hover:bg-emerald-700 disabled:bg-slate-600 disabled:cursor-not-allowed transition-colors"
            aria-label="Send message"
          >
            <SendIcon />
          </button>
        </div>
      </div>
    </div>
  );
};

export default InputBar;