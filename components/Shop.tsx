
import React, { useState } from 'react';
import { ShopItem, Rarity, Language } from '../types';

interface ShopProps {
  coins: number;
  skins: ShopItem[];
  bgs: ShopItem[];
  utilities: ShopItem[];
  noAds: boolean;
  lang: Language;
  onBuy: (item: ShopItem) => void;
  onBuyPremium: () => void;
  onBuyNoAds: () => void;
  onSelectSkin: (color: string) => void;
  onSelectBg: (color: string) => void;
  selectedSkin: string;
  selectedBg: string;
  onClose: () => void;
}

const RARITY_COLORS: Record<Rarity, string> = {
  common: 'text-slate-400',
  rare: 'text-sky-400',
  epic: 'text-purple-400',
  legendary: 'text-amber-400'
};

const Shop: React.FC<ShopProps> = ({ 
  coins, skins, bgs, utilities, noAds, lang, onBuy, onBuyPremium, onBuyNoAds, onSelectSkin, onSelectBg, selectedSkin, selectedBg, onClose 
}) => {
  const [tab, setTab] = useState<'skin' | 'bg' | 'utility' | 'premium'>('skin');

  const t = {
    en: { title: "HYPER SHOP", skins: "SKINS", bgs: "WORLDS", utility: "POWER-UPS", premium: "PRO", noAds: "NO ADS", reviveDesc: "Revive instantly forever", cosmicPack: "COSMIC PACK", diosDesc: "GOD SKIN + 500 COINS", value: "SPECIAL PRICE", chosen: "ACTIVE", use: "USE" },
    es: { title: "HÍPER TIENDA", skins: "SKINS", bgs: "MUNDOS", utility: "MEJORAS", premium: "PRO", noAds: "SIN ANUNCIOS", reviveDesc: "Revive al instante para siempre", cosmicPack: "PACK CÓSMICO", diosDesc: "SKIN DIOS + 500 MONEDAS", value: "PRECIO ESPECIAL", chosen: "ACTIVO", use: "USAR" },
    ja: { title: "ハイパーショップ", skins: "キャラ", bgs: "ワールド", utility: "パワーアップ", premium: "プロ", noAds: "広告なし", reviveDesc: "永久に即時復活", cosmicPack: "コズミックパック", diosDesc: "神スキン + 500コイン", value: "特別価格", chosen: "使用中", use: "使う" }
  }[lang];

  const getItems = () => {
    switch(tab) {
      case 'skin': return skins;
      case 'bg': return bgs;
      case 'utility': return utilities;
      default: return [];
    }
  };

  const items = getItems();

  return (
    <div className="absolute inset-0 bg-slate-950 z-[60] flex flex-col animate-in slide-in-from-bottom duration-500">
      <div className="p-6 pt-10 border-b border-slate-900 flex justify-between items-center bg-slate-950/80 backdrop-blur-md">
        <h2 className="text-3xl font-black text-white italic tracking-tighter uppercase">{t.title}</h2>
        <div className="flex items-center gap-2 bg-yellow-500/10 px-4 py-1.5 rounded-full border border-yellow-500/20">
          <i className="fas fa-coins text-yellow-500 text-sm"></i>
          <span className="text-yellow-500 font-black text-lg">{coins}</span>
        </div>
        <button onClick={onClose} className="text-slate-600 hover:text-white text-2xl transition-all">
          <i className="fas fa-times-circle"></i>
        </button>
      </div>

      <div className="flex p-2 bg-slate-950 gap-1 border-b border-slate-900 overflow-x-auto no-scrollbar">
        {['skin', 'bg', 'utility', 'premium'].map((id) => (
          <button 
            key={id}
            onClick={() => setTab(id as any)} 
            className={`flex-none px-6 py-3 rounded-2xl font-black text-[10px] tracking-widest transition-all uppercase ${tab === id ? 'bg-sky-500 text-white shadow-lg' : 'text-slate-600 hover:text-slate-400'}`}
          >
            {t[id as keyof typeof t] || id}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 gap-4 pb-24 no-scrollbar">
        {tab === 'premium' ? (
          <div className="col-span-2 space-y-4">
            <div className="bg-slate-900/50 p-6 rounded-[2rem] border border-sky-500/20 flex justify-between items-center shadow-xl">
                <div>
                    <h4 className="text-white font-black text-lg">{t.noAds}</h4>
                    <p className="text-slate-500 text-[10px] italic">{t.reviveDesc}</p>
                </div>
                {noAds ? (
                    <span className="text-sky-400 font-black text-[10px] px-3 py-1.5 bg-sky-500/10 rounded-xl border border-sky-500/20 uppercase tracking-widest italic">OWNED</span>
                ) : (
                    <button onClick={onBuyNoAds} className="bg-sky-500 text-white px-4 py-2.5 rounded-xl font-black text-xs shadow-xl active:scale-95">$5.00</button>
                )}
            </div>

            <div className="bg-gradient-to-br from-slate-900 to-slate-950 p-8 rounded-[2.5rem] border-2 border-amber-500/30 text-center shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-red-600 text-white text-[8px] font-black px-6 py-1.5 -rotate-45 translate-x-6 translate-y-3 uppercase animate-pulse">{t.value}</div>
              <div className="w-20 h-20 mx-auto rounded-3xl bg-[#a855f7] border-4 border-amber-400 shadow-[0_0_30px_rgba(168,85,247,0.4)] animate-pulse flex items-center justify-center mb-6">
                  <div className="flex gap-1.5">
                      <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                      <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
                  </div>
              </div>
              <h3 className="text-2xl font-black text-white mb-1 tracking-tighter italic">{t.cosmicPack}</h3>
              <p className="text-slate-400 text-xs mb-6">{t.diosDesc}</p>
              <button onClick={onBuyPremium} className="w-full py-4 bg-amber-500 text-white rounded-[1.5rem] font-black text-xl transition-all shadow-xl active:scale-95">$2.99 USD</button>
            </div>
          </div>
        ) : (
          items.map(item => {
            const isSelected = item.type === 'skin' ? selectedSkin === item.color : selectedBg === item.color;
            const canAfford = coins >= item.price;
            
            return (
              <div key={item.id} className={`bg-slate-900/40 rounded-[2rem] border-2 p-4 flex flex-col items-center transition-all ${isSelected ? 'border-sky-500 shadow-xl' : 'border-slate-800'}`}>
                <div className={`w-14 h-14 rounded-2xl mb-3 shadow-inner flex items-center justify-center relative ${isSelected ? 'scale-110' : ''}`} style={{ backgroundColor: item.color }}>
                  {item.type === 'skin' ? (
                    <div className="flex gap-1">
                      <div className="w-1 h-1 bg-white rounded-full"></div>
                      <div className="w-1 h-1 bg-white rounded-full"></div>
                    </div>
                  ) : <i className="fas fa-layer-group text-white/10 text-xl"></i>}
                  {isSelected && (
                    <div className="absolute -top-1.5 -right-1.5 bg-sky-500 text-white rounded-full w-5 h-5 flex items-center justify-center border-2 border-slate-950 animate-bounce">
                      <i className="fas fa-check text-[8px]"></i>
                    </div>
                  )}
                </div>
                
                <span className={`text-[8px] font-black uppercase tracking-widest mb-1 ${RARITY_COLORS[item.rarity || 'common']}`}>
                  {item.rarity || 'common'}
                </span>
                
                <p className="text-white font-black text-[10px] mb-1 uppercase tracking-tighter truncate w-full text-center">
                  {item.name}
                </p>

                {item.description && (
                  <p className="text-slate-500 text-[8px] mb-3 text-center leading-tight">
                    {item.description}
                  </p>
                )}

                {item.owned ? (
                  <button 
                    onClick={() => {
                      if (item.type === 'skin') onSelectSkin(item.color);
                      else if (item.type === 'bg') onSelectBg(item.color);
                    }}
                    className={`w-full py-2.5 rounded-xl text-[9px] font-black tracking-widest transition-all ${isSelected ? 'bg-sky-500 text-white' : 'bg-slate-800 text-slate-500'}`}
                    disabled={item.type === 'utility'} // Las utilidades son pasivas una vez compradas
                  >
                    {item.type === 'utility' ? 'ACTIVE' : (isSelected ? t.chosen : t.use)}
                  </button>
                ) : (
                  <button 
                    onClick={() => onBuy(item)} 
                    disabled={!canAfford}
                    className={`w-full py-2.5 rounded-xl text-[9px] font-black flex items-center justify-center gap-2 ${canAfford ? 'bg-yellow-500 text-slate-950' : 'bg-slate-800 text-slate-700 cursor-not-allowed'}`}
                  >
                    <i className="fas fa-coins text-[8px]"></i> {item.price}
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Shop;
