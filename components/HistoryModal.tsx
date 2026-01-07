import React, { useState, useMemo } from 'react';
import { SavedQuote } from '../types';
import { formatCurrency } from '../utils/calculations';
import { X, Search, Trash2, FolderOpen, Calendar, User } from 'lucide-react';

interface HistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedQuotes: SavedQuote[];
  onLoadQuote: (quote: SavedQuote) => void;
  onDeleteQuote: (id: string) => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({ 
  isOpen, 
  onClose, 
  savedQuotes = [], 
  onLoadQuote, 
  onDeleteQuote 
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredQuotes = useMemo(() => {
    if (!savedQuotes || !Array.isArray(savedQuotes)) return [];
    if (!searchTerm) return savedQuotes;
    const lower = searchTerm.toLowerCase();
    return savedQuotes.filter(q => 
      (q.clientName && q.clientName.toLowerCase().includes(lower)) ||
      (q.id && q.id.toLowerCase().includes(lower))
    );
  }, [savedQuotes, searchTerm]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[80vh] flex flex-col overflow-hidden">
        
        <div className="bg-gray-800 p-6 flex justify-between items-center text-white shrink-0">
          <div className="flex items-center gap-3">
            <FolderOpen className="w-6 h-6" />
            <div>
              <h2 className="text-xl font-bold">Histórico de Orçamentos</h2>
              <p className="text-gray-400 text-xs">Gerencie seus orçamentos salvos</p>
            </div>
          </div>
          <button onClick={onClose} className="hover:bg-gray-700 p-2 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-4 border-b border-gray-100 bg-gray-50">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input 
              type="text" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por Nome do Cliente ou Código (#ORC...)"
              className="pl-10 w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {!savedQuotes || savedQuotes.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <FolderOpen className="w-12 h-12 mx-auto mb-2 opacity-20" />
              <p>Nenhum orçamento salvo ainda.</p>
            </div>
          ) : filteredQuotes.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <p>Nenhum resultado encontrado para "{searchTerm}"</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredQuotes.map((quote) => (
                <div 
                  key={quote.id} 
                  className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-0.5 rounded">
                        {quote.id}
                      </span>
                      <span className="text-gray-400 text-xs flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(quote.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                      <User className="w-4 h-4 text-gray-400" />
                      {quote.clientName || 'Cliente não identificado'}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {quote.items.length} itens • Total: <span className="text-blue-600 font-bold">{formatCurrency(quote.totalValue)}</span>
                    </p>
                  </div>

                  <div className="flex gap-2 w-full sm:w-auto">
                    <button 
                      onClick={() => onLoadQuote(quote)}
                      className="flex-1 sm:flex-none bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium text-sm transition-colors"
                    >
                      Abrir
                    </button>
                    <button 
                      onClick={() => {
                        if(confirm('Tem certeza que deseja excluir este orçamento?')) {
                          onDeleteQuote(quote.id);
                        }
                      }}
                      className="bg-gray-100 hover:bg-red-50 hover:text-red-600 text-gray-500 px-3 py-2 rounded-lg transition-colors border border-gray-200"
                      title="Excluir"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};