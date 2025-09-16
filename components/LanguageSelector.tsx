import React from 'react';
import { Language } from '../types';
import { LANGUAGES } from '../constants';

interface LanguageSelectorProps {
  onSelect: (language: Language) => void;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ onSelect }) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-slate-900 p-4">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-slate-100">Choose Your Language</h2>
        <p className="text-slate-400 mt-1">कृपया अपनी भाषा चुनें</p>
      </div>
      <div className="grid grid-cols-2 gap-5 w-full max-w-lg">
        {LANGUAGES.map((lang) => (
          <button
            key={lang.code}
            onClick={() => onSelect(lang.code)}
            className="p-6 bg-slate-800/50 rounded-xl border border-slate-700 shadow-sm hover:shadow-lg hover:scale-105 hover:border-emerald-500 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-slate-900"
          >
            <p className="text-lg font-semibold text-emerald-400">{lang.name}</p>
            <p className="text-2xl font-bold text-slate-200">{lang.nativeName}</p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default LanguageSelector;