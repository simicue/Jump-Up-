
import React, { useState, useCallback, useEffect, useRef } from 'react';
import GameEngine from './components/GameEngine';
import Shop from './components/Shop';
import Settings from './components/Settings';
import AdView from './components/AdView';
import CheckoutForm from './components/CheckoutForm';
import { GameState, ShopItem, Language } from './types';

const TRANSLATIONS = {
  en: {
    play: "PLAY", shop: "SHOP", settings: "SETTINGS", record: "BEST RECORD", 
    gameOver: "GAME OVER", height: "Height", revive: "REVIVE", retry: "RETRY", 
    mainMenu: "MAIN MENU", music: "MUSIC", sfx: "SFX", language: "LANGUAGE",
    coins: "COINS", owned: "OWNED", use: "USE", active: "ACTIVE", buy: "BUY",
    noAds: "NO ADS", cosmicPack: "COSMIC PACK", proPackDesc: "Revive instantly forever",
    freeRevive: "FREE REVIVE", adRevive: "AD REVIVE", recordPrefix: "Record: ",
    secPay: "Google Play Billing", merchant: "Merchant: JumpUp! Games"
  },
  es: {
    play: "JUGAR", shop: "TIENDA", settings: "CONFIG", record: "MEJOR RECORD", 
    gameOver: "FIN DEL JUEGO", height: "Altura", revive: "REVIVIR", retry: "REINTENTAR", 
    mainMenu: "MENÚ PRINCIPAL", music: "MÚSICA", sfx: "EFECTOS", language: "IDIOMA",
    coins: "MONEDAS", owned: "PROPIO", use: "USAR", active: "ACTIVO", buy: "COMPRAR",
    noAds: "SIN ANUNCIOS", cosmicPack: "PACK CÓSMICO", proPackDesc: "Revive al instante para siempre",
    freeRevive: "REVIVIR GRATIS", adRevive: "REVIVIR (AD)", recordPrefix: "Record: ",
    secPay: "Google Play Billing", merchant: "Comerciante: JumpUp! Games"
  },
  ja: {
    play: "プレイ", shop: "ショップ", settings: "設定", record: "最高記録", 
    gameOver: "ゲームオーバー", height: "高さ", revive: "復活", retry: "再試行", 
    mainMenu: "メインメニュー", music: "音楽", sfx: "効果音", language: "言語",
    coins: "コイン", owned: "所持済み", use: "使う", active: "使用中", buy: "購入",
    noAds: "広告なし", cosmicPack: "コズミックパック", proPackDesc: "永久に即時復活",
    freeRevive: "無料復活", adRevive: "広告で復活", recordPrefix: "記録: ",
    secPay: "Google Play 決済", merchant: "販売元: JumpUp! Games"
  }
};

const INITIAL_SKINS: ShopItem[] = [
  { id: 'skin_default', name: 'Classic Pink', price: 0, type: 'skin', color: '#f472b6', owned: true, rarity: 'common' },
  { id: 'skin_neon', name: 'Cyber Pulse', price: 40, type: 'skin', color: '#2dd4bf', owned: false, rarity: 'rare' },
  { id: 'skin_gold', name: 'Golden King', price: 500, type: 'skin', color: '#fbbf24', owned: false, rarity: 'legendary' },
  { id: 'skin_emerald', name: 'Jade Warrior', price: 80, type: 'skin', color: '#10b981', owned: false, rarity: 'epic' },
  { id: 'skin_ruby', name: 'Red Fury', price: 80, type: 'skin', color: '#ef4444', owned: false, rarity: 'epic' },
  { id: 'skin_ghost', name: 'Spirit', price: 150, type: 'skin', color: '#e2e8f0', owned: false, rarity: 'legendary' },
  { id: 'skin_ninja', name: 'Shadow Ninja', price: 200, type: 'skin', color: '#1e293b', owned: false, rarity: 'epic' },
  { id: 'skin_slime', name: 'Slime King', price: 120, type: 'skin', color: '#84cc16', owned: false, rarity: 'rare' },
  { id: 'skin_magma', name: 'Magma Golem', price: 250, type: 'skin', color: '#ea580c', owned: false, rarity: 'legendary' },
  { id: 'skin_frost', name: 'Frozen Soul', price: 180, type: 'skin', color: '#60a5fa', owned: false, rarity: 'epic' },
  { id: 'skin_burger', name: 'Burger Boy', price: 300, type: 'skin', color: '#f59e0b', owned: false, rarity: 'rare' },
  { id: 'skin_cat', name: 'Neon Cat', price: 350, type: 'skin', color: '#ec4899', owned: false, rarity: 'epic' },
  { id: 'skin_astronaut', name: 'Astronaut', price: 450, type: 'skin', color: '#cbd5e1', owned: false, rarity: 'legendary' },
  { id: 'skin_void', name: 'Void Stalker', price: 600, type: 'skin', color: '#4c1d95', owned: false, rarity: 'legendary' },
];

const INITIAL_BGS: ShopItem[] = [
  { id: 'bg_default', name: 'Midnight', price: 0, type: 'bg', color: '#0f172a', owned: true, rarity: 'common' },
  { id: 'bg_sunset', name: 'Vaporwave', price: 50, type: 'bg', color: '#4c1d95', owned: false, rarity: 'rare' },
  { id: 'bg_ocean', name: 'Deep Sea', price: 100, type: 'bg', color: '#082f49', owned: false, rarity: 'epic' },
  { id: 'bg_forest', name: 'Retro Forest', price: 150, type: 'bg', color: '#064e3b', owned: false, rarity: 'rare' },
  { id: 'bg_candy', name: 'Candy Sky', price: 200, type: 'bg', color: '#f0abfc', owned: false, rarity: 'epic' },
  { id: 'bg_volcano', name: 'Volcanic Peak', price: 300, type: 'bg', color: '#450a0a', owned: false, rarity: 'legendary' },
  { id: 'bg_glitch', name: 'Glitch Void', price: 400, type: 'bg', color: '#000000', owned: false, rarity: 'legendary' },
  { id: 'bg_zenith', name: 'Zenith', price: 500, type: 'bg', color: '#ffffff', owned: false, rarity: 'epic' },
  { id: 'bg_steampunk', name: 'Industrial', price: 350, type: 'bg', color: '#78350f', owned: false, rarity: 'rare' },
];

const INITIAL_UTILITIES: ShopItem[] = [
  { id: 'ut_rocket', name: 'Starting Rocket', price: 100, type: 'utility', color: '#f97316', owned: false, description: 'Skip the first 200m instantly' },
  { id: 'ut_magnet', name: 'Coin Magnet', price: 250, type: 'utility', color: '#3b82f6', owned: false, description: 'Attract coins from distance' },
  { id: 'ut_shield', name: 'Safety Shield', price: 400, type: 'utility', color: '#10b981', owned: false, description: 'Survive one fall per game' },
  { id: 'ut_double', name: 'Double Coins', price: 1000, type: 'utility', color: '#fbbf24', owned: false, description: 'Earn 2x coins permanently' },
];

const PREMIUM_SKIN: ShopItem = { id: 'skin_cosmic', name: 'COSMIC GOD', price: 0, type: 'skin', color: '#a855f7', owned: false, rarity: 'legendary' };

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  const [showSettings, setShowSettings] = useState(false);
  const [showAd, setShowAd] = useState(false);
  const [adType, setAdType] = useState<'rewarded' | 'interstitial'>('rewarded');
  const [checkoutItem, setCheckoutItem] = useState<{ name: string, price: string, type: 'premium' | 'noads' } | null>(null);
  
  const [lang, setLang] = useState<Language>(() => (localStorage.getItem('sky-lang') as Language) || 'en');
  
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem('sky-jumper-highscore') || 0));
  const [coins, setCoins] = useState(() => Number(localStorage.getItem('sky-jumper-coins') || 0));
  const [noAds, setNoAds] = useState(() => localStorage.getItem('pro_no_ads') === 'true');
  const [deathCount, setDeathCount] = useState(0);
  
  const [canRevive, setCanRevive] = useState(true);
  const [sessionKey, setSessionKey] = useState(0);
  const [isReviveMode, setIsReviveMode] = useState(false);
  
  const [musicVol, setMusicVol] = useState(() => Number(localStorage.getItem('sky-jumper-mvol') ?? 40));
  const [sfxVol, setSfxVol] = useState(() => Number(localStorage.getItem('sky-jumper-svol') ?? 60));
  
  const [skins, setSkins] = useState<ShopItem[]>(() => {
    const saved = localStorage.getItem('sky-jumper-skins');
    return saved ? JSON.parse(saved) : INITIAL_SKINS;
  });
  const [bgs, setBgs] = useState<ShopItem[]>(() => {
    const saved = localStorage.getItem('sky-jumper-bgs');
    return saved ? JSON.parse(saved) : INITIAL_BGS;
  });
  const [utilities, setUtilities] = useState<ShopItem[]>(() => {
    const saved = localStorage.getItem('sky-jumper-utilities');
    return saved ? JSON.parse(saved) : INITIAL_UTILITIES;
  });
  
  const [selectedSkin, setSelectedSkin] = useState(skins.find(s => s.owned)?.color || '#f472b6');
  const [selectedBg, setSelectedBg] = useState(bgs.find(b => b.owned)?.color || '#0f172a');
  const [currentDisplayBg, setCurrentDisplayBg] = useState(selectedBg);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    if (gameState === GameState.GAME_OVER) setCurrentDisplayBg('#1e0505');
    else setCurrentDisplayBg(selectedBg);
  }, [gameState, selectedBg]);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const musicIntervalRef = useRef<number | null>(null);

  const getCtx = () => {
    if (!audioCtxRef.current) audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    return audioCtxRef.current;
  };

  const stopMusic = () => {
    if (musicIntervalRef.current) {
        clearInterval(musicIntervalRef.current);
        musicIntervalRef.current = null;
    }
  };

  const startMusic = (mode: 'menu' | 'game') => {
    stopMusic();
    const ctx = getCtx();
    const notes = mode === 'menu' ? [261.63, 329.63, 392.00, 523.25] : [196.00, 261.63, 311.13, 392.00];
    const tempo = mode === 'menu' ? 800 : 400;

    musicIntervalRef.current = window.setInterval(() => {
        if (musicVol === 0 || gameState === GameState.PAUSED) return;
        
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const freq = notes[Math.floor(Math.random() * notes.length)];
        
        osc.type = mode === 'menu' ? 'triangle' : 'square';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime((musicVol / 100) * 0.05, ctx.currentTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (tempo/1000) * 0.9);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + tempo/1000);
    }, tempo);
  };

  useEffect(() => {
    if (gameState === GameState.START || gameState === GameState.SHOP) startMusic('menu');
    else if (gameState === GameState.PLAYING) startMusic('game');
    else stopMusic();
    return stopMusic;
  }, [gameState, musicVol]);

  const playClick = () => {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1000, ctx.currentTime);
    gain.gain.setValueAtTime((sfxVol / 100) * 0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  };

  const handleGameOver = useCallback((finalScore: number) => {
    setScore(finalScore);
    setGameState(GameState.GAME_OVER);
    setDeathCount(prev => prev + 1);

    if (finalScore > highScore) {
      setHighScore(finalScore);
      localStorage.setItem('sky-jumper-highscore', finalScore.toString());
    }

    if (!noAds && deathCount > 0 && deathCount % 3 === 0) {
      setAdType('interstitial');
      setShowAd(true);
    }
  }, [highScore, deathCount, noAds]);

  const handleCoinCollect = useCallback(() => {
    // Si tiene utilidad de monedas dobles comprada
    const multiplier = utilities.find(u => u.id === 'ut_double')?.owned ? 2 : 1;
    setCoins(prev => {
      const newVal = prev + multiplier;
      localStorage.setItem('sky-jumper-coins', newVal.toString());
      return newVal;
    });
  }, [utilities]);

  const startGame = () => {
    playClick();
    setSessionKey(prev => prev + 1);
    setIsReviveMode(false);
    setGameState(GameState.PLAYING);
    setScore(0);
    setCanRevive(true);
    setShowAd(false);
  };

  const triggerRevive = () => {
    if (noAds) {
      setIsReviveMode(true);
      setGameState(GameState.PLAYING);
      setCanRevive(false);
    } else {
      setAdType('rewarded');
      setShowAd(true);
    }
  };

  const onAdFinished = () => {
    if (adType === 'rewarded') {
      setIsReviveMode(true);
      setGameState(GameState.PLAYING);
      setCanRevive(false);
    }
    setShowAd(false);
  };

  const finalizePurchase = () => {
    if (!checkoutItem) return;
    if (checkoutItem.type === 'premium') {
      setCoins(prev => {
        const newVal = prev + 500; 
        localStorage.setItem('sky-jumper-coins', newVal.toString());
        return newVal;
      });
      const cosmicSkin = { ...PREMIUM_SKIN, owned: true };
      const updatedSkins = [...skins, cosmicSkin];
      setSkins(updatedSkins);
      localStorage.setItem('sky-jumper-skins', JSON.stringify(updatedSkins));
      setNoAds(true);
      localStorage.setItem('pro_no_ads', 'true');
    } else if (checkoutItem.type === 'noads') {
      setNoAds(true);
      localStorage.setItem('pro_no_ads', 'true');
    }
    setCheckoutItem(null);
  };

  const buyItem = (item: ShopItem) => {
    if (coins < item.price || item.owned) return;
    playClick();
    const newCoins = coins - item.price;
    setCoins(newCoins);
    localStorage.setItem('sky-jumper-coins', newCoins.toString());

    if (item.type === 'skin') {
      const updated = skins.map(s => s.id === item.id ? { ...s, owned: true } : s);
      setSkins(updated);
      localStorage.setItem('sky-jumper-skins', JSON.stringify(updated));
    } else if (item.type === 'bg') {
      const updated = bgs.map(b => b.id === item.id ? { ...b, owned: true } : b);
      setBgs(updated);
      localStorage.setItem('sky-jumper-bgs', JSON.stringify(updated));
    } else if (item.type === 'utility') {
      const updated = utilities.map(u => u.id === item.id ? { ...u, owned: true } : u);
      setUtilities(updated);
      localStorage.setItem('sky-jumper-utilities', JSON.stringify(updated));
    }
  };

  const changeLang = (l: Language) => {
    setLang(l);
    localStorage.setItem('sky-lang', l);
  };

  return (
    <div className="relative w-full h-full bg-black flex items-center justify-center overflow-hidden font-sans">
      <GameEngine 
        gameState={gameState} onGameOver={handleGameOver} onScoreUpdate={(s) => setScore(s)}
        onCoinCollect={handleCoinCollect} skinColor={selectedSkin} bgColor={currentDisplayBg}
        sessionKey={sessionKey} isReviveMode={isReviveMode} sfxVolume={sfxVol}
      />

      {gameState === GameState.PLAYING && (
        <div className="absolute top-10 left-1/2 -translate-x-1/2 z-40 text-center animate-in zoom-in duration-300">
          <p className="text-white font-black text-6xl drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)] tracking-tighter italic">{score}</p>
        </div>
      )}

      {gameState === GameState.START && (
        <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center z-50 p-6 text-center animate-in fade-in duration-500">
          <div className="relative mb-8 scale-110">
            <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-16 h-16 rounded-full animate-bounce shadow-[0_0_40px_rgba(255,255,255,0.3)]" style={{backgroundColor: selectedSkin}}>
                <div className="flex justify-center gap-2 mt-5">
                    <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
                    <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
                </div>
            </div>
            <h1 className="text-8xl font-black text-white tracking-tighter drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]">
              JUMP<span className="text-sky-400 italic">UP!</span>
            </h1>
          </div>

          <div className="flex flex-col items-center mb-10 bg-black/50 px-10 py-5 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden group">
            <span className="text-sky-400 font-black text-xs tracking-widest uppercase mb-1">{t.record}</span>
            <span className="text-white font-black text-5xl italic">{highScore}m</span>
          </div>

          <div className="flex items-center gap-3 mb-10 bg-yellow-500/20 px-8 py-3 rounded-full border border-yellow-500/30">
            <i className="fas fa-coins text-yellow-400 text-2xl"></i>
            <span className="text-yellow-400 font-black text-3xl">{coins}</span>
          </div>
          
          <div className="flex flex-col gap-5 w-full max-w-[320px]">
            <button onClick={startGame} className="py-7 bg-sky-500 hover:bg-sky-400 text-white rounded-[2.5rem] font-black text-5xl shadow-[0_15px_40px_rgba(14,165,233,0.5)] transition-all active:scale-95 group overflow-hidden relative">
                <span className="relative z-10">{t.play}</span>
            </button>
            <div className="grid grid-cols-2 gap-4">
               <button onClick={() => { playClick(); setGameState(GameState.SHOP); }} className="py-5 bg-slate-700 hover:bg-slate-600 text-white rounded-3xl font-black text-xl shadow-lg flex items-center justify-center gap-2">
                 <i className="fas fa-shopping-bag"></i> {t.shop}
               </button>
               <button onClick={() => { playClick(); setShowSettings(true); }} className="py-5 bg-slate-800 text-slate-300 rounded-3xl font-black text-xl shadow-lg flex items-center justify-center gap-2">
                 <i className="fas fa-sliders-h"></i> {t.settings}
               </button>
            </div>
          </div>
        </div>
      )}

      {gameState === GameState.GAME_OVER && (
        <div className="absolute inset-0 bg-red-950/80 backdrop-blur-md flex flex-col items-center justify-center z-50 p-6 animate-in zoom-in duration-300">
          <h2 className="text-7xl font-black text-white mb-8 italic tracking-tighter uppercase drop-shadow-2xl">{t.gameOver}</h2>
          
          <div className="flex flex-col gap-4 w-full max-w-sm mb-12">
            <div className="flex justify-between items-center bg-black/50 p-8 rounded-[2.5rem] border border-white/10 shadow-2xl">
              <span className="text-white/50 font-black tracking-widest text-xs uppercase">{t.height}</span>
              <span className="text-6xl text-white font-mono font-black">{score}m</span>
            </div>
            {score >= highScore && score > 0 && (
                <div className="bg-yellow-500 text-black font-black py-3 rounded-2xl text-center text-lg animate-bounce shadow-[0_0_30px_rgba(234,179,8,0.5)] uppercase tracking-tight">
                    🏆 New Record! 🏆
                </div>
            )}
          </div>

          <div className="flex flex-col gap-4 w-full max-w-[340px]">
            {canRevive && (
              <button onClick={() => { playClick(); triggerRevive(); }} 
                className="w-full py-7 bg-green-500 hover:bg-green-400 text-white rounded-[2.5rem] font-black text-3xl flex items-center justify-center gap-4 transition-all hover:scale-105 active:scale-95 shadow-[0_15px_45px_rgba(34,197,94,0.4)]">
                <i className="fas fa-play-circle"></i> {noAds ? t.freeRevive : t.adRevive}
              </button>
            )}
            <button onClick={startGame} className="w-full py-6 bg-white hover:bg-slate-100 text-slate-950 rounded-[2.5rem] font-black text-2xl transition-transform active:scale-95 shadow-xl">{t.retry}</button>
            <button onClick={() => { playClick(); setGameState(GameState.START); }} className="w-full py-4 bg-slate-900/50 text-white border border-white/10 rounded-[2.5rem] font-black text-xl transition-transform active:scale-95">{t.mainMenu}</button>
          </div>
        </div>
      )}

      {showAd && <AdView onComplete={onAdFinished} onClose={() => setShowAd(false)} />}

      {checkoutItem && <CheckoutForm itemName={checkoutItem.name} price={checkoutItem.price} lang={lang} onSuccess={finalizePurchase} onCancel={() => setCheckoutItem(null)} />}

      {gameState === GameState.SHOP && (
        <Shop 
          coins={coins} skins={skins} bgs={bgs} utilities={utilities} noAds={noAds} lang={lang}
          onBuy={buyItem} onBuyPremium={() => setCheckoutItem({ name: t.cosmicPack + ' PRO', price: '$2.99 USD', type: 'premium' })} 
          onBuyNoAds={() => setCheckoutItem({ name: 'PRO NO ADS', price: '$5.00 USD', type: 'noads' })}
          onSelectSkin={(c) => { playClick(); setSelectedSkin(c); }} onSelectBg={(c) => { playClick(); setSelectedBg(c); }}
          selectedSkin={selectedSkin} selectedBg={selectedBg} onClose={() => { playClick(); setGameState(GameState.START); }} 
        />
      )}

      {showSettings && (
        <Settings 
          musicVol={musicVol} sfxVol={sfxVol} lang={lang}
          onMusicChange={(v) => { setMusicVol(v); localStorage.setItem('sky-jumper-mvol', v.toString()); }} 
          onSfxChange={(v) => { setSfxVol(v); localStorage.setItem('sky-jumper-svol', v.toString()); }}
          onLangChange={changeLang} onClose={() => { playClick(); setShowSettings(false); }}
        />
      )}
    </div>
  );
};

export default App;
