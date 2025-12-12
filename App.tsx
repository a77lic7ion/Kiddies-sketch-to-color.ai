import React, { useState, useCallback, useEffect } from 'react';
import { AppState, DEFAULT_PALETTE, SavedDrawing } from './types';
import { CanvasInput } from './components/CanvasInput';
import { InteractiveSVG } from './components/InteractiveSVG';
import { ColorPalette } from './components/ColorPalette';
import { Header } from './components/Header';
import { generateColoringPage } from './services/geminiService';
import { prepareSvg } from './utils/svgUtils';
import { Button } from './components/Button';
import { GalleryModal } from './components/GalleryModal';
import { Palette, RotateCcw, Download, Undo, Redo, Save, FolderOpen } from 'lucide-react';

const STORAGE_KEY = 'sketch-to-color-saves';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('sketching');
  const [svgContent, setSvgContent] = useState<string | null>(null);
  const [currentPrompt, setCurrentPrompt] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>(DEFAULT_PALETTE[0]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [savedDrawings, setSavedDrawings] = useState<SavedDrawing[]>([]);

  // State for Coloring Logic
  const [fillState, setFillState] = useState<Record<string, string>>({});
  const [history, setHistory] = useState<Array<Record<string, string>>>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Load saved drawings on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setSavedDrawings(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved drawings", e);
      }
    }
  }, []);

  const saveToStorage = (drawings: SavedDrawing[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(drawings));
    setSavedDrawings(drawings);
  };

  const handleSketchSubmit = useCallback(async (base64Image: string, prompt: string) => {
    setAppState('processing');
    setErrorMsg(null);
    setCurrentPrompt(prompt);
    
    try {
      const generatedSvg = await generateColoringPage(base64Image, prompt);
      const processedSvg = prepareSvg(generatedSvg);
      
      setSvgContent(processedSvg);
      // Reset coloring state
      setFillState({});
      setHistory([{}]);
      setHistoryIndex(0);
      
      setAppState('coloring');
    } catch (err) {
      console.error(err);
      setErrorMsg("Oops! The magic machine got confused. Try drawing again!");
      setAppState('sketching');
    }
  }, []);

  const handleShapeClick = useCallback((id: string) => {
    const newFills = { ...fillState, [id]: selectedColor };
    
    // If we are in the middle of history (after undo), discard future
    const newHistory = history.slice(0, historyIndex + 1);
    
    newHistory.push(newFills);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setFillState(newFills);
  }, [fillState, selectedColor, history, historyIndex]);

  const handleUndo = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      setHistoryIndex(prevIndex);
      setFillState(history[prevIndex]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setHistoryIndex(nextIndex);
      setFillState(history[nextIndex]);
    }
  };

  const handleSaveProgress = () => {
    if (!svgContent) return;
    
    const newDrawing: SavedDrawing = {
      id: Date.now().toString(),
      date: Date.now(),
      prompt: currentPrompt,
      svgContent: svgContent,
      fillState: fillState
    };

    const newSaved = [newDrawing, ...savedDrawings];
    saveToStorage(newSaved);
    alert("Masterpiece saved to your gallery!");
  };

  const handleLoadDrawing = (drawing: SavedDrawing) => {
    setSvgContent(drawing.svgContent);
    setCurrentPrompt(drawing.prompt);
    setFillState(drawing.fillState);
    // Reset history for loaded drawing to just the current state
    setHistory([drawing.fillState]);
    setHistoryIndex(0);
    
    setAppState('coloring');
    setIsGalleryOpen(false);
  };

  const handleDeleteDrawing = (id: string) => {
    const newSaved = savedDrawings.filter(d => d.id !== id);
    saveToStorage(newSaved);
  };

  const handleReset = () => {
    if (window.confirm("Start a new drawing? Your current progress will be lost if not saved.")) {
      setAppState('sketching');
      setSvgContent(null);
      setErrorMsg(null);
      setCurrentPrompt("");
      setFillState({});
      setHistory([]);
      setHistoryIndex(-1);
    }
  };

  const handleDownload = () => {
    if (!svgContent) return;
    
    // We need to inject the styles into the SVG for download
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgContent, "image/svg+xml");
    const svg = doc.querySelector("svg");
    
    if (svg) {
      Object.entries(fillState).forEach(([id, color]) => {
        const el = doc.getElementById(id);
        if (el) el.setAttribute("fill", color);
      });
      
      const serializer = new XMLSerializer();
      const finalSvg = serializer.serializeToString(doc);
      
      const element = document.createElement("a");
      const file = new Blob([finalSvg], {type: 'image/svg+xml'});
      element.href = URL.createObjectURL(file);
      element.download = `sketch-to-color-${Date.now()}.svg`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 max-w-4xl mx-auto font-sans text-slate-800">
      <Header />

      <div className="w-full flex justify-end px-4 max-w-[550px]">
        <button 
          onClick={() => setIsGalleryOpen(true)}
          className="flex items-center gap-2 text-kid-purple font-bold hover:bg-purple-50 px-3 py-1 rounded-lg transition-colors"
        >
          <FolderOpen size={20} /> Open Gallery
        </button>
      </div>

      <main className="w-full flex-1 flex flex-col items-center justify-center gap-6 mt-2">
        
        {/* Error Message */}
        {errorMsg && (
          <div className="bg-red-100 border-2 border-red-400 text-red-700 px-4 py-3 rounded-xl chunky-shadow w-full text-center font-bold">
            {errorMsg}
          </div>
        )}

        {/* State: Sketching */}
        {appState === 'sketching' && (
          <div className="w-full flex flex-col items-center gap-6 animate-fade-in">
            <div className="bg-white p-2 rounded-3xl border-4 border-kid-blue chunky-shadow w-full max-w-[550px] aspect-square">
              <CanvasInput onSubmit={handleSketchSubmit} />
            </div>
            <div className="text-center text-slate-500 font-bold text-lg px-4">
              Parents: Draw a simple shape above!
            </div>
          </div>
        )}

        {/* State: Processing */}
        {appState === 'processing' && (
          <div className="flex flex-col items-center justify-center h-96 animate-pulse gap-6">
             <div className="w-32 h-32 rounded-full border-8 border-kid-purple border-t-transparent animate-spin"></div>
             <h2 className="text-2xl font-black text-kid-purple">Magic in progress...</h2>
             <p className="text-slate-500 font-medium">Turning your sketch into a coloring page!</p>
          </div>
        )}

        {/* State: Coloring */}
        {appState === 'coloring' && svgContent && (
          <div className="w-full flex flex-col items-center gap-4 animate-fade-in">
             
             {/* Toolbar */}
             <div className="flex gap-2 w-full max-w-[550px] justify-end mb-1">
                <button 
                  onClick={handleUndo} 
                  disabled={historyIndex <= 0}
                  className="p-3 bg-white border-2 border-slate-200 rounded-xl disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
                  title="Undo"
                >
                  <Undo size={24} />
                </button>
                <button 
                  onClick={handleRedo} 
                  disabled={historyIndex >= history.length - 1}
                  className="p-3 bg-white border-2 border-slate-200 rounded-xl disabled:opacity-30 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
                  title="Redo"
                >
                  <Redo size={24} />
                </button>
             </div>

             <div className="bg-white p-4 rounded-3xl border-4 border-kid-pink chunky-shadow w-full max-w-[550px]">
                <InteractiveSVG 
                  svgContent={svgContent} 
                  fillState={fillState}
                  onShapeClick={handleShapeClick}
                />
             </div>
             
             <ColorPalette 
                selectedColor={selectedColor} 
                onSelectColor={setSelectedColor} 
             />

             <div className="flex flex-wrap gap-3 mt-4 w-full max-w-[550px]">
                <Button 
                  onClick={handleSaveProgress} 
                  variant="secondary"
                  className="flex-1 min-w-[120px] flex items-center justify-center gap-2"
                >
                  <Save size={20} /> Save
                </Button>
                 <Button 
                  onClick={handleDownload} 
                  variant="primary"
                  className="flex-1 min-w-[120px] flex items-center justify-center gap-2"
                >
                  <Download size={20} /> Download
                </Button>
                <Button 
                  onClick={handleReset} 
                  variant="danger"
                  className="flex-0 flex items-center justify-center gap-2"
                  title="Start Over"
                >
                  <RotateCcw size={20} />
                </Button>
             </div>
          </div>
        )}
      </main>

      <GalleryModal 
        isOpen={isGalleryOpen} 
        onClose={() => setIsGalleryOpen(false)} 
        savedDrawings={savedDrawings}
        onLoad={handleLoadDrawing}
        onDelete={handleDeleteDrawing}
      />
    </div>
  );
};

export default App;