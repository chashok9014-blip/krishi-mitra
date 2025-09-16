import React from 'react';
import { Language } from '../types';

interface QuickActionsProps {
  onSend: (text: string) => void;
  lang: Language;
  isLoading: boolean;
  onSwitchLanguage: () => void;
}

type Action = {
  label: string;
  query?: string;
  type: 'query' | 'switch_language';
};

const QUICK_ACTIONS: Record<Language, Action[]> = {
  [Language.EN]: [
    { label: '📊 Market Prices', query: 'What are the current market prices?', type: 'query' },
    { label: '🌦️ Weather Update', query: 'What is the weather forecast?', type: 'query' },
    { label: '🌱 Soil Health', query: 'What is my local soil type and how can I improve it?', type: 'query' },
    { label: '📅 Crop Calendar', query: 'Show me the crop calendar.', type: 'query' },
    { label: '📜 Govt Schemes', query: 'Tell me about government schemes for farmers.', type: 'query' },
    { label: '📞 Helpline Numbers', query: 'What are the agricultural helpline numbers?', type: 'query' },
    { label: '🌐 Change Language', type: 'switch_language' },
  ],
  [Language.HI]: [
    { label: '📊 बाजार मूल्य', query: 'वर्तमान बाजार मूल्य क्या हैं?', type: 'query' },
    { label: '🌦️ मौसम अपडेट', query: 'मौसम का पूर्वानुमान क्या है?', type: 'query' },
    { label: '🌱 मिट्टी का स्वास्थ्य', query: 'मेरी स्थानीय मिट्टी का प्रकार क्या है और मैं इसे कैसे सुधार सकता हूं?', type: 'query' },
    { label: '📅 फसल कैलेंडर', query: 'मुझे फसल कैलेंडर दिखाओ।', type: 'query' },
    { label: '📜 सरकारी योजनाएं', query: 'मुझे किसानों के लिए सरकारी योजनाओं के बारे में बताएं।', type: 'query' },
    { label: '📞 हेल्पलाइन नंबर', query: 'कृषि हेल्पलाइन नंबर क्या हैं?', type: 'query' },
    { label: '🌐 भाषा बदलें', type: 'switch_language' },
  ],
  [Language.ML]: [
    { label: '📊 വിപണി വിലകൾ', query: 'നിലവിലെ വിപണി വിലകൾ എന്തൊക്കെയാണ്?', type: 'query' },
    { label: '🌦️ കാലാവസ്ഥാ അപ്ഡേറ്റ്', query: 'കാലാവസ്ഥാ പ്രവചനം എന്താണ്?', type: 'query' },
    { label: '🌱 മണ്ണിന്റെ ആരോഗ്യം', query: 'എന്റെ പ്രാദേശിക മണ്ണിന്റെ തരം എന്താണ്, ഞാനെങ്ങനെ അത് മെച്ചപ്പെടുത്താം?', type: 'query' },
    { label: '📅 വിള കലണ്ടർ', query: 'വിള കലണ്ടർ കാണിക്കുക.', type: 'query' },
    { label: '📜 സർക്കാർ പദ്ധതികൾ', query: 'കർഷകർക്കായുള്ള സർക്കാർ പദ്ധതികളെക്കുറിച്ച് പറയുക.', type: 'query' },
    { label: '📞 ഹെൽപ്പ് ലൈൻ നമ്പറുകൾ', query: 'കാർഷിക ഹെൽപ്പ് ലൈൻ നമ്പറുകൾ ഏതൊക്കെയാണ്?', type: 'query' },
    { label: '🌐 ഭാഷ മാറ്റുക', type: 'switch_language' },
  ],
  [Language.TE]: [
    { label: '📊 మార్కెట్ ధరలు', query: 'ప్రస్తుత మార్కెట్ ధరలు ఏమిటి?', type: 'query' },
    { label: '🌦️ వాతావరణ నవీకరణ', query: 'వాతావరణ సూచన ఏమిటి?', type: 'query' },
    { label: '🌱 నేల ఆరోగ్యం', query: 'నా స్థానిక నేల రకం ఏమిటి మరియు నేను దానిని ఎలా మెరుగుపరచగలను?', type: 'query' },
    { label: '📅 పంటల క్యాలెండర్', query: 'పంట క్యాలెండర్ చూపించు.', type: 'query' },
    { label: '📜 ప్రభుత్వ పథకాలు', query: 'రైతుల కోసం ప్రభుత్వ పథకాల గురించి చెప్పండి.', type: 'query' },
    { label: '📞 హెల్ప్‌లైన్ నంబర్లు', query: 'వ్యవసాయ హెల్ప్‌లైన్ నంబర్లు ఏమిటి?', type: 'query' },
    { label: '🌐 భాషను మార్చండి', type: 'switch_language' },
  ],
};

const QuickActions: React.FC<QuickActionsProps> = ({ onSend, lang, isLoading, onSwitchLanguage }) => {
  const actions = QUICK_ACTIONS[lang] || QUICK_ACTIONS[Language.EN];

  const baseClasses = "px-4 py-2 text-sm font-medium rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200";
  const standardClasses = `${baseClasses} text-emerald-300 bg-slate-800/50 border border-emerald-800 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 disabled:bg-slate-700 disabled:text-slate-500 disabled:border-slate-600`;
  const prominentClasses = `${baseClasses} text-amber-900 bg-amber-500 border border-transparent hover:bg-amber-600 disabled:bg-amber-800 disabled:text-amber-500`;

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm p-2.5 border-t border-slate-700">
      <div className="max-w-4xl mx-auto flex items-center justify-center gap-2 flex-wrap">
        {actions.map((action) => {
          if (action.type === 'switch_language') {
            return (
              <button
                key={action.label}
                onClick={onSwitchLanguage}
                disabled={isLoading}
                className={standardClasses}
              >
                {action.label}
              </button>
            );
          }
          
          const isHelpline = action.query!.includes('helpline');
          return (
            <button
              key={action.query}
              onClick={() => onSend(action.query!)}
              disabled={isLoading}
              className={isHelpline ? prominentClasses : standardClasses}
            >
              {action.label}
            </button>
          )
        })}
      </div>
    </div>
  );
};

export default QuickActions;