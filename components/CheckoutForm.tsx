
import React, { useState, useEffect } from 'react';
import { Language } from '../types';

interface CheckoutFormProps {
  itemName: string;
  price: string;
  lang: Language;
  onSuccess: () => void;
  onCancel: () => void;
}

const CheckoutForm: React.FC<CheckoutFormProps> = ({ itemName, price, lang, onSuccess, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [card, setCard] = useState({ number: '', expiry: '', cvc: '', name: '' });
  const [cardType, setCardType] = useState<'visa' | 'mastercard' | 'unknown'>('unknown');

  const t = {
    en: { pay: "PAY NOW", cardName: "Cardholder Name", cardNum: "Card Number", merchant: "Merchant: JumpUp! Games", title: "Google Play Billing", errorNum: "Invalid card number.", errorExp: "Expired or invalid date.", processing: "PROCESSING...", footer: "Google Play protects your purchase." },
    es: { pay: "PAGAR AHORA", cardName: "Titular de la Tarjeta", cardNum: "Número de Tarjeta", merchant: "Comerciante: JumpUp! Games", title: "Google Play Billing", errorNum: "Número de tarjeta inválido.", errorExp: "Fecha expirada o inválida.", processing: "PROCESANDO...", footer: "Google Play protege tu compra." },
    ja: { pay: "今すぐ支払う", cardName: "カード名義", cardNum: "カード番号", merchant: "販売元: JumpUp! Games", title: "Google Play 決済", errorNum: "カード番号が無効です。", errorExp: "有効期限が無効です。", processing: "処理中...", footer: "Google Playで安全に購入できます。" }
  }[lang];

  useEffect(() => {
    const num = card.number.replace(/\s/g, '');
    if (num.startsWith('4')) setCardType('visa');
    else if (/^(5[1-5]|2[2-7])/.test(num)) setCardType('mastercard');
    else setCardType('unknown');
  }, [card.number]);

  const validateLuhn = (number: string) => {
    let sum = 0;
    let shouldDouble = false;
    for (let i = number.length - 1; i >= 0; i--) {
      let digit = parseInt(number.charAt(i));
      if (shouldDouble) { if ((digit *= 2) > 9) digit -= 9; }
      sum += digit;
      shouldDouble = !shouldDouble;
    }
    return sum % 10 === 0;
  };

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanNumber = card.number.replace(/\s/g, '');
    if (cleanNumber.length < 16 || !validateLuhn(cleanNumber)) {
      setError(t.errorNum);
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onSuccess();
    }, 3000);
  };

  return (
    <div className="absolute inset-0 bg-black/95 backdrop-blur-2xl z-[120] flex items-center justify-center p-4 animate-in fade-in zoom-in duration-300">
      <div className="bg-white text-slate-900 w-full max-w-md rounded-[2.5rem] p-8 shadow-[0_25px_60px_rgba(0,0,0,0.8)] flex flex-col border-t-8 border-green-500">
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-3">
            <i className="fab fa-google-play text-green-600 text-3xl"></i>
            <div>
              <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{t.title}</h2>
              <h3 className="text-2xl font-black tracking-tight leading-none truncate max-w-[200px]">{itemName}</h3>
            </div>
          </div>
          <button onClick={onCancel} className="text-slate-300 hover:text-red-500 transition-colors">
            <i className="fas fa-times-circle text-2xl"></i>
          </button>
        </div>

        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mb-6 flex justify-between items-center shadow-inner">
          <span className="font-bold text-slate-500 text-xs">{t.merchant}</span>
          <span className="font-black text-2xl text-green-600">{price}</span>
        </div>

        {error && <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-xs font-bold flex items-center gap-2 animate-bounce"><i className="fas fa-exclamation-triangle"></i> {error}</div>}

        <form onSubmit={handlePay} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase text-slate-400 ml-1">{t.cardName}</label>
            <input required type="text" placeholder="NAME" className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 font-bold focus:border-green-500 outline-none transition-all uppercase"
              value={card.name} onChange={e => setCard({...card, name: e.target.value})} />
          </div>

          <div className="space-y-1">
            <label className="text-[9px] font-black uppercase text-slate-400 ml-1">{t.cardNum}</label>
            <div className="relative">
              <input required type="text" placeholder="4000 0000 0000 0000" maxLength={19} className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 font-bold focus:border-green-500 outline-none transition-all pl-12"
                value={card.number} onChange={e => setCard({...card, number: e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim()})} />
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 text-xl">
                {cardType === 'visa' ? <i className="fab fa-cc-visa text-blue-600"></i> : cardType === 'mastercard' ? <i className="fab fa-cc-mastercard text-orange-500"></i> : <i className="far fa-credit-card"></i>}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-slate-400 ml-1">EXP</label>
              <input required type="text" placeholder="12/28" maxLength={5} className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 font-bold focus:border-green-500 outline-none transition-all text-center"
                value={card.expiry} onChange={e => setCard({...card, expiry: e.target.value.replace(/\D/g, '').replace(/(.{2})/, '$1/').trim()})} />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-slate-400 ml-1">CVC</label>
              <input required type="text" placeholder="000" maxLength={3} className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl px-4 py-3 font-bold focus:border-green-500 outline-none transition-all text-center"
                value={card.cvc} onChange={e => setCard({...card, cvc: e.target.value.replace(/\D/g, '')})} />
            </div>
          </div>

          <button disabled={loading} className="w-full py-5 bg-slate-900 hover:bg-black text-white rounded-2xl font-black text-xl transition-all shadow-2xl active:scale-95 disabled:opacity-50 mt-4 flex items-center justify-center gap-3">
            {loading ? <><i className="fas fa-spinner animate-spin"></i> {t.processing}</> : t.pay}
          </button>
        </form>
        <p className="mt-6 text-[8px] text-slate-400 text-center leading-relaxed font-bold">{t.footer}</p>
      </div>
    </div>
  );
};

export default CheckoutForm;
