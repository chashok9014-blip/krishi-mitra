import React, { useState, useCallback } from 'react';
import { Language, Message } from './types';
import { getAIResponse } from './services/geminiService';
import LanguageSelector from './components/LanguageSelector';
import ChatWindow from './components/ChatWindow';
import InputBar from './components/InputBar';
import QuickActions from './components/QuickActions';
import { imageFileToBase64 } from './utils/imageUtils';
import LogoIcon from './components/icons/LogoIcon';

type ApiErrorCode = 'API_KEY_INVALID' | 'NETWORK_ERROR' | 'SERVICE_UNAVAILABLE' | 'UNKNOWN_ERROR';

const getTranslatedErrorMessage = (error: Error, lang: Language): string => {
  const code = error.message as ApiErrorCode;

  const errorMessages: Record<ApiErrorCode, Record<Language, string>> = {
    API_KEY_INVALID: {
      [Language.EN]: "There seems to be a configuration issue with the AI service. Please contact support.",
      [Language.HI]: "AI सेवा के कॉन्फ़िगरेशन में कोई समस्या है। कृपया सहायता से संपर्क करें।",
      [Language.ML]: "AI സേവനത്തിന്റെ കോൺഫിഗറേഷനിൽ ഒരു പ്രശ്നമുണ്ട്. ദയവായി പിന്തുണയുമായി ബന്ധപ്പെടുക.",
      [Language.TE]: "AI సేవ యొక్క కాన్ఫిగరేషన్‌లో సమస్య ఉన్నట్లుంది. దయచేసి మద్దతును సంప్రదించండి.",
    },
    NETWORK_ERROR: {
        [Language.EN]: "I couldn't connect to the server. Please check your internet connection and try again.",
        [Language.HI]: "मैं सर्वर से कनेक्ट नहीं हो सका। कृपया अपना इंटरनेट कनेक्शन जांचें और पुनः प्रयास करें।",
        [Language.ML]: "എനിക്ക് സെർവറിലേക്ക് കണക്റ്റുചെയ്യാൻ കഴിഞ്ഞില്ല. ദയവായി നിങ്ങളുടെ ഇന്റർനെറ്റ് കണക്ഷൻ പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക.",
        [Language.TE]: "నేను సర్వర్‌కు కనెక్ట్ కాలేకపోయాను. దయచేసి మీ ఇంటర్నెట్ కనెక్షన్‌ని తనిఖీ చేసి, మళ్లీ ప్రయత్నించండి.",
    },
    SERVICE_UNAVAILABLE: {
        [Language.EN]: "My knowledge base is currently unavailable. Please try again in a few moments.",
        [Language.HI]: "मेरा ज्ञान आधार वर्तमान में अनुपलब्ध है। कृपया कुछ क्षण बाद पुनः प्रयास करें।",
        [Language.ML]: "എന്റെ വിജ്ഞാന അടിത്തറ ഇപ്പോൾ ലഭ്യമല്ല. കുറച്ച് നിമിഷങ്ങൾ കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കുക.",
        [Language.TE]: "నా నాలెడ్జ్ బేస్ ప్రస్తుతం అందుబాటులో లేదు. దయచేసి కొన్ని క్షణాల్లో మళ్లీ ప్రయత్నించండి.",
    },
    UNKNOWN_ERROR: { // Fallback
        [Language.EN]: "I'm sorry, an unexpected error occurred. Please try again later.",
        [Language.HI]: "मुझे खेद है, एक अप्रत्याशित त्रुटि हुई। कृपया बाद में पुनः प्रयास करें।",
        [Language.ML]: "ക്ഷമിക്കണം, അപ്രതീക്ഷിതമായ ഒരു പിശക് സംഭവിച്ചു. ദയവായി പിന്നീട് വീണ്ടും ശ്രമിക്കുക.",
        [Language.TE]: "నన్ను క్షమించండి, ఊహించని లోపం సంభవించింది. దయచేసి తర్వాత మళ్లీ ప్రయత్నించండి.",
    }
  };

  return errorMessages[code]?.[lang] || errorMessages.UNKNOWN_ERROR[lang];
};

export default function App() {
  const [selectedLanguage, setSelectedLanguage] = useState<Language | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  const addMessage = (sender: 'user' | 'ai', text: string, image?: string) => {
    setMessages(prev => [...prev, { sender, text, image, id: Date.now(), feedback: null }]);
  };

  const handleSend = useCallback(async (text: string, imageFile?: File) => {
    if (!selectedLanguage || (!text && !imageFile)) return;

    setIsLoading(true);
    const userMessageText = text || 'Please analyze this image.';
    let imageBase64: string | undefined;
    let imageMimeType: string | undefined;

    if (imageFile) {
        try {
            const { base64, mimeType } = await imageFileToBase64(imageFile);
            imageBase64 = base64;
            imageMimeType = mimeType;
            addMessage('user', userMessageText, URL.createObjectURL(imageFile));
        } catch (error) {
            console.error("Error processing image:", error);
            addMessage('ai', "Sorry, I couldn't process that image. Please try another one.");
            setIsLoading(false);
            return;
        }
    } else {
        addMessage('user', userMessageText);
    }

    try {
        const aiResponse = await getAIResponse(userMessageText, selectedLanguage, imageBase64, imageMimeType);
        addMessage('ai', aiResponse);
    } catch (error) {
        console.error("Error getting AI response:", error);
        const errorMessage = getTranslatedErrorMessage(error as Error, selectedLanguage);
        addMessage('ai', errorMessage);
    } finally {
        setIsLoading(false);
    }
  }, [selectedLanguage]);

  const handleFeedback = (messageId: number, feedback: 'up' | 'down') => {
    setMessages(prevMessages =>
        prevMessages.map(msg =>
            msg.id === messageId ? { ...msg, feedback } : msg
        )
    );

    const message = messages.find(msg => msg.id === messageId);
    if (message) {
        console.log(`Feedback for message ID ${messageId}: ${feedback}`);
        try {
            const feedbacks = JSON.parse(localStorage.getItem('feedback') || '[]');
            feedbacks.push({ messageId, text: message.text, feedback });
            localStorage.setItem('feedback', JSON.stringify(feedbacks));
        } catch (error) {
            console.error("Could not save feedback to localStorage:", error);
        }
    }
  };

  const welcomeMessage = (lang: Language) => {
    const welcomeTexts: Record<Language, string> = {
        [Language.EN]: "Welcome! I am Krishi Mitra, your AI farming assistant. How can I help you today?",
        [Language.HI]: "नमस्ते! मैं कृषि मित्र हूँ, आपका AI कृषि सहायक। मैं आज आपकी क्या मदद कर सकता हूँ?",
        [Language.ML]: "നമസ്കാരം! ഞാൻ കൃഷി മിത്ര, നിങ്ങളുടെ AI കൃഷി സഹായിയാണ്. ഇന്ന് ഞാൻ നിങ്ങളെ എങ്ങനെ സഹായിക്കണം?",
        [Language.TE]: "నమస్కారం! నేను కృషి మిత్ర, మీ AI వ్యవసాయ సహాయకుడిని. ఈ రోజు నేను మీకు ఎలా సహాయపడగలను?",
    };
    setMessages([{ sender: 'ai', text: welcomeTexts[lang], id: Date.now(), feedback: null }]);
  };

  const handleLanguageSelect = (lang: Language) => {
    setSelectedLanguage(lang);
    welcomeMessage(lang);
  };

  const handleSwitchLanguage = () => {
    setSelectedLanguage(null);
    setMessages([]);
  };

  return (
    <div className="bg-slate-900 font-sans h-screen w-screen flex flex-col antialiased">
       <header className="bg-slate-900/80 backdrop-blur-sm p-4 flex items-center justify-center sticky top-0 z-10 text-slate-200 border-b border-slate-700">
        <LogoIcon className="w-8 h-8 mr-3 text-emerald-400"/>
        <h1 className="text-2xl font-bold tracking-wide">Krishi Mitra</h1>
      </header>
      
      {!selectedLanguage ? (
        <LanguageSelector onSelect={handleLanguageSelect} />
      ) : (
        <div className="flex-1 flex flex-col overflow-hidden">
            <ChatWindow messages={messages} isLoading={isLoading} lang={selectedLanguage} onFeedback={handleFeedback} />
            <QuickActions 
              onSend={handleSend} 
              lang={selectedLanguage} 
              isLoading={isLoading}
              onSwitchLanguage={handleSwitchLanguage} 
            />
            <InputBar onSend={handleSend} isLoading={isLoading} lang={selectedLanguage} />
        </div>
      )}
    </div>
  );
}