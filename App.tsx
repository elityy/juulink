import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trash2, 
  ArrowUpRight,
} from 'lucide-react';
import { TattooWork, ViewState, ImgBBResponse } from './types';

// --- Assets & Data Logic ---

// Mocking the import.meta.glob behavior for the demo since strict file access isn't available.
// In a real Vite environment, this code would look like:
// const localWorks = import.meta.glob('./assets/works/*.{jpg,png}', { eager: true, as: 'url' });
// const localSketches = import.meta.glob('./assets/sketches/*.{jpg,png}', { eager: true, as: 'url' });

const INITIAL_WORKS: TattooWork[] = [
  { id: '1', url: 'https://picsum.photos/600/800?random=1', title: 'serpent', category: 'work', dateAdded: 1 },
  { id: '2', url: 'https://picsum.photos/600/600?random=2', title: 'botanical', category: 'work', dateAdded: 2 },
  { id: '3', url: 'https://picsum.photos/600/900?random=3', title: 'spine', category: 'work', dateAdded: 3 },
  { id: '4', url: 'https://picsum.photos/800/600?random=4', title: 'concept i', category: 'sketch', dateAdded: 4 },
  { id: '5', url: 'https://picsum.photos/600/700?random=5', title: 'flow', category: 'sketch', dateAdded: 5 },
  { id: '6', url: 'https://picsum.photos/700/800?random=6', title: 'ribcage', category: 'work', dateAdded: 6 },
  { id: '7', url: 'https://picsum.photos/600/800?random=7', title: 'abstract', category: 'work', dateAdded: 7 },
  { id: '8', url: 'https://picsum.photos/600/600?random=8', title: 'geometry', category: 'sketch', dateAdded: 8 },
];

const ADMIN_PASSWORD = "ink";

// --- Components ---

// Vertically stretched 4-point star
const Star = ({ className = "" }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    className={`w-3 h-6 ${className}`} 
    fill="currentColor"
  >
    <path d="M12 0 L14 11 L24 12 L14 13 L12 24 L10 13 L0 12 L10 11 Z" />
  </svg>
);

const Marquee = () => {
  const text = "open for booking - berlin - october 2025 - guest spot paris - november 2025 - ";
  return (
    <div className="sticky top-0 left-0 w-full z-50 bg-bg mix-blend-hard-light border-b border-black/5 py-1.5 overflow-hidden whitespace-nowrap">
      <div className="flex animate-scroll w-max">
        <span className="text-[10px] font-sans tracking-[0.2em] mx-4 flex items-center gap-4">
          {Array(5).fill(text).map((t, i) => (
            <React.Fragment key={i}>
              {t} <Star className="w-2 h-4" />
            </React.Fragment>
          ))}
        </span>
      </div>
    </div>
  );
};

const Logo = () => (
  <h1 className="text-6xl md:text-9xl font-display font-bold italic tracking-tighter text-black leading-none">
    juulink
  </h1>
);

const TextLink = ({ href, children, onClick }: { href?: string, children?: React.ReactNode, onClick?: () => void }) => {
  const className = "cursor-pointer text-sm font-sans hover:italic border-b border-transparent hover:border-black transition-all duration-300 pb-0.5 inline-flex items-center gap-2 group";
  if (href) {
    return <a href={href} target="_blank" rel="noreferrer" className={className}>{children}</a>;
  }
  return <span onClick={onClick} className={className}>{children}</span>;
};

// --- Admin Components ---

const AdminLogin = ({ onLogin }: { onLogin: (pass: string) => void }) => {
  const [pass, setPass] = useState('');
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-bg px-4">
      <Star className="mb-6 w-4 h-8" />
      <h2 className="text-2xl font-display italic mb-8">artist access</h2>
      <form onSubmit={(e) => { e.preventDefault(); onLogin(pass); }} className="w-full max-w-xs flex flex-col gap-4">
        <input 
          type="password" 
          value={pass}
          onChange={(e) => setPass(e.target.value)}
          placeholder="key"
          className="bg-transparent border-b border-black p-2 text-center focus:outline-none focus:border-black/50 placeholder-black/30 font-sans"
          autoFocus
        />
        <div className="flex justify-center mt-8">
           <button type="submit" className="text-xs border border-black px-6 py-2 hover:bg-black hover:text-white transition-colors uppercase tracking-widest">enter</button>
        </div>
      </form>
    </div>
  );
};

const AdminDashboard = ({ 
  works, 
  setWorks, 
  onLogout 
}: { 
  works: TattooWork[], 
  setWorks: React.Dispatch<React.SetStateAction<TattooWork[]>>,
  onLogout: () => void
}) => {
  const [uploading, setUploading] = useState(false);
  const [imgBBKey, setImgBBKey] = useState(() => localStorage.getItem('imgbb_key') || '');
  const [newWorkType, setNewWorkType] = useState<'work' | 'sketch'>('work');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const saveKey = () => {
    localStorage.setItem('imgbb_key', imgBBKey);
    alert("saved");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!imgBBKey) {
      alert("need api key");
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${imgBBKey}`, {
        method: 'POST',
        body: formData,
      });
      const data: ImgBBResponse = await res.json();

      if (data.success) {
        const newWork: TattooWork = {
          id: data.data.id,
          url: data.data.display_url, 
          title: 'untitled',
          category: newWorkType,
          dateAdded: Date.now()
        };
        const updated = [newWork, ...works];
        setWorks(updated);
        localStorage.setItem('works', JSON.stringify(updated));
      } else {
        alert("upload failed");
      }
    } catch (err) {
      console.error(err);
      alert("error");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const deleteWork = (id: string) => {
    if (confirm("delete?")) {
      const updated = works.filter(w => w.id !== id);
      setWorks(updated);
      localStorage.setItem('works', JSON.stringify(updated));
    }
  };

  const moveWork = (index: number, direction: 'up' | 'down') => {
    const newWorks = [...works];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex >= 0 && targetIndex < newWorks.length) {
      [newWorks[index], newWorks[targetIndex]] = [newWorks[targetIndex], newWorks[index]];
      setWorks(newWorks);
      localStorage.setItem('works', JSON.stringify(newWorks));
    }
  };

  return (
    <div className="min-h-screen bg-bg text-ink p-4 md:p-12 font-sans">
      <div className="max-w-6xl mx-auto">
        <header className="flex justify-between items-end mb-16 border-b border-black pb-4">
          <h1 className="text-4xl font-display italic">dashboard</h1>
          <button onClick={onLogout} className="text-sm hover:italic">logout</button>
        </header>

        <div className="grid lg:grid-cols-4 gap-12">
          {/* Sidebar */}
          <div className="space-y-12 lg:col-span-1">
            <div className="space-y-4">
               <h3 className="font-display text-lg italic flex items-center gap-2"><Star className="w-2 h-4"/> config</h3>
               <div className="space-y-2">
                 <label className="text-[10px] uppercase tracking-widest block">imgbb api key</label>
                 <div className="flex gap-2">
                   <input 
                     type="password" 
                     value={imgBBKey} 
                     onChange={(e) => setImgBBKey(e.target.value)}
                     className="flex-1 bg-transparent border-b border-black/30 px-0 py-1 text-sm focus:outline-none focus:border-black"
                   />
                   <button onClick={saveKey} className="text-xs underline">save</button>
                 </div>
               </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-display text-lg italic flex items-center gap-2"><Star className="w-2 h-4"/> upload</h3>
              
              <div className="flex gap-4 text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="type" 
                    checked={newWorkType === 'work'} 
                    onChange={() => setNewWorkType('work')}
                    className="accent-black"
                  />
                  work
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="radio" 
                    name="type" 
                    checked={newWorkType === 'sketch'} 
                    onChange={() => setNewWorkType('sketch')}
                    className="accent-black"
                  />
                  sketch
                </label>
              </div>

              <div 
                 onClick={() => fileInputRef.current?.click()}
                 className={`border border-black h-32 flex flex-col items-center justify-center cursor-pointer hover:bg-black hover:text-white transition-colors ${uploading ? 'opacity-50' : ''}`}
               >
                 <span className="text-sm italic">{uploading ? 'uploading...' : 'select image'}</span>
               </div>
               <input 
                 type="file" 
                 ref={fileInputRef} 
                 onChange={handleFileUpload} 
                 accept="image/*" 
                 className="hidden" 
               />
            </div>
          </div>

          {/* List */}
          <div className="lg:col-span-3">
             <h3 className="font-display text-lg italic mb-6 flex items-center gap-2"><Star className="w-2 h-4"/> gallery items</h3>
             <div className="space-y-0 border-t border-black/10">
               {works.map((work, index) => (
                 <div key={work.id} className="py-4 flex items-center gap-4 border-b border-black/10 group hover:bg-black/5 transition-colors px-2">
                    <div className="flex flex-col gap-1 text-black/40">
                      <button onClick={() => moveWork(index, 'up')} disabled={index === 0} className="hover:text-black disabled:opacity-0"><ArrowUpRight className="rotate-[-45deg]" size={14}/></button>
                      <button onClick={() => moveWork(index, 'down')} disabled={index === works.length - 1} className="hover:text-black disabled:opacity-0"><ArrowUpRight className="rotate-[135deg]" size={14}/></button>
                    </div>
                    <img src={work.url} alt="" className="w-12 h-16 object-cover grayscale" />
                    <div className="flex-1 flex flex-col md:flex-row gap-2 md:gap-8 md:items-baseline">
                       <input 
                         defaultValue={work.title} 
                         className="bg-transparent font-sans w-full max-w-xs focus:outline-none focus:italic text-lg"
                         onBlur={(e) => {
                           const updated = [...works];
                           updated[index].title = e.target.value;
                           setWorks(updated);
                           localStorage.setItem('works', JSON.stringify(updated));
                         }}
                       />
                       <span className="text-[10px] uppercase tracking-widest border border-black px-2 py-0.5 rounded-full w-fit">{work.category}</span>
                    </div>
                    <button 
                      onClick={() => deleteWork(work.id)}
                      className="text-black/40 hover:text-red-600 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                 </div>
               ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main Layout Components ---

const Hero = () => {
  return (
    <section className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 relative">
      <div className="mb-6">
        <Logo />
      </div>
      
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.8 }}
        className="flex flex-col items-center gap-4"
      >
        <p className="font-sans text-sm md:text-base text-black/70 tracking-wide max-w-md leading-relaxed">
          fine line & organic abstractions <br/>
          <span className="italic text-xs mt-1 block opacity-60">capturing permanent moments</span>
        </p>
        
        <div className="mt-12 flex flex-col items-center gap-4">
          <Star />
          <div className="h-24 w-px bg-black/20"></div>
        </div>
      </motion.div>
    </section>
  );
};

const Gallery = ({ works }: { works: TattooWork[] }) => {
  const [activeTab, setActiveTab] = useState<'work' | 'sketch'>('work');
  
  const filteredWorks = works.filter(w => w.category === activeTab);

  return (
    <section id="gallery" className="px-2 md:px-8 pb-24 max-w-[1400px] mx-auto min-h-screen">
      <div className="flex justify-center gap-20 mb-20">
        {['work', 'sketch'].map((tab) => (
          <div key={tab} className="relative group cursor-pointer">
             <button 
               onClick={() => setActiveTab(tab as 'work' | 'sketch')}
               className={`text-2xl md:text-4xl font-display transition-all duration-500 ${activeTab === tab ? 'text-black italic' : 'text-black/20 hover:text-black/60'}`}
             >
               {tab}s
             </button>
             {activeTab === tab && (
               <motion.div 
                 layoutId="tab-indicator"
                 className="absolute -bottom-4 left-1/2 -translate-x-1/2"
               >
                 <Star className="w-2 h-4" />
               </motion.div>
             )}
          </div>
        ))}
      </div>

      <motion.div 
        layout
        className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6"
      >
        <AnimatePresence mode="wait">
          {filteredWorks.map((work) => (
            <motion.div 
              key={work.id}
              initial={{ opacity: 0, filter: 'blur(4px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, filter: 'blur(4px)' }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="break-inside-avoid mb-6"
            >
              <div className="relative group">
                {/* Image: Color on mobile by default. Grayscale on desktop, color on hover. */}
                <img 
                  src={work.url} 
                  alt={work.title} 
                  className="w-full h-auto object-cover sharp filter grayscale-0 md:grayscale md:group-hover:grayscale-0 transition-all duration-700 ease-out"
                  loading="lazy"
                />
                <div className="mt-2 flex justify-between items-baseline opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-500 delay-75">
                  <span className="font-display italic text-sm">{work.title}</span>
                  <Star className="w-1.5 h-3 opacity-50" />
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {filteredWorks.length === 0 && (
        <div className="text-center py-32 flex flex-col items-center gap-4 text-black/40 italic font-display">
          <Star className="opacity-20" />
          <p>collection empty</p>
        </div>
      )}
    </section>
  );
};

const LinkTree = () => {
  return (
    <section className="py-32 text-center">
      <div className="flex flex-col items-center gap-4 mb-12">
        <Star />
        <div className="h-12 w-px bg-black/20"></div>
      </div>

      <div className="flex flex-col gap-6 items-center">
        <TextLink href="https://instagram.com">
           instagram <ArrowUpRight size={12} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </TextLink>
        <TextLink href="https://telegram.org">
           telegram <ArrowUpRight size={12} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
        </TextLink>
        <div className="mt-12">
            <TextLink href="mailto:booking@juulink.com">booking@juulink.com</TextLink>
        </div>
      </div>
      
      <footer className="mt-32 text-[10px] text-black/30 font-sans tracking-widest flex flex-col items-center gap-4">
        <Star className="w-2 h-4 opacity-20" />
        <div className="flex gap-2">
          <p>juulink &copy; {new Date().getFullYear()}</p>
          <a href="#admin" className="hover:text-black transition-colors">.</a>
        </div>
      </footer>
    </section>
  );
};

function App() {
  const [view, setView] = useState<ViewState>(ViewState.PUBLIC);
  const [works, setWorks] = useState<TattooWork[]>(INITIAL_WORKS);

  // Logic to load local assets if we were in a real Vite environment with access to file system
  /*
  useEffect(() => {
    // This is a mock of how one would sync local files with the state
    // In reality, you'd map the result of import.meta.glob into TattooWork[]
    // and merge with localStorage.
  }, []);
  */

  useEffect(() => {
    const saved = localStorage.getItem('works');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Merge logic: keep local/initial ones if not present, or just prefer saved?
        // For simplicity in this demo, we use saved if it exists, otherwise INITIAL
        // In a real app, we might merge them to ensure "git pushed" photos show up.
        if (parsed.length > 0) {
          setWorks(parsed);
        }
      } catch (e) {
        console.error("Failed to load works", e);
      }
    }
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#admin') setView(ViewState.ADMIN_LOGIN);
      else if (hash === '#dashboard' && view !== ViewState.ADMIN_DASHBOARD) setView(ViewState.ADMIN_LOGIN);
      else if (!hash) setView(ViewState.PUBLIC);
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [view]);

  if (view === ViewState.ADMIN_LOGIN) {
    return <AdminLogin onLogin={(p) => {
      if (p === ADMIN_PASSWORD) {
        setView(ViewState.ADMIN_DASHBOARD);
        window.location.hash = 'dashboard';
      } else {
        alert("wrong key");
      }
    }} />;
  }

  if (view === ViewState.ADMIN_DASHBOARD) {
    return <AdminDashboard works={works} setWorks={setWorks} onLogout={() => {
      setView(ViewState.PUBLIC);
      window.location.hash = '';
    }} />;
  }

  return (
    <main className="bg-bg text-ink min-h-screen relative selection:bg-black selection:text-white">
      <Marquee />
      <Hero />
      <Gallery works={works} />
      <LinkTree />
    </main>
  );
}

export default App;