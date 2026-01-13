
import React, { useState, useEffect } from 'react';

interface PaymentModalProps {
  itemName: string;
  price: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ itemName, price, onConfirm, onCancel }) => {
  const [status, setStatus] = useState<'IDLE' | 'PROCESSING' | 'SUCCESS'>('IDLE');

  const handlePay = () => {
    setStatus('PROCESSING');
    setTimeout(() => {
      setStatus('SUCCESS');
      setTimeout(() => {
        onConfirm();
      }, 1500);
    }, 2000);
  };

  return (
    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-[110] flex items-center justify-center p-6 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
        {status === 'IDLE' && (
          <>
            <h3 className="text-2xl font-black text-white mb-2 italic tracking-tight">CONFIRM PURCHASE</h3>
            <p className="text-slate-400 text-sm mb-6">You are about to buy <span className="text-sky-400 font-bold">{itemName}</span></p>
            
            <div className="bg-slate-800/50 rounded-2xl p-4 mb-8 border border-white/5">
              <div className="flex justify-between items-center">
                <span className="text-slate-500 font-bold text-xs uppercase">Total Due</span>
                <span className="text-white font-black text-2xl">{price}</span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button 
                onClick={handlePay}
                className="w-full py-4 bg-sky-500 text-white rounded-2xl font-black text-lg active:scale-95 transition-transform shadow-lg shadow-sky-500/20"
              >
                PAY NOW
              </button>
              <button 
                onClick={onCancel}
                className="w-full py-3 text-slate-500 font-bold hover:text-slate-300"
              >
                CANCEL
              </button>
            </div>
          </>
        )}

        {status === 'PROCESSING' && (
          <div className="py-12 flex flex-col items-center text-center">
            <div className="w-16 h-16 border-4 border-sky-500/30 border-t-sky-500 rounded-full animate-spin mb-6"></div>
            <h3 className="text-xl font-black text-white italic">PROCESSING...</h3>
            <p className="text-slate-500 text-sm mt-2">Connecting to secure server</p>
          </div>
        )}

        {status === 'SUCCESS' && (
          <div className="py-12 flex flex-col items-center text-center animate-in zoom-in duration-300">
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(34,197,94,0.4)]">
              <i className="fas fa-check text-2xl text-white"></i>
            </div>
            <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">PURCHASE COMPLETE!</h3>
            <p className="text-slate-500 text-sm mt-2">Your item is now available</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;
