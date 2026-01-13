
import React from 'react';
import { Language } from '../types';

interface SettingsProps {
  musicVol: number;
  sfxVol: number;
  lang: Language;
  onMusicChange: (v: number) => void;
  onSfxChange: (v: number) => void;
  onLangChange: (l: Language) => void;
  onClose: () => void;
}

const Settings: React.FC<SettingsProps> = ({ musicVol, sfxVol, lang, onMusicChange, onSfxChange, onLangChange, onClose }) => {
  const t = {
    en: { title: "SETTINGS", music: "Music", sfx: "Effects", lang: "Language", done: "DONE" },
    es: { title: "CONFIGURACIÓN", music: "Música", sfx: "Efectos", lang: "Idioma", done: "LISTO" },
    ja: { title: "設定", music: "音楽", sfx: "効果音", lang: "言語", done: "完了" }
  }[lang];

  return (
    <div className="absolute inset-0 bg-slate-950/90 z-[70] flex flex-col items-center justify-center p-6 animate-in fade-in duration-300">
      <div className="bg-slate-900 border border-slate-800 p-10 rounded-[2.5rem] w-full max-w-sm shadow-2xl relative">
        <button onClick={onClose} className="absolute top-6 right-6 text-slate-500 hover:text-white text-2xl transition-colors">
          <i className="fas fa-times-circle"></i>
        </button>
        
        <h2 className="text-4xl font-black text-white mb-10 italic tracking-tighter uppercase">{t.title}</h2>
        
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex justify-between items-center text-slate-400 font-black uppercase text-xs tracking-[0.2em]">
              <span>{t.music}</span>
              <span className="text-sky-400 font-mono">{musicVol}%</span>
            </div>
            <input 
              type="range" min="0" max="100" value={musicVol} 
              onChange={(e) => onMusicChange(Number(e.target.value))}
              className="w-full h-2.5 bg-slate-800 rounded-full appearance-none cursor-pointer accent-sky-500"
            />
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center text-slate-400 font-black uppercase text-xs tracking-[0.2em]">
              <span>{t.sfx}</span>
              <span className="text-sky-400 font-mono">{sfxVol}%</span>
            </div>
            <input 
              type="range" min="0" max="100" value={sfxVol} 
              onChange={(e) => onSfxChange(Number(e.target.value))}
              className="w-full h-2.5 bg-slate-800 rounded-full appearance-none cursor-pointer accent-sky-500"
            />
          </div>

          <div className="space-y-4">
            <div className="text-slate-400 font-black uppercase text-xs tracking-[0.2em]">{t.lang}</div>
            <div className="grid grid-cols-3 gap-2">
              {[
                {id: 'en', label: 'EN'},
                {id: 'es', label: 'ES'},
                {id: 'ja', label: 'JA'}
              ].map(l => (
                <button 
                  key={l.id}
                  onClick={() => onLangChange(l.id as Language)}
                  className={`py-3 rounded-xl font-black transition-all border-2 ${lang === l.id ? 'bg-sky-500 text-white border-sky-400' : 'bg-slate-800 text-slate-500 border-transparent'}`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button 
          onClick={onClose}
          className="w-full mt-12 py-5 bg-sky-500 hover:bg-sky-400 text-white rounded-3xl font-black text-2xl transition-all shadow-xl active:scale-95"
        >
          {t.done}
        </button>
      </div>
    </div>
  );
};

export default Settings;
