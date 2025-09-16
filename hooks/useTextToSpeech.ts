
import { useState, useEffect } from 'react';
import { Language } from '../types';

const useTextToSpeech = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const synth = window.speechSynthesis;

  const speak = (text: string, lang: Language) => {
    if (synth.speaking) {
      synth.cancel();
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = (e: SpeechSynthesisErrorEvent) => {
      // The 'interrupted' and 'canceled' speech synthesis errors are expected behaviors.
      // They occur when a new speech request is made while another is in progress, or when the component unmounts.
      // We intentionally ignore these specific errors to prevent cluttering the console with non-critical logs.
      if (e.error !== 'interrupted' && e.error !== 'canceled') {
        console.error('Speech synthesis error:', e.error);
      }
      setIsSpeaking(false);
    };
    synth.speak(utterance);
  };
  
  useEffect(() => {
    return () => {
        if (synth.speaking) {
            synth.cancel();
        }
    };
  }, [synth]);

  return { isSpeaking, speak };
};

export default useTextToSpeech;
