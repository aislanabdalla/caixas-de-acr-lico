import React, { useState, useEffect, useRef } from 'react';
import { Controls } from './components/Controls';
import { Scene3D, Scene3DRef } from './components/Scene3D';
import { QuoteModal } from './components/QuoteModal';
import { HistoryModal } from './components/HistoryModal';
import { BoxState, CalculationResult, QuoteItem, SavedQuote } from './types';
import { INITIAL_STATE } from './constants';
import { calculatePrice, generateQuoteId } from './utils/calculations';

const App: React.FC = () => {
  const [state, setState] = useState<BoxState>(INITIAL_STATE);
  const [result, setResult] = useState<CalculationResult>(() => calculatePrice(INITIAL_STATE));
  const [quoteItems, setQuoteItems] = useState<QuoteItem[]>([]);
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);
  
  const [quoteId, setQuoteId] = useState<string>(() => generateQuoteId());
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  
  const [savedQuotes, setSavedQuotes] = useState<SavedQuote[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [viewingHistoryItem, setViewingHistoryItem] = useState<boolean>(false);

  const sceneRef = useRef<Scene3DRef>(null);

  useEffect(() => {
    const saved = localStorage.getItem('acrylicCalc_history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed)) {
          setSavedQuotes(parsed);
        }
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  useEffect(() => {
    const calculated = calculatePrice(state);
    setResult(calculated);
  }, [state]);

  const handleStateChange = (updates: Partial<BoxState>) => {
    setState((prev) => ({ ...prev, ...updates }));
  };

  const handleAddToQuote = () => {
    const snapshot = sceneRef.current?.captureSnapshot();
    const newItem: QuoteItem = {
      id: crypto.randomUUID(),
      state: { ...state },
      result: { ...result },
      timestamp: Date.now(),
      thumbnail: snapshot
    };
    setQuoteItems(prev => [...prev, newItem]);
    setIsQuoteOpen(true);
    setViewingHistoryItem(false);
  };

  const handleRemoveFromQuote = (id: string) => {
    setQuoteItems(prev => prev.filter(item => item.id !== id));
  };

  const handleSaveQuote = () => {
    if (quoteItems.length === 0) return;
    const totalValue = quoteItems.reduce((sum, item) => sum + (item.result.totalPrice * item.state.quantity), 0);
    const existingIndex = savedQuotes.findIndex(q => q.id === quoteId);
    
    const newSavedQuote: SavedQuote = {
      id: quoteId,
      clientName: clientName,
      clientPhone: clientPhone,
      timestamp: Date.now(),
      items: quoteItems,
      totalValue
    };

    let newHistory: SavedQuote[];
    if (existingIndex >= 0) {
      newHistory = [...savedQuotes];
      newHistory[existingIndex] = newSavedQuote;
    } else {
      newHistory = [newSavedQuote, ...savedQuotes];
    }

    setSavedQuotes(newHistory);
    localStorage.setItem('acrylicCalc_history', JSON.stringify(newHistory));
    alert('Orçamento salvo com sucesso!');
  };

  const handleDeleteSavedQuote = (id: string) => {
    const newHistory = savedQuotes.filter(q => q.id !== id);
    setSavedQuotes(newHistory);
    localStorage.setItem('acrylicCalc_history', JSON.stringify(newHistory));
  };

  const handleLoadQuote = (quote: SavedQuote) => {
    setQuoteItems(quote.items);
    setClientName(quote.clientName);
    setClientPhone(quote.clientPhone || '');
    setQuoteId(quote.id);
    setIsHistoryOpen(false);
    setIsQuoteOpen(true);
    setViewingHistoryItem(true);
  };

  const handleNewQuote = () => {
    const hasData = quoteItems.length > 0 || clientName.trim() !== '' || clientPhone.trim() !== '';
    if (hasData) {
      if (!confirm("Iniciar um NOVO ORÇAMENTO?\n\nIsso limpará os dados do cliente e itens atuais.\n\nDeseja continuar?")) {
        return;
      }
    }
    
    setQuoteItems([]);
    setClientName('');
    setClientPhone('');
    setQuoteId(generateQuoteId());
    setViewingHistoryItem(false);

    setState({
      ...INITIAL_STATE,
      width: 5,
      height: 5,
      depth: 5,
      quantity: 1
    });
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex items-start lg:items-center justify-center bg-gray-100">
      <div className="w-full max-w-7xl flex flex-col lg:grid lg:grid-cols-12 gap-6 min-h-screen lg:h-[90vh]">
        <div className="lg:col-span-4 h-full order-2 lg:order-1">
          <Controls 
            state={state} 
            onChange={handleStateChange} 
            result={result} 
            onAddToQuote={handleAddToQuote}
            onOpenQuote={() => {
              setIsQuoteOpen(true);
              setViewingHistoryItem(false);
            }}
            onOpenHistory={() => setIsHistoryOpen(true)}
            onNewQuote={handleNewQuote}
            quoteCount={quoteItems.length}
            quoteId={quoteId}
            clientName={clientName}
            setClientName={setClientName}
            clientPhone={clientPhone}
            setClientPhone={setClientPhone}
          />
        </div>

        <div className="lg:col-span-8 h-[400px] lg:h-full shadow-2xl rounded-2xl order-1 lg:order-2">
          <Scene3D ref={sceneRef} state={state} />
        </div>
      </div>

      <QuoteModal 
        isOpen={isQuoteOpen}
        onClose={() => setIsQuoteOpen(false)}
        items={quoteItems}
        onRemoveItem={handleRemoveFromQuote}
        onSaveQuote={handleSaveQuote}
        meta={{ id: quoteId, clientName, clientPhone }}
        setClientName={setClientName}
        setClientPhone={setClientPhone}
        readOnly={viewingHistoryItem}
      />

      <HistoryModal 
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        savedQuotes={savedQuotes || []}
        onLoadQuote={handleLoadQuote}
        onDeleteQuote={handleDeleteSavedQuote}
      />
    </div>
  );
};

export default App;