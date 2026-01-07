import React, { useState } from 'react';
import { QuoteItem, QuoteMetadata } from '../types';
import { formatCurrency } from '../utils/calculations';
import { LID_OPTIONS } from '../constants';
import { X, Trash2, Printer, User, ArrowLeft, Eye, FileText, Save, Phone } from 'lucide-react';

interface QuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: QuoteItem[];
  onRemoveItem: (id: string) => void;
  onSaveQuote: () => void;
  meta: QuoteMetadata;
  setClientName: (name: string) => void;
  setClientPhone: (phone: string) => void;
  readOnly?: boolean;
}

export const QuoteModal: React.FC<QuoteModalProps> = ({ 
  isOpen, 
  onClose, 
  items, 
  onRemoveItem, 
  onSaveQuote, 
  meta,
  setClientName,
  setClientPhone,
  readOnly = false
}) => {
  const [showPreview, setShowPreview] = useState(false);

  if (!isOpen) return null;

  const totalQuoteValue = items.reduce((sum, item) => sum + (item.result.totalPrice * item.state.quantity), 0);
  const getLidLabel = (type: string) => LID_OPTIONS.find(l => l.value === type)?.label || type;

  const handlePrint = () => {
    const printWindow = window.open('', '_blank', 'width=900,height=800');
    if (!printWindow) {
      alert("Habilite pop-ups para imprimir.");
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Orçamento ${meta.id}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap');
          body { font-family: 'Inter', sans-serif; margin: 0; padding: 20mm; color: #111; }
          .header { display: flex; justify-content: space-between; border-bottom: 4px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; }
          .brand h1 { margin: 0; font-size: 32px; font-weight: 900; color: #1e3a8a; text-transform: uppercase; }
          .meta { text-align: right; }
          .quote-id { font-family: monospace; font-weight: bold; background: #f1f5f9; padding: 5px 10px; border-radius: 4px; border: 1px solid #e2e8f0; }
          .client-box { background: #f8fafc; border-left: 6px solid #2563eb; padding: 20px; border-radius: 0 8px 8px 0; margin-bottom: 30px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
          th { text-align: left; padding: 12px; font-size: 11px; text-transform: uppercase; border-bottom: 2px solid #000; }
          td { padding: 15px 12px; border-bottom: 1px solid #e2e8f0; }
          .col-qty { width: 50px; text-align: center; font-weight: bold; }
          .col-price { text-align: right; font-family: monospace; font-weight: bold; }
          .thumb { width: 60px; height: 60px; object-fit: cover; border-radius: 4px; border: 1px solid #ddd; margin-right: 15px; }
          .item-desc { display: flex; align-items: center; }
          .total-section { display: flex; justify-content: flex-end; }
          .total-box { border-top: 3px solid #000; padding-top: 15px; width: 300px; display: flex; justify-content: space-between; font-size: 20px; font-weight: 900; color: #2563eb; }
          .footer { margin-top: 50px; text-align: center; font-size: 11px; color: #64748b; border-top: 1px solid #eee; padding-top: 20px; }
          @media print { .no-print { display: none; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="brand"><h1>Orçamento</h1><p>Peças em Acrílico Sob Medida</p></div>
          <div class="meta"><div class="quote-id">${meta.id}</div><p>Data: ${new Date().toLocaleDateString('pt-BR')}</p></div>
        </div>
        <div class="client-box">
          <p><strong>CLIENTE:</strong> ${meta.clientName || 'Consumidor Final'}</p>
          <p><strong>CONTATO:</strong> ${meta.clientPhone || '-'}</p>
        </div>
        <table>
          <thead><tr><th>Qtd</th><th>Descrição</th><th style="text-align:right">Unitário</th><th style="text-align:right">Total</th></tr></thead>
          <tbody>
            ${items.map(item => `
              <tr>
                <td class="col-qty">${item.state.quantity}</td>
                <td>
                  <div class="item-desc">
                    ${item.thumbnail ? `<img src="${item.thumbnail}" class="thumb" />` : ''}
                    <div>
                      <strong>Caixa Acrílica ${item.state.thickness}mm</strong><br>
                      ${item.state.width}x${item.state.height}x${item.state.depth}cm • ${getLidLabel(item.state.lidType)}
                    </div>
                  </div>
                </td>
                <td class="col-price">${formatCurrency(item.result.totalPrice)}</td>
                <td class="col-price">${formatCurrency(item.result.totalPrice * item.state.quantity)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="total-section">
          <div class="total-box"><span>TOTAL GERAL:</span><span>${formatCurrency(totalQuoteValue)}</span></div>
        </div>
        <div class="footer">Validade do orçamento: 15 dias. Gerado por Caixas de Acrílico.</div>
        <script>window.onload = () => { setTimeout(() => { window.print(); window.close(); }, 500); }</script>
      </body>
      </html>
    `;
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  if (showPreview) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-gray-900/95 overflow-hidden animate-in fade-in">
        <div className="flex justify-between items-center p-4 text-white bg-gray-800 shadow-lg">
          <button onClick={() => setShowPreview(false)} className="flex items-center gap-2 text-gray-300 hover:text-white">
            <ArrowLeft className="w-5 h-5" /> Voltar
          </button>
          <div className="flex gap-4">
             <button onClick={handlePrint} className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg font-bold flex items-center gap-2">
              <Printer className="w-5 h-5" /> Imprimir
            </button>
            <button onClick={onClose} className="bg-gray-700 p-2 rounded-lg"><X className="w-6 h-6" /></button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-8 flex justify-center bg-gray-600">
          <div className="bg-white w-[210mm] min-h-[297mm] shadow-2xl p-16 text-black">
             <div className="border-b-4 border-blue-600 pb-4 mb-8 flex justify-between">
                <div><h1 className="text-3xl font-black uppercase">Orçamento</h1></div>
                <div className="text-right font-mono font-bold text-xl">{meta.id}</div>
             </div>
             <div className="bg-gray-50 p-6 rounded-lg mb-8">
                <p className="text-sm"><strong>CLIENTE:</strong> {meta.clientName || 'Consumidor Final'}</p>
                <p className="text-sm"><strong>CONTATO:</strong> {meta.clientPhone || '-'}</p>
             </div>
             <table className="w-full text-left">
                <thead><tr className="border-b-2 border-black"><th>QTD</th><th>DESCRIÇÃO</th><th className="text-right">TOTAL</th></tr></thead>
                <tbody>
                   {items.map(item => (
                     <tr key={item.id} className="border-b">
                        <td className="py-4 font-bold">{item.state.quantity}</td>
                        <td className="py-4">Caixa {item.state.width}x{item.state.height}x{item.state.depth}cm</td>
                        <td className="py-4 text-right font-bold">{formatCurrency(item.result.totalPrice * item.state.quantity)}</td>
                     </tr>
                   ))}
                </tbody>
             </table>
             <div className="flex justify-end mt-8"><div className="text-2xl font-black text-blue-600">TOTAL: {formatCurrency(totalQuoteValue)}</div></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="bg-blue-600 p-6 flex justify-between items-center text-white">
          <div className="flex items-center gap-3">
            <FileText className="w-6 h-6" />
            <h2 className="text-xl font-black uppercase">Meu Orçamento</h2>
          </div>
          <button onClick={onClose} className="hover:bg-blue-700 p-2 rounded-full transition-colors"><X className="w-6 h-6" /></button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 p-5 rounded-2xl border border-gray-200">
            <div className="relative">
              <User className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
              <input type="text" value={meta.clientName} onChange={(e) => !readOnly && setClientName(e.target.value)} disabled={readOnly} placeholder="Nome do Cliente" className="pl-10 w-full p-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div className="relative">
              <Phone className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
              <input type="text" value={meta.clientPhone} onChange={(e) => !readOnly && setClientPhone(e.target.value)} disabled={readOnly} placeholder="Telefone" className="pl-10 w-full p-3 border border-gray-300 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mb-8">
            <button onClick={() => setShowPreview(true)} disabled={items.length === 0} className="flex-1 bg-gray-900 text-white px-6 py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-black disabled:opacity-50">
              <Eye className="w-5 h-5" /> Visualizar e Imprimir
            </button>
            {!readOnly && (
              <button onClick={onSaveQuote} disabled={items.length === 0} className="flex-1 bg-green-600 text-white px-6 py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-green-700 disabled:opacity-50">
                <Save className="w-5 h-5" /> Salvar no Histórico
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="text-center py-20 text-gray-400 border-2 border-dashed border-gray-200 rounded-3xl">Vazio</div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-4 p-4 border rounded-2xl bg-white hover:border-blue-400 transition-colors">
                  <div className="font-black text-2xl text-orange-500 w-12 text-center">{item.state.quantity}x</div>
                  <div className="flex-1">
                    <div className="font-bold text-gray-800">Caixa Acrílica {item.state.width}x{item.state.height}x{item.state.depth}cm</div>
                    <div className="text-[10px] text-gray-500 font-bold uppercase">{item.state.thickness}mm • {getLidLabel(item.state.lidType)}</div>
                  </div>
                  <div className="text-right font-mono font-bold text-blue-600">{formatCurrency(item.result.totalPrice * item.state.quantity)}</div>
                  {!readOnly && (
                    <button onClick={() => onRemoveItem(item.id)} className="text-gray-300 hover:text-red-500 p-2"><Trash2 className="w-5 h-5" /></button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};