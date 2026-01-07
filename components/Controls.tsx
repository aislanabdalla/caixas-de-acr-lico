import React from 'react';
import { BoxState, CalculationResult } from '../types';
import { THICKNESS_OPTIONS, LID_OPTIONS } from '../constants';
import { formatCurrency, formatArea } from '../utils/calculations';
import { Calculator, Box, Scan, Settings2, DollarSign, Plus, FileText, ShoppingCart, Minus, FolderOpen, User, Phone } from 'lucide-react';

interface ControlsProps {
  state: BoxState;
  onChange: (updates: Partial<BoxState>) => void;
  result: CalculationResult;
  onAddToQuote: () => void;
  onOpenQuote: () => void;
  onOpenHistory: () => void;
  onNewQuote: () => void;
  quoteCount: number;
  quoteId: string;
  clientName: string;
  setClientName: (name: string) => void;
  clientPhone: string;
  setClientPhone: (phone: string) => void;
}

const SliderInput = ({ 
  label, 
  value, 
  onChange, 
  min, 
  max, 
  unit 
}: { 
  label: string; 
  value: number; 
  onChange: (val: number) => void; 
  min: number; 
  max: number; 
  unit: string 
}) => (
  <div className="mb-4">
    <div className="flex justify-between mb-1">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <span className="text-sm font-bold text-blue-600">{value} {unit}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
    />
  </div>
);

export const Controls: React.FC<ControlsProps> = ({ 
  state, 
  onChange, 
  result, 
  onAddToQuote, 
  onOpenQuote, 
  onOpenHistory,
  onNewQuote,
  quoteCount,
  quoteId,
  clientName,
  setClientName,
  clientPhone,
  setClientPhone
}) => {
  return (
    <div className="h-full flex flex-col bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
      <div className="p-6 bg-gradient-to-r from-blue-600 to-indigo-700 text-white shrink-0">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-xl font-black flex items-center gap-2 tracking-tight">
              <Box className="w-6 h-6" />
              CAIXAS DE ACRÍLICO
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="bg-white/20 px-2 py-0.5 rounded text-[10px] font-mono font-bold">
                {quoteId}
              </span>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button 
              onClick={onNewQuote}
              className="bg-orange-500 hover:bg-orange-600 text-white px-3 py-1.5 rounded-lg transition-colors shadow-lg font-bold text-[10px] flex flex-col items-center leading-tight border border-orange-400"
              title="Novo Orçamento"
            >
              <span>NOVO</span>
              <span>ORÇAMENTO</span>
            </button>
            <button 
              onClick={onOpenHistory}
              className="bg-white/10 hover:bg-white/20 p-2 rounded-lg transition-colors"
              title="Histórico"
            >
              <FolderOpen className="w-5 h-5" />
            </button>
            <button 
              onClick={onOpenQuote}
              className="relative bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors"
              title="Carrinho"
            >
              <FileText className="w-5 h-5" />
              {quoteCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {quoteCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="relative">
            <User className="absolute left-2 top-2.5 h-3.5 w-3.5 text-blue-200" />
            <input 
              type="text" 
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Cliente"
              className="w-full pl-7 pr-2 py-2 bg-white/10 border border-white/20 rounded-lg text-xs text-white placeholder-blue-200 focus:outline-none focus:bg-white/20"
            />
          </div>
          <div className="relative">
            <Phone className="absolute left-2 top-2.5 h-3.5 w-3.5 text-blue-200" />
            <input 
              type="text" 
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              placeholder="WhatsApp"
              className="w-full pl-7 pr-2 py-2 bg-white/10 border border-white/20 rounded-lg text-xs text-white placeholder-blue-200 focus:outline-none focus:bg-white/20"
            />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <section>
          <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Scan className="w-3 h-3" /> Dimensões (cm)
          </h3>
          <SliderInput label="Largura (L)" value={state.width} onChange={(v) => onChange({ width: v })} min={5} max={100} unit="cm" />
          <SliderInput label="Altura (A)" value={state.height} onChange={(v) => onChange({ height: v })} min={5} max={100} unit="cm" />
          <SliderInput label="Profundidade (P)" value={state.depth} onChange={(v) => onChange({ depth: v })} min={5} max={100} unit="cm" />
        </section>

        <section>
          <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Calculator className="w-3 h-3" /> Espessura
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {THICKNESS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => onChange({ thickness: opt.value })}
                className={`py-2 px-1 text-xs rounded-lg border transition-all ${
                  state.thickness === opt.value
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-blue-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Settings2 className="w-3 h-3" /> Modelo da Tampa
          </h3>
          <div className="space-y-2">
            {LID_OPTIONS.map((option) => (
              <label 
                key={option.value}
                className={`flex items-start p-2.5 border rounded-lg cursor-pointer transition-all ${
                  state.lidType === option.value ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <input type="radio" checked={state.lidType === option.value} onChange={() => onChange({ lidType: option.value })} className="mt-1" />
                <div className="ml-3">
                  <span className="block text-xs font-bold text-gray-800">{option.label}</span>
                </div>
              </label>
            ))}
          </div>
        </section>

        {/* Campo Quantidade em Laranja para facilitar visualização */}
        <section>
          <div className="flex items-center justify-between p-4 bg-orange-100 rounded-xl border-2 border-orange-200 shadow-sm">
             <span className="text-xs font-black text-orange-900 uppercase">Quantidade:</span>
             <div className="flex items-center gap-3">
                <button 
                  onClick={() => onChange({ quantity: Math.max(1, state.quantity - 1) })}
                  className="w-10 h-10 flex items-center justify-center bg-white border border-orange-300 rounded-lg text-orange-700 shadow-sm active:scale-95"
                >
                  <Minus className="w-5 h-5" />
                </button>
                <div className="w-16 h-10 flex items-center justify-center bg-white border-2 border-orange-500 rounded-lg">
                  <span className="font-mono font-black text-xl text-gray-900">{state.quantity}</span>
                </div>
                <button 
                  onClick={() => onChange({ quantity: state.quantity + 1 })}
                  className="w-10 h-10 flex items-center justify-center bg-white border border-orange-300 rounded-lg text-orange-700 shadow-sm active:scale-95"
                >
                  <Plus className="w-5 h-5" />
                </button>
             </div>
          </div>
        </section>
      </div>

      <div className="bg-gray-50 p-6 border-t border-gray-200 shrink-0">
        <div className="flex items-end justify-between mb-4">
          <div className="text-gray-500 text-[10px] font-bold uppercase">Subtotal</div>
          <div className="text-3xl font-black text-gray-900 tracking-tighter">
            {formatCurrency(result.totalPrice * state.quantity)}
          </div>
        </div>
        <button 
          onClick={onAddToQuote}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-[0.98]"
        >
          <ShoppingCart className="w-5 h-5" />
          Adicionar ao Orçamento
        </button>
      </div>
    </div>
  );
};