import React, { useState, useEffect } from 'react';
import { Code, Play, CheckCircle, Zap, Eye, Edit3, RotateCcw, Monitor, Smartphone, Bug } from 'lucide-react';

export default function App() {
  // --- STATE ---
  const [htmlCode, setHtmlCode] = useState('<div id="root"></div>');
  const [cssCode, setCssCode] = useState('/* CSS akan otomatis di-handle Tailwind */\nbody { background-color: #ffffff; }');
  
  // Default code (Contoh kode user)
  const defaultReactJS = `import React, { useState } from 'react';
import { Rocket, Trophy, Activity } from 'lucide-react';

const App = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center font-sans">
      <div className="flex gap-4 mb-8">
        <div className="p-4 bg-indigo-500/20 rounded-full animate-bounce">
            <Trophy size={48} className="text-indigo-400" />
        </div>
      </div>
      <h1 className="text-4xl font-extrabold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-6">
        Berhasil!
      </h1>
      <p className="text-xl text-slate-400 max-w-lg leading-relaxed mb-6">
        Aplikasi berjalan lancar tanpa error require atau duplikat React.
      </p>
      
      <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 text-sm text-slate-500 font-mono">
        Paste kodinganmu sekarang 👇
      </div>
    </div>
  );
};

export default App;`;

  const [jsCode, setJsCode] = useState(defaultReactJS);
  
  // UI State
  const [activeTab, setActiveTab] = useState('js'); 
  const [srcDoc, setSrcDoc] = useState('');
  const [key, setKey] = useState(0); 
  const [status, setStatus] = useState('Ready');
  const [isMobileView, setIsMobileView] = useState(false);
  const [mobileViewMode, setMobileViewMode] = useState('editor'); 

  // --- LOGIC UTAMA: GENERATE PREVIEW ---
  const runCode = () => {
    setStatus('Building...');
    
    // 1. Bersihkan kode JS (Hapus export default)
    let processedJs = jsCode.replace(/export default \w+;?/g, '');
    
    // 2. CEK APAKAH USER SUDAH IMPORT REACT?
    const hasReactImport = /import\s+React/.test(processedJs);
    const autoImportReact = hasReactImport ? '' : "import React from 'react';";

    // 3. SUSUN KODE FINAL
    let finalJsToRun = `
      ${autoImportReact}
      import { createRoot as __createRoot } from 'react-dom/client';
      
      // --- USER CODE START ---
      ${processedJs}
      // --- USER CODE END ---

      // --- AUTO MOUNT LOGIC ---
      const rootElement = document.getElementById('root');
      if (rootElement) {
        if (typeof App !== 'undefined') {
            const root = __createRoot(rootElement);
            
            // Error Boundary Sederhana
            class ErrorBoundary extends React.Component {
              constructor(props) { super(props); this.state = { hasError: false, error: null }; }
              static getDerivedStateFromError(error) { return { hasError: true, error }; }
              render() {
                if (this.state.hasError) {
                  return (
                    <div style={{padding: 20, color: '#f87171', background: '#450a0a', fontFamily:'monospace'}}>
                      <h3>React Render Error:</h3>
                      <pre>{this.state.error.message}</pre>
                    </div>
                  );
                }
                return this.props.children;
              }
            }
            
            root.render(<ErrorBoundary><App /></ErrorBoundary>);
        } else {
             console.log('Menunggu komponen App...');
        }
      }
    `;

    // 4. TEMPLATE HTML
    const template = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        
        <!-- A. ERROR HANDLER -->
        <script>
            window.onerror = function(msg, url, line, col, error) {
               if (msg.includes('ResizeObserver')) return false;
               const errorDiv = document.createElement('div');
               errorDiv.style.cssText = 'position:fixed; top:0; left:0; width:100%; background:#450a0a; color:#fca5a5; padding:20px; font-family:monospace; z-index:9999; border-bottom:2px solid #ef4444; box-sizing:border-box;';
               errorDiv.innerHTML = '<strong>Runtime Error:</strong><br>' + msg;
               document.body.appendChild(errorDiv);
               return false;
            };
        </script>

        <!-- B. TAILWIND -->
        <script src="https://cdn.tailwindcss.com"></script>
        <script>
          tailwind.config = { theme: { extend: {} } }
        </script>

        <!-- C. IMPORT MAPS -->
        <script type="importmap">
          {
            "imports": {
              "react": "https://esm.sh/react@18.2.0?dev",
              "react-dom/client": "https://esm.sh/react-dom@18.2.0/client?dev",
              "lucide-react": "https://esm.sh/lucide-react@0.263.1?dev"
            }
          }
        </script>

        <!-- D. BABEL -->
        <script src="https://unpkg.com/@babel/standalone/babel.min.js" crossorigin="anonymous"></script>

        <!-- E. CSS -->
        <style>
          ___CSS_CODE___
          ::-webkit-scrollbar { width: 6px; height: 6px; }
          ::-webkit-scrollbar-track { background: transparent; }
          ::-webkit-scrollbar-thumb { background: #94a3b8; border-radius: 3px; }
        </style>
      </head>
      <body>
        ___HTML_CODE___

        <!-- F. EXECUTE (Removed 'env' preset to fix require error) -->
        <script type="text/babel" data-type="module" data-presets="react">
          ___JS_CODE___
        </script>
      </body>
      </html>
    `;

    let finalDoc = template
      .replace('___CSS_CODE___', cssCode)
      .replace('___HTML_CODE___', htmlCode)
      .replace('___JS_CODE___', finalJsToRun);

    setSrcDoc(finalDoc);
    setKey(prev => prev + 1);
    
    if (window.innerWidth < 768) {
        setMobileViewMode('preview');
    }
    
    setTimeout(() => setStatus('Ready'), 800);
  };

  useEffect(() => {
    runCode();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-col h-screen bg-[#0f172a] text-slate-300 font-sans overflow-hidden">
      
      {/* --- HEADER --- */}
      <header className="h-14 bg-[#1e293b] border-b border-slate-700 flex items-center justify-between px-4 shrink-0 z-20 shadow-md">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-1.5 rounded-lg text-white">
            <Code size={18} />
          </div>
          <h1 className="font-bold text-base text-slate-100 hidden sm:block">Pro<span className="text-blue-400">Playground</span></h1>
        </div>

        <div className="flex items-center gap-3">
           <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
             status === 'Ready' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
           }`}>
             {status === 'Ready' ? <CheckCircle size={12} /> : <Zap size={12} className="animate-pulse" />}
             {status}
           </div>

          <button 
            onClick={runCode}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-md text-sm font-bold transition-all active:scale-95 shadow-lg shadow-blue-500/20"
          >
            <Play size={16} fill="currentColor" />
            <span className="hidden sm:inline">Run Code</span>
            <span className="sm:hidden">Run</span>
          </button>
        </div>
      </header>

      {/* --- MOBILE TABS --- */}
      <div className="md:hidden flex border-b border-slate-700 bg-[#1e293b]">
        <button 
            onClick={() => setMobileViewMode('editor')}
            className={`flex-1 py-3 text-sm font-semibold flex justify-center items-center gap-2 ${mobileViewMode === 'editor' ? 'text-blue-400 border-b-2 border-blue-400 bg-slate-800' : 'text-slate-400'}`}
        >
            <Edit3 size={16} /> Code Editor
        </button>
        <button 
            onClick={() => setMobileViewMode('preview')}
            className={`flex-1 py-3 text-sm font-semibold flex justify-center items-center gap-2 ${mobileViewMode === 'preview' ? 'text-green-400 border-b-2 border-green-400 bg-slate-800' : 'text-slate-400'}`}
        >
            <Eye size={16} /> Live Preview
        </button>
      </div>

      {/* --- MAIN LAYOUT --- */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* LEFT: EDITOR */}
        <div className={`flex-col border-r border-slate-700 bg-[#0f172a] w-full md:w-[45%] ${mobileViewMode === 'preview' ? 'hidden md:flex' : 'flex'}`}>
          <div className="flex bg-[#0f172a] border-b border-slate-700 px-2 pt-2 gap-1 justify-between items-center">
            <div className="flex gap-1">
                <TabButton active={activeTab === 'js'} onClick={() => setActiveTab('js')} label="App.jsx" color="text-yellow-400" />
                <TabButton active={activeTab === 'css'} onClick={() => setActiveTab('css')} label="CSS" color="text-blue-400" />
                <TabButton active={activeTab === 'html'} onClick={() => setActiveTab('html')} label="HTML" color="text-orange-400" />
            </div>
            <button 
                onClick={() => {
                    if(confirm("Reset kode?")) {
                        setJsCode(defaultReactJS);
                        setCssCode('/* CSS akan otomatis di-handle Tailwind */\nbody { background-color: #ffffff; }');
                        setHtmlCode('<div id="root"></div>');
                    }
                }}
                className="mr-2 text-slate-500 hover:text-red-400 transition-colors" 
            >
                <RotateCcw size={14} />
            </button>
          </div>

          <div className="flex-1 relative">
            <textarea
              className="w-full h-full bg-[#0f172a] text-slate-200 p-4 font-mono text-[13px] leading-6 resize-none focus:outline-none"
              spellCheck="false"
              value={activeTab === 'html' ? htmlCode : activeTab === 'css' ? cssCode : jsCode}
              onChange={(e) => {
                if (activeTab === 'html') setHtmlCode(e.target.value);
                else if (activeTab === 'css') setCssCode(e.target.value);
                else setJsCode(e.target.value);
              }}
              placeholder="// Paste your code here..."
            />
          </div>
        </div>

        {/* RIGHT: PREVIEW */}
        <div className={`flex-col bg-[#020617] w-full md:w-[55%] ${mobileViewMode === 'editor' ? 'hidden md:flex' : 'flex'}`}>
          
          <div className="h-10 bg-[#1e293b] border-b border-slate-700 flex items-center justify-between px-4 shrink-0">
            <div className="text-xs font-semibold text-slate-400 flex items-center gap-2">
               <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> Output
            </div>
            <div className="hidden md:flex bg-[#334155] rounded p-0.5">
                <button onClick={() => setIsMobileView(false)} className={`p-1 rounded ${!isMobileView ? 'bg-slate-700 text-white' : 'text-slate-400'}`}><Monitor size={14}/></button>
                <button onClick={() => setIsMobileView(true)} className={`p-1 rounded ${isMobileView ? 'bg-slate-700 text-white' : 'text-slate-400'}`}><Smartphone size={14}/></button>
            </div>
          </div>

          <div className="flex-1 bg-[#0f172a] relative w-full h-full flex items-center justify-center p-2 md:p-6 overflow-hidden">
             <div className={`bg-white transition-all duration-300 shadow-2xl relative overflow-hidden ${isMobileView ? 'w-[360px] h-[640px] rounded-[2rem] border-8 border-slate-800' : 'w-full h-full rounded-lg'}`}>
                {isMobileView && <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-5 bg-slate-800 rounded-b-xl z-20 pointer-events-none"></div>}
                <iframe
                  key={key}
                  srcDoc={srcDoc}
                  title="output"
                  className="w-full h-full block border-none bg-white"
                  sandbox="allow-scripts allow-modals allow-same-origin"
                />
             </div>
          </div>
        </div>

      </div>
    </div>
  );
}

function TabButton({ active, onClick, label, color }) {
  return (
    <button
      onClick={onClick}
      className={`
        px-4 py-2 text-xs font-bold rounded-t-md transition-all border-t border-x mb-[-1px]
        ${active 
          ? `bg-[#1e293b] border-slate-700 border-b-[#1e293b] text-white` 
          : 'bg-transparent border-transparent border-b-slate-700 text-slate-500 hover:text-slate-300'}
      `}
    >
      <span className={active ? color : ''}>{label}</span>
    </button>
  );
}
