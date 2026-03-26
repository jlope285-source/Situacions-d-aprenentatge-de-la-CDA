
import React, { useState, useMemo, useEffect } from 'react';
// @ts-ignore
import html2pdf from 'html2pdf.js';
import { EducationalCycle, SelectionState, LearningSituation, ActivitatDetallada, ClassGroup, StudentEvaluation, ProgramacioDetallada, CDASaber } from './types';
import { CDA_DATA, COMPETENCES } from './constants';
import { generateLearningSituation } from './geminiService';

const ROBOTS_OPTIONS = [
  'Robots compactes amb polsadors',
  'Robots compactes amb sensors i actuadors',
  'Robots amb hub i kit constructiu',
  'Plaques',
  'Conjunt de sensors i actuadors',
  'Màquines maker',
  'Maleta audiovisual',
  'Programari'
];

const MALETA_ELEMENTS = [
  'Croma i il·luminació (softboxes, paraigües, teles)',
  'Cercle de llum LED',
  'Micròfon de taula XLR',
  'Micròfons lavalier (simple i doble sense fil)',
  'Micròfon sense fil de mà',
  'Taula de so USB de 12 canals',
  'Amplificador d\'auriculars',
  'Gravadora d\'àudio digital portàtil',
  'Càmera de vídeo 4K',
  'Càmera d\'acció 4K',
  'Caixa d\'estudi fotogràfic',
  'Trípodes',
  'Estabilitzador de mà (Gimbal)'
];

const SENSORS_PRIMARIA_ELEMENTS = [
  'Placa d\'extensió micro:shield',
  'Sensor d\'humitat del terra',
  'Pantalla OLED',
  'Sensor de col·lisió o fi de cursa',
  'Sensor infraroig (x3)',
  'Sensor PIR',
  'Sensor de distància per ultrasons',
  'Tira de 30 leds (1m)',
  'Motor amb roda (x2)',
  'Servomotor (x2)'
];

const SENSORS_SECUNDARIA_BASIC_ELEMENTS = [
  'Sensor de llum',
  'Sensor d\'humitat del terra',
  'Sensor de temperatura',
  'Pantalla OLED',
  'Sensor de col·lisió o fi de cursa',
  'Sensor infraroig (x3)',
  'Sensor PIR',
  'Sensor de distància per ultrasons',
  'Tira de 30 LEDs (1m)',
  'Motor amb roda (x2)',
  'Servomotor (x2)'
];

const SENSORS_SECUNDARIA_AVANCAT_ELEMENTS = [
  'Sensor de so/micròfon',
  'Giroscopi i acceleròmetre',
  'Sensor CO2',
  'Sensor d\'humitat i temperatura',
  'Sensor pressió baromètrica',
  'LED blanc',
  'LED groc',
  'LED verd',
  'LED vermell',
  'LED RGB',
  'Brunzidor',
  'Relé',
  'Bomba d\'aigua',
  'Receptor IR i comandament',
  'Emissor IR',
  'Polsador'
];

const KIT_ELEMENTS_MAP: Record<string, string[]> = {
  'Robots compactes amb polsadors': ['beebot', 'bluebot', 'mtiny', 'code and go mouse', 'cubetto'],
  'Robots compactes amb sensors i actuadors': ['Codey Rocky', 'Dash', 'Edsson v3'],
  'Robots amb hub i kit constructiu': ['Lego Spike Essential', 'Lego Spike Prime', 'Mbot2'],
  'Plaques': ['Microbit', 'esp32', 'keystudio uno', 'imagina', 'whapstto:bit', 'microshield'],
  'Conjunt de sensors i actuadors': [
    'conjunt de sensors i actuadors primària amb reptes',
    'conjunt de sensors i actuadors secundària bàsic',
    'conjunt de sensors i actuadors secundària avançat'
  ],
  'Màquines maker': ['Impressora 3D', 'Talladora làser', 'Màquina de tall de vinil', 'Brodadora'],
  'Maleta audiovisual': MALETA_ELEMENTS,
  'Programari': ['Scratch (només programari)', 'mBlock (només programari)'],
  
  // Mappings per als kits de sensors (segon nivell)
  'conjunt de sensors i actuadors primària amb reptes': SENSORS_PRIMARIA_ELEMENTS,
  'conjunt de sensors i actuadors secundària bàsic': SENSORS_SECUNDARIA_BASIC_ELEMENTS,
  'conjunt de sensors i actuadors secundària avançat': SENSORS_SECUNDARIA_AVANCAT_ELEMENTS
};

const EVALUATION_LEVELS = [
  'No assolit',
  'Assoliment satisfactori',
  'Assoliment notable',
  'Assoliment excel·lent'
];

const BLOCK_COLORS: Record<string, string> = {
  'Esdeveniments': 'bg-amber-400 border-amber-500 text-amber-900',
  'Control': 'bg-orange-500 border-orange-600 text-white',
  'Moviment': 'bg-blue-500 border-blue-600 text-white',
  'Aspecte': 'bg-purple-500 border-purple-600 text-white',
  'So': 'bg-pink-500 border-pink-600 text-white',
  'Sensors': 'bg-sky-400 border-sky-500 text-sky-900',
  'Operadors': 'bg-green-500 border-green-600 text-white',
  'Variables': 'bg-orange-600 border-orange-700 text-white',
  'Llum': 'bg-red-400 border-red-500 text-red-900',
  'Ulls': 'bg-indigo-400 border-indigo-500 text-white'
};

// --- Robot Illustrations (SVGs) ---

const IconCodeyRocky = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={`${className} drop-shadow-[0_20px_20px_rgba(0,0,0,0.3)] animate-float`} style={{ animationDelay: '0s' }}>
    <rect x="20" y="40" width="60" height="45" rx="10" fill="#f8fafc" />
    <rect x="25" y="45" width="50" height="25" rx="5" fill="#1e293b" />
    <path d="M30 50 Q 50 65 70 50" stroke="#38bdf8" strokeWidth="2" fill="none" opacity="0.5" />
    <circle cx="35" cy="55" r="2" fill="#38bdf8" />
    <circle cx="45" cy="55" r="2" fill="#38bdf8" />
    <circle cx="55" cy="55" r="2" fill="#38bdf8" />
    <circle cx="65" cy="55" r="2" fill="#38bdf8" />
    <rect x="20" y="30" width="15" height="15" rx="4" fill="#f8fafc" />
    <rect x="65" y="30" width="15" height="15" rx="4" fill="#f8fafc" />
    <rect x="30" y="85" width="40" height="10" rx="2" fill="#64748b" />
    <circle cx="35" cy="90" r="4" fill="#334155" />
    <circle cx="65" cy="90" r="4" fill="#334155" />
  </svg>
);

const IconMicrobit = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={`${className} drop-shadow-[0_20px_20px_rgba(0,0,0,0.3)] animate-float`} style={{ animationDelay: '2s' }}>
    <rect x="15" y="20" width="70" height="60" rx="4" fill="#2d2d2d" />
    <rect x="35" y="35" width="30" height="30" fill="#1a1a1a" />
    {Array.from({ length: 25 }).map((_, i) => (
      <rect 
        key={i} 
        x={38 + (i % 5) * 5} 
        y={38 + Math.floor(i / 5) * 5} 
        width="3" 
        height="3" 
        fill={Math.random() > 0.6 ? "#ef4444" : "#333"} 
      />
    ))}
    <circle cx="25" cy="50" r="6" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />
    <circle cx="75" cy="50" r="6" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />
    <text x="25" y="53" textAnchor="middle" fontSize="8" fontWeight="black" fill="#92400e">A</text>
    <text x="75" y="53" textAnchor="middle" fontSize="8" fontWeight="black" fill="#92400e">B</text>
    <rect x="15" y="75" width="70" height="5" fill="#fbbf24" />
  </svg>
);

const IconLegoRobot = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={`${className} drop-shadow-[0_20px_20px_rgba(0,0,0,0.3)] animate-float`} style={{ animationDelay: '1.5s' }}>
    <rect x="30" y="30" width="40" height="50" rx="5" fill="#f8fafc" />
    <rect x="35" y="35" width="30" height="20" rx="2" fill="#fbbf24" />
    <rect x="30" y="60" width="10" height="15" fill="#3b82f6" />
    <rect x="60" y="60" width="10" height="15" fill="#3b82f6" />
    <circle cx="50" cy="45" r="5" fill="#ffffff" stroke="#000" strokeWidth="1" />
    <circle cx="50" cy="45" r="2" fill="#000" />
    <rect x="25" y="75" width="50" height="8" rx="2" fill="#64748b" />
    <rect x="40" y="20" width="20" height="10" fill="#f8fafc" />
    <circle cx="45" cy="25" r="2" fill="#ef4444" />
    <circle cx="55" cy="25" r="2" fill="#ef4444" />
  </svg>
);

const IconMouseRobot = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={`${className} drop-shadow-[0_20px_20px_rgba(0,0,0,0.3)] animate-float`} style={{ animationDelay: '0.8s' }}>
    <ellipse cx="50" cy="60" rx="35" ry="30" fill="#22c55e" />
    <circle cx="50" cy="50" r="10" fill="#a855f7" />
    <path d="M50 40 L 60 50 L 50 60 L 40 50 Z" fill="#ffffff" />
    <circle cx="35" cy="50" r="5" fill="#eab308" />
    <circle cx="65" cy="50" r="5" fill="#eab308" />
    <circle cx="50" cy="65" r="5" fill="#eab308" />
    <rect x="48" y="20" width="4" height="10" rx="2" fill="#1e293b" />
    <circle cx="40" cy="35" r="3" fill="#1e293b" />
    <circle cx="60" cy="35" r="3" fill="#1e293b" />
  </svg>
);

const IconGenericRobot = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={`${className} drop-shadow-[0_20px_20px_rgba(0,0,0,0.3)] animate-float`}>
    <rect x="25" y="30" width="50" height="40" rx="5" fill="#cbd5e1" />
    <rect x="35" y="40" width="10" height="10" rx="2" fill="#1e293b" />
    <rect x="55" y="40" width="10" height="10" rx="2" fill="#1e293b" />
    <rect x="40" y="60" width="20" height="4" rx="2" fill="#1e293b" />
    <rect x="45" y="20" width="10" height="10" rx="2" fill="#94a3b8" />
    <circle cx="50" cy="15" r="3" fill="#ef4444" />
  </svg>
);

const IconMaletaAudiovisual = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={`${className} drop-shadow-[0_20px_20px_rgba(0,0,0,0.3)] animate-float`}>
    <rect x="15" y="30" width="70" height="50" rx="8" fill="#1e293b" />
    <rect x="20" y="35" width="60" height="40" rx="4" fill="#334155" />
    <rect x="40" y="20" width="20" height="10" rx="2" fill="#64748b" />
    <circle cx="35" cy="55" r="8" fill="#94a3b8" stroke="#f8fafc" strokeWidth="2" />
    <circle cx="35" cy="55" r="3" fill="#1e293b" />
    <rect x="55" y="45" width="20" height="20" rx="2" fill="#ef4444" opacity="0.8" />
    <path d="M60 50 L 70 55 L 60 60 Z" fill="white" />
    <rect x="25" y="75" width="50" height="2" fill="#475569" />
  </svg>
);

const RobotIllustration = ({ name, className = "" }: { name: string, className?: string }) => {
  const n = name.toLowerCase();
  if (n.includes('maleta')) return <IconMaletaAudiovisual className={className} />;
  if (n.includes('microbit')) return <IconMicrobit className={className} />;
  if (n.includes('codey rocky')) return <IconCodeyRocky className={className} />;
  if (n.includes('lego') || n.includes('spike')) return <IconLegoRobot className={className} />;
  if (n.includes('mouse')) return <IconMouseRobot className={className} />;
  return <IconGenericRobot className={className} />;
};

const App: React.FC = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasUserKey, setHasUserKey] = useState(false);
  const [checkingKey, setCheckingKey] = useState(true);
  const [state, setState] = useState<SelectionState>({
    title: '',
    cycle: EducationalCycle.INICIAL,
    sessions: 6,
    sessionDuration: 60,
    birthYear: new Date().getFullYear() - 6,
    classGroup: 'A',
    robots: [],
    selectedCompetenceIds: COMPETENCES.map(c => c.id),
    selectedCriteriaIds: [],
    selectedSaberIds: []
  });
  
  const [result, setResult] = useState<LearningSituation | null>(null);
  const [students, setStudents] = useState<StudentEvaluation[]>([]);
  const [newStudentName, setNewStudentName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const uniqueCriteriaIds = useMemo(() => {
    if (!result?.criterisAvaluacio) return [];
    return Array.from(new Set(result.criterisAvaluacio.map(c => c.id)));
  }, [result]);

  useEffect(() => {
    const checkKey = async () => {
      if ((window as any).aistudio && typeof (window as any).aistudio.hasSelectedApiKey === 'function') {
        const hasKey = await (window as any).aistudio.hasSelectedApiKey();
        setHasUserKey(hasKey);
      }
      setCheckingKey(false);
    };
    checkKey();
  }, []);

  const fullData = useMemo(() => CDA_DATA[state.cycle] || { criteria: [], sabers: [] }, [state.cycle]);

  const filteredData = useMemo(() => {
    return {
      criteria: fullData.criteria.filter(c => state.selectedCompetenceIds.includes(c.competenceId)),
      sabers: fullData.sabers.filter(s => state.selectedCompetenceIds.includes(s.competenceId))
    };
  }, [fullData, state.selectedCompetenceIds]);

  const groupedSabers = useMemo(() => {
    const groups: Record<string, CDASaber[]> = {};
    filteredData.sabers.forEach(s => {
      if (!groups[s.category]) groups[s.category] = [];
      groups[s.category].push(s);
    });
    return groups;
  }, [filteredData.sabers]);

  const needsRobot = useMemo(() => {
    // El docent vol poder triar robots amb qualsevol competència seleccionada
    return state.selectedCompetenceIds.length > 0;
  }, [state.selectedCompetenceIds]);

  const handleAddStudent = () => {
    if (!newStudentName.trim()) return;
    const newStudent: StudentEvaluation = {
      id: Math.random().toString(36).substr(2, 9),
      name: newStudentName,
      scores: {}
    };
    setStudents([...students, newStudent]);
    setNewStudentName('');
  };

  const updateScore = (studentId: string, criteriaId: string, score: string) => {
    setStudents(prev => prev.map(s => 
      s.id === studentId ? { ...s, scores: { ...s.scores, [criteriaId]: score } } : s
    ));
  };

  const exportToCSV = () => {
    if (!result || uniqueCriteriaIds.length === 0) return;
    
    // Use semicolon as delimiter for better Excel compatibility in European locales (Catalan/Spanish)
    // and quote all values to prevent splitting on spaces or other characters.
    const delimiter = ';';
    
    const headers = ['Estudiant', ...uniqueCriteriaIds.map(id => `CD ${id}`)]
      .map(h => `"${h}"`)
      .join(delimiter);
      
    const rows = students.map(s => {
      const rowData = [
        s.name,
        ...uniqueCriteriaIds.map(id => s.scores[id] || '')
      ];
      return rowData.map(val => `"${val}"`).join(delimiter);
    }).join('\n');
    
    const csv = `${headers}\n${rows}`;
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.title.replace(/\s+/g, '_') || 'projecte'}_${state.birthYear}_${state.classGroup}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportToPDF = () => {
    if (!result) return;
    
    const element = document.getElementById('pdf-content');
    if (!element) return;

    const opt = {
      margin: 15,
      filename: `SdA_${state.title.replace(/\s+/g, '_')}.pdf`,
      image: { type: 'jpeg' as const, quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const },
      pagebreak: { mode: 'css' }
    };

    html2pdf().set(opt).from(element).save();
  };

  const handleNext = () => {
    if (step === 1) {
        if (!state.title) {
            setError("Cal posar un títol al projecte.");
            return;
        }
    }
    setError(null);
    setStep(step + 1);
  };

  const handleBack = () => {
    setError(null);
    setStep(step - 1);
  };

  const toggleSelection = (id: string, field: 'selectedCriteriaIds' | 'selectedSaberIds' | 'selectedCompetenceIds') => {
    setState(prev => {
      const current = prev[field];
      const next = current.includes(id) 
        ? current.filter(item => item !== id) 
        : [...current, id];
      
      if (field === 'selectedCompetenceIds') {
        return { 
          ...prev, 
          [field]: next,
          selectedCriteriaIds: prev.selectedCriteriaIds.filter(cid => {
            const crit = fullData.criteria.find(c => c.id === cid);
            return crit && next.includes(crit.competenceId);
          }),
          selectedSaberIds: prev.selectedSaberIds.filter(sid => {
            const sab = fullData.sabers.find(s => s.id === sid);
            return sab && next.includes(sab.competenceId);
          })
        };
      }
      return { ...prev, [field]: next };
    });
  };

  const toggleRobotSelection = (robotName: string) => {
    setState(prev => {
        const currentRobots = prev.robots || [];
        const isSelected = currentRobots.includes(robotName);
        const nextRobots = isSelected
            ? currentRobots.filter(r => r !== robotName)
            : [...currentRobots, robotName];
        
        // Si es deselecciona un kit, buidem els seus elements
        const nextKitElements = { ...(prev.kitElements || {}) };
        if (isSelected && robotName in KIT_ELEMENTS_MAP) {
            delete nextKitElements[robotName];
        }

        return { ...prev, robots: nextRobots, kitElements: nextKitElements };
    });
  };

  const toggleKitElementSelection = (kitName: string, element: string) => {
    setState(prev => {
        const currentKits = prev.kitElements || {};
        const currentElements = currentKits[kitName] || [];
        const nextElements = currentElements.includes(element)
            ? currentElements.filter(e => e !== element)
            : [...currentElements, element];
        
        return { 
            ...prev, 
            kitElements: { 
                ...currentKits, 
                [kitName]: nextElements 
            } 
        };
    });
  };

  const handleOpenKeySelector = async () => {
    try {
      if ((window as any).aistudio && typeof (window as any).aistudio.openSelectKey === 'function') {
        await (window as any).aistudio.openSelectKey();
        setHasUserKey(true);
      }
    } catch (e) {
      console.error("Error clau", e);
    }
  };

  const handleGenerate = async () => {
    if (state.selectedCriteriaIds.length === 0 || state.selectedSaberIds.length === 0) {
      setError("Cal seleccionar almenys un criteri i un saber.");
      return;
    }
    
    // Validació de kits seleccionats
    const selectedKits = (state.robots || []).filter(r => r in KIT_ELEMENTS_MAP);
    for (const kit of selectedKits) {
        if (!state.kitElements?.[kit] || state.kitElements[kit].length === 0) {
            setError(`Si selecciones "${kit}", cal que escullis almenys un element.`);
            return;
        }
        // Validació de segon nivell (ex: sensors dins de kits de sensors)
        for (const subItem of state.kitElements[kit]) {
            if (subItem in KIT_ELEMENTS_MAP) {
                if (!state.kitElements?.[subItem] || state.kitElements[subItem].length === 0) {
                    setError(`Si selecciones "${subItem}", cal que escullis almenys un element.`);
                    return;
                }
            }
        }
    }

    setLoading(true);
    setError(null);
    try {
      const res = await generateLearningSituation(state);
      setResult(res);
      setStep(3);
    } catch (err: any) {
      if (err.message?.includes("Requested entity was not found.")) {
        setHasUserKey(false);
        setError("S'ha produït un error amb la clau API.");
        handleOpenKeySelector();
      } else {
        setError("S'ha produït un error en la generació.");
      }
    } finally {
      setLoading(false);
    }
  };

  const renderProgramacio = (prog: ProgramacioDetallada | undefined) => {
    if (!prog) return null;
    return (
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-indigo-50/50 rounded-2xl border-2 border-dashed border-indigo-200 p-6">
          <h6 className="text-[10px] font-black uppercase tracking-widest text-indigo-600 mb-4 flex items-center gap-2">
            <span>💡</span> PISTES PER A L'ALUMNAT
          </h6>
          <p className="text-sm font-bold text-indigo-800 leading-relaxed italic mb-4">"{prog.pistesAlumnat}"</p>
          <div className="flex flex-wrap gap-2">
            {(prog.blocsPrincipals || []).map((b, i) => (
              <div key={i} className={`px-3 py-1.5 rounded-lg border-2 text-[10px] font-black uppercase tracking-tight shadow-sm ${BLOCK_COLORS[b.categoria] || 'bg-slate-200 border-slate-300'}`}>
                {b.nom}
              </div>
            ))}
          </div>
        </div>
        <div className="bg-slate-800 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">💻</div>
          <h6 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
            <span>👨‍🏫</span> GUIA DE LÒGICA
          </h6>
          <p className="text-sm font-medium leading-relaxed font-mono">{prog.solucioDocent}</p>
        </div>
      </div>
    );
  };

  const renderActivitat = (act: ActivitatDetallada, idx: number) => {
    return (
      <div key={idx} className="bg-white rounded-[2rem] border-2 border-slate-100 mb-12 overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 group">
        <div className="bg-slate-50 px-8 py-4 border-b flex justify-between items-center">
            <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-black shadow-md">S{idx + 1}</span>
                <h5 className="text-xl font-black text-slate-800 tracking-tight">{act.titol}</h5>
            </div>
            <div className="flex gap-2">
                {(act.eines || []).map((e, i) => <span key={i} className="text-[9px] bg-white border border-slate-200 text-indigo-600 px-2 py-1 rounded-md font-black uppercase tracking-tighter shadow-sm">{e}</span>)}
            </div>
        </div>
        
        <div className="p-8">
          <div className="space-y-6">
              <div className="bg-amber-50/50 p-6 rounded-2xl border-l-4 border-amber-400 shadow-sm">
                  <h6 className="text-[10px] font-black uppercase tracking-widest text-amber-600 mb-2">💡 Objectiu</h6>
                  <p className="text-sm text-slate-700 font-medium leading-relaxed">{act.descripcio}</p>
              </div>
              
              <div className="space-y-4">
                  <h6 className="text-[10px] font-black uppercase tracking-widest text-indigo-500 flex items-center gap-2">📋 Pas a pas</h6>
                  <div className="space-y-3">
                    {(act.pasAPas || []).map((p, i) => (
                      <div key={i} className="flex gap-4 text-sm text-slate-600 bg-slate-50/30 p-4 rounded-xl border border-transparent hover:border-indigo-100 hover:bg-white transition-all">
                        <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center font-black flex-shrink-0 text-xs">{i+1}</span>
                        <span className="leading-relaxed font-medium">{p}</span>
                      </div>
                    ))}
                  </div>
              </div>

              {renderProgramacio(act.programacio)}

              <div className="bg-slate-900 text-white p-6 rounded-2xl border-b-4 border-indigo-500 shadow-lg group-hover:-translate-y-1 transition-transform">
                  <h6 className="text-[9px] font-black uppercase tracking-[0.2em] text-indigo-300 mb-2">🎯 Producte Final</h6>
                  <p className="text-base font-bold flex items-center gap-3"><span className="text-2xl">📦</span> {act.producte}</p>
              </div>
          </div>
        </div>
      </div>
    );
  };

  if (checkingKey) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!hasUserKey) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-[3rem] shadow-2xl p-12 text-center space-y-8 border border-slate-100">
          <div className="w-24 h-24 bg-indigo-100 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto text-4xl shadow-inner">🔑</div>
          <div className="space-y-4">
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">Clau API Necessària</h2>
            <p className="text-slate-500 font-medium leading-relaxed">Per generar imatges d'alta qualitat i situacions d'aprenentatge avançades, cal que seleccionis la teva clau de Google Cloud.</p>
          </div>
          <div className="bg-amber-50 p-6 rounded-2xl border-2 border-amber-100 text-left">
            <p className="text-xs font-bold text-amber-800 leading-relaxed">
              ⚠️ Nota: Necessites un projecte de Google Cloud amb facturació activa. Consulta la <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline decoration-2 underline-offset-2">documentació de facturació</a>.
            </p>
          </div>
          <button 
            onClick={handleOpenKeySelector}
            className="w-full p-6 bg-indigo-600 text-white rounded-2xl font-black shadow-xl hover:bg-indigo-700 transition-all uppercase tracking-widest text-sm active:scale-95"
          >
            SELECCIONAR CLAU API
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <header className="bg-indigo-800 text-white py-24 px-6 shadow-2xl mb-12 text-center relative overflow-hidden flex flex-col items-center justify-center">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-700 rounded-full -mr-48 -mt-48 opacity-20 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-900 rounded-full -ml-48 -mb-48 opacity-30 blur-3xl"></div>
        
        {/* Robots in Header with full visibility and larger size */}
        <div className="absolute top-10 left-10 md:left-24 w-28 md:w-44 z-0">
            <IconMicrobit className="w-full" />
        </div>
        <div className="absolute bottom-8 right-10 md:right-24 w-28 md:w-44 z-0">
            <IconCodeyRocky className="w-full" />
        </div>
        <div className="absolute top-8 right-10 md:right-40 w-24 md:w-40 z-0">
            <IconLegoRobot className="w-full" />
        </div>
        <div className="absolute bottom-12 left-10 md:left-40 w-24 md:w-40 z-0">
            <IconMouseRobot className="w-full" />
        </div>

        <div className="max-w-4xl mx-auto relative z-20 space-y-4">
            <h1 className="text-4xl md:text-5xl lg:text-7xl font-black mb-1 tracking-tighter leading-tight drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)]">Situacions d'Aprenentatge CDA</h1>
            <p className="text-xl md:text-2xl text-indigo-100 font-bold italic opacity-100 tracking-wide drop-shadow-md">Transformant la competència digital en reptes reals</p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6">
        {error && (
            <div className="mb-8 p-6 bg-red-50 border-2 border-red-100 rounded-[2rem] text-red-700 font-bold flex justify-between items-center shadow-lg animate-fadeIn">
                <span className="flex items-center gap-3">⚠️ {error}</span>
                <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600 font-black">✕</button>
            </div>
        )}

        {step === 1 && (
          <div className="bg-white rounded-[2.5rem] shadow-2xl p-10 space-y-12 animate-fadeIn border border-slate-100">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6 border-b pb-8">
                <h2 className="text-3xl font-black flex items-center gap-4 text-slate-800">
                    <span className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-xl shadow-lg">1</span>
                    Configuració
                </h2>
                <button onClick={handleOpenKeySelector} className={`text-[10px] font-black uppercase tracking-widest transition-all border px-5 py-2.5 rounded-xl ${hasUserKey ? 'bg-green-50 text-green-700 border-green-200' : 'bg-slate-50 text-slate-400'}`}>
                    {hasUserKey ? '✓ Clau Activa' : '🗝️ Configurar Clau'}
                </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-8">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 italic">Títol del Projecte</label>
                  <input type="text" className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-indigo-500 focus:shadow-xl outline-none transition-all font-bold text-lg" placeholder="Nom del projecte..." value={state.title} onChange={e => setState({...state, title: e.target.value})} />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Promoció</label>
                    <select className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-2xl outline-none font-bold text-lg" value={state.birthYear} onChange={e => setState({...state, birthYear: parseInt(e.target.value)})}>
                      {Array.from({length: 15}, (_, i) => new Date().getFullYear() - 15 + i).reverse().map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Grup</label>
                    <div className="flex gap-2">
                      {['A', 'B', 'C'].map(g => (
                        <button key={g} onClick={() => setState({...state, classGroup: g as ClassGroup})} className={`flex-1 p-4 rounded-xl border-2 font-black transition-all ${state.classGroup === g ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-100 text-slate-400'}`}>{g}</button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Nombre de Sessions</label>
                    <input type="number" min="1" max="20" className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-2xl outline-none font-bold text-lg" value={state.sessions} onChange={e => setState({...state, sessions: parseInt(e.target.value) || 1})} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3">Durada (minuts)</label>
                    <input type="number" min="15" step="5" className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-2xl outline-none font-bold text-lg" value={state.sessionDuration} onChange={e => setState({...state, sessionDuration: parseInt(e.target.value) || 60})} />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">Competències Digitals</label>
                  <div className="space-y-3">
                    {COMPETENCES.map(c => (
                      <label key={c.id} className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${state.selectedCompetenceIds.includes(c.id) ? 'bg-indigo-50 border-indigo-600 shadow-sm' : 'bg-slate-50 border-transparent'}`}>
                        <input type="checkbox" checked={state.selectedCompetenceIds.includes(c.id)} onChange={() => toggleSelection(c.id, 'selectedCompetenceIds')} className="w-6 h-6 rounded-lg accent-indigo-600" />
                        <span className="text-sm font-bold text-slate-700">{c.title}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-10">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4">Cicle Educatiu</label>
                  <div className="grid grid-cols-1 gap-3">
                    {Object.values(EducationalCycle).map(c => (
                      <button key={c} onClick={() => setState({...state, cycle: c, selectedCriteriaIds: [], selectedSaberIds: []})} className={`w-full p-4 rounded-xl border-2 text-left font-bold transition-all text-sm ${state.cycle === c ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-md' : 'bg-white border-slate-100 text-slate-500'}`}>{c}</button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            <button onClick={handleNext} className="w-full p-6 bg-indigo-600 text-white rounded-3xl font-black shadow-2xl hover:bg-indigo-700 transition-all uppercase tracking-widest text-sm active:scale-95">CONTINUAR ➡️</button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-8 animate-fadeIn">
            <div className="bg-white rounded-[2.5rem] shadow-2xl p-10 space-y-12 border border-slate-100">
              <h2 className="text-3xl font-black flex items-center gap-4 text-slate-800 border-b pb-8">
                <span className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-xl shadow-lg">2</span>
                Criteris i Sabers CDA
              </h2>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div className="space-y-6">
                    <h3 className="font-black text-indigo-700 text-[11px] uppercase tracking-widest border-l-8 border-indigo-600 pl-4">Criteris d'Avaluació</h3>
                    <div className="max-h-[500px] overflow-y-auto pr-4 space-y-3 custom-scrollbar">
                    {filteredData.criteria.map(c => (
                        <label key={c.id} className={`flex items-start gap-4 p-5 rounded-2xl border-2 cursor-pointer transition-all ${state.selectedCriteriaIds.includes(c.id) ? 'bg-indigo-50 border-indigo-600 shadow-md' : 'bg-slate-50 border-transparent hover:bg-white'}`}>
                        <input type="checkbox" checked={state.selectedCriteriaIds.includes(c.id)} onChange={() => toggleSelection(c.id, 'selectedCriteriaIds')} className="mt-1 w-6 h-6 accent-indigo-600" />
                        <div>
                            <span className="block text-[9px] font-black text-indigo-400 mb-1 uppercase tracking-widest">Criteri {c.id}</span>
                            <span className="text-sm font-bold text-slate-700 leading-relaxed">{c.description}</span>
                        </div>
                        </label>
                    ))}
                    </div>
                </div>

                <div className="space-y-6">
                    <h3 className="font-black text-indigo-700 text-[11px] uppercase tracking-widest border-l-8 border-indigo-600 pl-4">Sabers Digitals</h3>
                    <div className="max-h-[500px] overflow-y-auto pr-4 space-y-8 custom-scrollbar">
                    {Object.entries(groupedSabers).map(([category, items]) => (
                        <div key={category} className="space-y-4">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b pb-2">{category}</h4>
                        <div className="space-y-2">
                            {(items as CDASaber[]).map(s => (
                            <label key={s.id} className={`flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${state.selectedSaberIds.includes(s.id) ? 'bg-indigo-50 border-indigo-600' : 'bg-slate-50 border-transparent hover:bg-white'}`}>
                                <input type="checkbox" checked={state.selectedSaberIds.includes(s.id)} onChange={() => toggleSelection(s.id, 'selectedSaberIds')} className="mt-1 w-5 h-5 accent-indigo-600" />
                                <span className="text-sm font-bold text-slate-700">{s.description}</span>
                            </label>
                            ))}
                        </div>
                        </div>
                    ))}
                    </div>
                </div>
              </div>

              {needsRobot && (
                <div className="bg-amber-50 p-8 rounded-[2rem] border-2 border-amber-200 shadow-inner">
                  <h3 className="font-black text-amber-800 text-[11px] uppercase tracking-widest mb-6 italic">🤖 Eines Digitals (es pot triar més d'una)</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {ROBOTS_OPTIONS.map(r => (
                      <button key={r} onClick={() => toggleRobotSelection(r)} className={`p-4 rounded-xl border-2 text-center font-bold transition-all text-xs ${state.robots?.includes(r) ? 'bg-amber-400 border-amber-500 text-amber-900 shadow-md' : 'bg-white border-slate-100 text-slate-500'}`}>{r}</button>
                    ))}
                  </div>

                  {(state.robots || []).map(category => {
                    if (!KIT_ELEMENTS_MAP[category]) return null;
                    return (
                      <div key={category} className="space-y-6">
                        <div className="mt-8 p-6 bg-white rounded-2xl border-2 border-amber-100 animate-fadeIn">
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-600 mb-4 flex items-center gap-2">
                            <span>📂</span> {category}
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                            {KIT_ELEMENTS_MAP[category].map(item => (
                              <label key={item} className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${state.kitElements?.[category]?.includes(item) ? 'bg-amber-50 border-amber-400' : 'bg-slate-50 border-transparent hover:bg-white'}`}>
                                <input 
                                  type="checkbox" 
                                  checked={state.kitElements?.[category]?.includes(item) || false} 
                                  onChange={() => toggleKitElementSelection(category, item)}
                                  className="w-4 h-4 accent-amber-600"
                                />
                                <span className="text-[11px] font-bold text-slate-700">{item}</span>
                              </label>
                            ))}
                          </div>
                        </div>

                        {/* Segon nivell (sub-kits com els sensors) */}
                        {state.kitElements?.[category]?.map(subItem => {
                          if (!KIT_ELEMENTS_MAP[subItem]) return null;
                          return (
                            <div key={subItem} className="ml-6 p-6 bg-amber-50/50 rounded-2xl border-2 border-dashed border-amber-200 animate-fadeIn">
                              <h5 className="text-[9px] font-black uppercase tracking-widest text-amber-700 mb-4 flex items-center gap-2">
                                <span>🔌</span> Elements de: {subItem}
                              </h5>
                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                                {KIT_ELEMENTS_MAP[subItem].map(element => (
                                  <label key={element} className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${state.kitElements?.[subItem]?.includes(element) ? 'bg-white border-amber-500 shadow-sm' : 'bg-white/50 border-transparent hover:bg-white'}`}>
                                    <input 
                                      type="checkbox" 
                                      checked={state.kitElements?.[subItem]?.includes(element) || false} 
                                      onChange={() => toggleKitElementSelection(subItem, element)}
                                      className="w-4 h-4 accent-amber-600"
                                    />
                                    <span className="text-[10px] font-bold text-slate-600">{element}</span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex gap-6">
              <button onClick={handleBack} className="p-6 flex-1 bg-white border-2 border-slate-200 rounded-3xl font-black text-slate-400 hover:bg-slate-50 transition-all uppercase tracking-widest text-xs">⬅️ TORNAR</button>
              <button onClick={handleGenerate} disabled={loading} className="p-6 flex-[2] bg-indigo-600 text-white rounded-3xl font-black shadow-2xl hover:bg-indigo-700 transition-all uppercase tracking-widest text-xs disabled:opacity-50">
                {loading ? 'S\'ESTÀ DISSENYANT EL REPTE...' : 'GENERAR PROPOSTA ✨'}
              </button>
            </div>
          </div>
        )}

        {step === 3 && result && (
          <div className="space-y-12 animate-fadeIn pb-20">
            <div className="bg-indigo-900 text-white p-12 rounded-[3rem] shadow-2xl relative overflow-hidden border-b-8 border-indigo-700">
              <div className="max-w-4xl flex flex-col md:flex-row items-start md:items-center gap-10">
                <div className="flex-1">
                  <span className="text-[11px] font-black uppercase tracking-[0.4em] text-amber-400 mb-6 block italic">REPTE DIDÀCTIC CDA</span>
                  <h1 className="text-5xl font-black mb-10 leading-[1.1] tracking-tight">{result.titol}</h1>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6 font-black uppercase text-[10px] tracking-widest">
                      <div className="bg-white/10 p-5 rounded-2xl border border-white/10">📅 Promoció: {state.birthYear}</div>
                      <div className="bg-white/10 p-5 rounded-2xl border border-white/10">🏫 Grup: {state.classGroup}</div>
                      {state.robots && state.robots.length > 0 && (
                        <div className="bg-amber-400 text-indigo-900 p-5 rounded-2xl shadow-xl">
                          🤖 {state.robots.join(', ')}
                          {state.robots.some(r => r in KIT_ELEMENTS_MAP) && (
                            <div className="mt-2 pt-2 border-t border-indigo-900/10 text-[8px] font-bold opacity-80 space-y-1">
                              {state.robots.filter(r => r in KIT_ELEMENTS_MAP).map(kit => (
                                <div key={kit}>
                                  <span className="underline">{kit}:</span> {state.kitElements?.[kit]?.join(', ') || 'Cap element seleccionat'}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                  </div>
                </div>
                {state.robots && state.robots.length > 0 && (
                  <div className="w-48 h-48 flex-shrink-0 bg-white/5 rounded-[2.5rem] p-6 backdrop-blur-sm border border-white/10 flex items-center justify-center">
                    <RobotIllustration name={state.robots[0]} className="w-full h-full" />
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-[3rem] shadow-xl p-12 space-y-16 border border-slate-100">
                <div className="grid grid-cols-1 gap-12">
                    <section className="space-y-6">
                        <h3 className="text-3xl font-black text-slate-800 flex items-center gap-4">
                          <span className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center shadow-inner text-xl">🎯</span> 
                          Context i Missió
                        </h3>
                        <p className="text-slate-600 text-lg leading-relaxed">{result.descripcioContext}</p>
                        <div className="bg-slate-900 p-10 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
                            <h4 className="font-black text-amber-400 mb-4 uppercase text-[10px] tracking-widest">EL REPTE FINAL</h4>
                            <p className="text-white font-black text-2xl italic leading-tight">"{result.descripcioRepte}"</p>
                        </div>
                    </section>
                </div>

                {result.dua && (
                  <section className="space-y-8 bg-indigo-50/50 p-10 rounded-[2.5rem] border-2 border-indigo-100">
                    <h3 className="text-2xl font-black text-indigo-800 flex items-center gap-4">
                      <span className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-lg text-lg">🌈</span> 
                      Mesures DUA (Disseny Universal per a l'Aprenentatge)
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      <div className="space-y-4">
                        <h4 className="font-black text-indigo-600 text-[10px] uppercase tracking-widest flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                          Motivació i Compromís
                        </h4>
                        <ul className="space-y-2">
                          {result.dua.motivacio.map((m, i) => (
                            <li key={i} className="text-sm text-slate-600 flex gap-2">
                              <span className="text-indigo-400">•</span> {m}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-4">
                        <h4 className="font-black text-indigo-600 text-[10px] uppercase tracking-widest flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                          Representació
                        </h4>
                        <ul className="space-y-2">
                          {result.dua.representacio.map((r, i) => (
                            <li key={i} className="text-sm text-slate-600 flex gap-2">
                              <span className="text-indigo-400">•</span> {r}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-4">
                        <h4 className="font-black text-indigo-600 text-[10px] uppercase tracking-widest flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                          Acció i Expressió
                        </h4>
                        <ul className="space-y-2">
                          {result.dua.accioExpressio.map((a, i) => (
                            <li key={i} className="text-sm text-slate-600 flex gap-2">
                              <span className="text-indigo-400">•</span> {a}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </section>
                )}

                {result.autoavaluacio && (
                  <section className="space-y-8 bg-white p-10 rounded-[2.5rem] border-2 border-slate-100 shadow-sm">
                    <h3 className="text-2xl font-black text-slate-800 flex items-center gap-4">
                      <span className="w-10 h-10 bg-green-100 text-green-600 rounded-xl flex items-center justify-center shadow-inner text-lg">⭐</span> 
                      Graella d'Autoavaluació per a l'Alumnat
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50">
                            <th className="p-4 border-b-2 border-slate-200 text-[10px] font-black uppercase tracking-widest text-slate-500">Ítem / Aspecte</th>
                            <th className="p-4 border-b-2 border-slate-200 text-[10px] font-black uppercase tracking-widest text-red-500">Inicial</th>
                            <th className="p-4 border-b-2 border-slate-200 text-[10px] font-black uppercase tracking-widest text-orange-500">En procés</th>
                            <th className="p-4 border-b-2 border-slate-200 text-[10px] font-black uppercase tracking-widest text-green-500">Assolit</th>
                            <th className="p-4 border-b-2 border-slate-200 text-[10px] font-black uppercase tracking-widest text-indigo-500">Excel·lent</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {result.autoavaluacio.map((row, i) => (
                            <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                              <td className="p-4 font-bold text-slate-700 text-sm">{row.item}</td>
                              <td className="p-4 text-xs text-slate-500 leading-relaxed italic">{row.nivell1}</td>
                              <td className="p-4 text-xs text-slate-500 leading-relaxed italic">{row.nivell2}</td>
                              <td className="p-4 text-xs text-slate-500 leading-relaxed italic">{row.nivell3}</td>
                              <td className="p-4 text-xs text-slate-500 leading-relaxed italic">{row.nivell4}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                )}

                <section className="space-y-10">
                  <h3 className="text-3xl font-black text-slate-800 flex items-center gap-4 border-b pb-6">
                    <span className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center shadow-inner text-xl">📝</span> 
                    Desenvolupament
                  </h3>
                  <div className="space-y-6">
                    {([] as ActivitatDetallada[]).concat(
                      result.activitats.inicials || [],
                      result.activitats.desenvolupament || [],
                      result.activitats.sintesi || [],
                      result.activitats.transferencia || []
                    ).map((a, i) => renderActivitat(a, i))}
                  </div>
                </section>
            </div>

            <div className="flex flex-col sm:flex-row justify-center items-center gap-6 pt-10">
              <button onClick={exportToPDF} className="w-full sm:w-auto px-12 py-6 bg-slate-900 text-white font-black rounded-3xl shadow-2xl hover:bg-slate-800 transition-all uppercase tracking-widest text-sm flex items-center gap-3">
                <span>📄 DESCARREGAR PDF</span>
              </button>
              <button onClick={() => setStep(4)} className="w-full sm:w-auto px-12 py-6 bg-green-600 text-white font-black rounded-3xl shadow-2xl hover:bg-green-700 transition-all uppercase tracking-widest text-sm">📊 OBRIR GRAELLA d'AVALUACIÓ</button>
              <button onClick={() => setStep(1)} className="w-full sm:w-auto px-12 py-6 bg-white border-4 border-slate-100 text-slate-400 font-black rounded-3xl hover:bg-slate-50 transition-all uppercase tracking-widest text-sm">NOVA SdA</button>
            </div>

            {/* Hidden PDF Content - Positioned off-screen so html2pdf can capture it */}
            <div style={{ position: 'absolute', left: '-9999px', top: 0, width: '210mm' }}>
              <div id="pdf-content">
                <div style={{ padding: '40px', fontFamily: 'Arial, sans-serif', color: '#333', lineHeight: '1.6', background: 'white' }}>
                <div style={{ borderBottom: '2px solid #4f46e5', paddingBottom: '20px', marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <h1 style={{ fontSize: '24px', color: '#1e1b4b', margin: '0 0 10px 0', fontWeight: '900' }}>{result.titol}</h1>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 20px', fontSize: '11px', color: '#666', textTransform: 'uppercase', fontWeight: 'bold' }}>
                      <span>Cicle: {state.cycle}</span>
                      <span>Promoció: {state.birthYear}</span>
                      <span>Grup: {state.classGroup}</span>
                      <span>Sessions: {state.sessions} ({state.sessionDuration} min)</span>
                    </div>
                    {state.robots && state.robots.length > 0 && (
                      <div style={{ marginTop: '10px', fontSize: '11px', color: '#4f46e5', fontWeight: '900', textTransform: 'uppercase', background: '#eef2ff', padding: '4px 10px', borderRadius: '6px', display: 'inline-block' }}>
                        🤖 {state.robots.join(', ')}
                        {state.robots.some(r => r in KIT_ELEMENTS_MAP) && (
                          <div style={{ fontSize: '8px', marginTop: '4px', opacity: 0.7 }}>
                            {state.robots.filter(r => r in KIT_ELEMENTS_MAP).map(kit => (
                              <div key={kit}>
                                {kit}: {state.kitElements?.[kit]?.join(', ')}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  {state.robots && state.robots.length > 0 && (
                    <div style={{ width: '70px', height: '70px', background: '#f8fafc', borderRadius: '15px', padding: '10px', border: '1px solid #e2e8f0' }}>
                      <RobotIllustration name={state.robots[0]} />
                    </div>
                  )}
                </div>

                <div style={{ marginBottom: '30px', pageBreakInside: 'avoid' }}>
                  <h2 style={{ fontSize: '16px', color: '#4f46e5', borderLeft: '4px solid #4f46e5', paddingLeft: '10px', marginBottom: '12px', fontWeight: '900', textTransform: 'uppercase' }}>Context i Missió</h2>
                  <p style={{ fontSize: '13px', color: '#475569', textAlign: 'justify' }}>{result.descripcioContext}</p>
                  <div style={{ background: '#1e293b', padding: '20px', borderRadius: '16px', marginTop: '15px', borderBottom: '4px solid #4f46e5' }}>
                    <h3 style={{ fontSize: '10px', color: '#94a3b8', margin: '0 0 8px 0', textTransform: 'uppercase', fontWeight: '900', letterSpacing: '0.1em' }}>EL REPTE FINAL</h3>
                    <p style={{ fontSize: '15px', fontWeight: 'bold', fontStyle: 'italic', margin: 0, color: 'white' }}>"{result.descripcioRepte}"</p>
                  </div>
                </div>

                {result.dua && (
                  <div style={{ marginBottom: '30px', background: '#f8fafc', padding: '24px', borderRadius: '24px', border: '1px solid #e2e8f0', pageBreakInside: 'avoid' }}>
                    <h2 style={{ fontSize: '14px', fontWeight: '900', color: '#4f46e5', marginBottom: '15px', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: '8px' }}>🌈 Mesures DUA</h2>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
                      <div>
                        <h3 style={{ fontSize: '9px', fontWeight: '900', color: '#6366f1', textTransform: 'uppercase', marginBottom: '8px', borderBottom: '1px solid #e0e7ff', paddingBottom: '4px' }}>Motivació</h3>
                        <ul style={{ fontSize: '11px', paddingLeft: '12px', margin: 0, color: '#475569' }}>
                          {result.dua.motivacio.map((m, i) => <li key={i} style={{ marginBottom: '4px' }}>{m}</li>)}
                        </ul>
                      </div>
                      <div>
                        <h3 style={{ fontSize: '9px', fontWeight: '900', color: '#6366f1', textTransform: 'uppercase', marginBottom: '8px', borderBottom: '1px solid #e0e7ff', paddingBottom: '4px' }}>Representació</h3>
                        <ul style={{ fontSize: '11px', paddingLeft: '12px', margin: 0, color: '#475569' }}>
                          {result.dua.representacio.map((r, i) => <li key={i} style={{ marginBottom: '4px' }}>{r}</li>)}
                        </ul>
                      </div>
                      <div>
                        <h3 style={{ fontSize: '9px', fontWeight: '900', color: '#6366f1', textTransform: 'uppercase', marginBottom: '8px', borderBottom: '1px solid #e0e7ff', paddingBottom: '4px' }}>Acció i Expressió</h3>
                        <ul style={{ fontSize: '11px', paddingLeft: '12px', margin: 0, color: '#475569' }}>
                          {result.dua.accioExpressio.map((a, i) => <li key={i} style={{ marginBottom: '4px' }}>{a}</li>)}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {result.autoavaluacio && (
                  <div style={{ marginBottom: '30px', background: 'white', padding: '24px', borderRadius: '24px', border: '1px solid #e2e8f0', pageBreakInside: 'avoid' }}>
                    <h2 style={{ fontSize: '14px', fontWeight: '900', color: '#1e293b', marginBottom: '15px', textTransform: 'uppercase' }}>⭐ Graella d'Autoavaluació</h2>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>
                      <thead>
                        <tr style={{ background: '#f8fafc' }}>
                          <th style={{ padding: '8px', borderBottom: '1px solid #e2e8f0', textAlign: 'left', width: '25%' }}>Ítem</th>
                          <th style={{ padding: '8px', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#ef4444' }}>Inicial</th>
                          <th style={{ padding: '8px', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#f97316' }}>En procés</th>
                          <th style={{ padding: '8px', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#22c55e' }}>Assolit</th>
                          <th style={{ padding: '8px', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#4f46e5' }}>Excel·lent</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.autoavaluacio.map((row, i) => (
                          <tr key={i}>
                            <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9', fontWeight: 'bold' }}>{row.item}</td>
                            <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9', fontSize: '9px', fontStyle: 'italic' }}>{row.nivell1}</td>
                            <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9', fontSize: '9px', fontStyle: 'italic' }}>{row.nivell2}</td>
                            <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9', fontSize: '9px', fontStyle: 'italic' }}>{row.nivell3}</td>
                            <td style={{ padding: '8px', borderBottom: '1px solid #f1f5f9', fontSize: '9px', fontStyle: 'italic' }}>{row.nivell4}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div>
                  {([] as ActivitatDetallada[]).concat(
                    result.activitats.inicials || [],
                    result.activitats.desenvolupament || [],
                    result.activitats.sintesi || [],
                    result.activitats.transferencia || []
                  ).map((a, i) => {
                    return (
                      <div key={i} style={{ 
                        marginBottom: '30px', 
                        pageBreakBefore: 'always', 
                        pageBreakInside: 'avoid',
                        border: '2px solid #f1f5f9', 
                        borderRadius: '32px', 
                        overflow: 'hidden', 
                        background: 'white', 
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' 
                      }}>
                        {/* Session Header */}
                        <div style={{ background: '#f8fafc', padding: '16px 32px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#4f46e5', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: '16px', textAlign: 'center', lineHeight: '40px' }}>S{i + 1}</span>
                            <h3 style={{ fontSize: '18px', fontWeight: '900', color: '#1e293b', margin: 0 }}>{a.titol}</h3>
                          </div>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            {(a.eines || []).map((e, idx) => (
                              <span key={idx} style={{ fontSize: '8px', background: 'white', border: '1px solid #e2e8f0', color: '#4f46e5', padding: '3px 6px', borderRadius: '4px', fontWeight: '900', textTransform: 'uppercase' }}>{e}</span>
                            ))}
                          </div>
                        </div>

                        <div style={{ padding: '32px' }}>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '40px' }}>
                            {/* Left Column (Now Full Width) */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                              {/* Objective */}
                              <div style={{ background: '#fffbeb', padding: '24px', borderRadius: '16px', borderLeft: '4px solid #fbbf24' }}>
                                <h4 style={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', color: '#b45309', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>💡 OBJECTIU</h4>
                                <p style={{ fontSize: '14px', color: '#334155', fontWeight: '500', margin: 0, lineHeight: '1.6' }}>{a.descripcio}</p>
                              </div>

                              {/* Pas a pas */}
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                <h4 style={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', color: '#6366f1', display: 'flex', alignItems: 'center', gap: '8px' }}>📋 PAS A PAS</h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                  {(a.pasAPas || []).map((step, idx) => (
                                    <div key={idx} style={{ display: 'flex', gap: '16px', background: '#f8fafc', padding: '16px', borderRadius: '12px' }}>
                                      <span style={{ width: '24px', height: '24px', borderRadius: '8px', background: '#e0e7ff', color: '#4f46e5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: '12px', flexShrink: 0, textAlign: 'center', lineHeight: '24px' }}>{idx + 1}</span>
                                      <span style={{ fontSize: '14px', color: '#475569', fontWeight: '500', lineHeight: '1.5' }}>{step}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Programming Section */}
                              {a.programacio && (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginTop: '8px' }}>
                                  <div style={{ background: 'rgba(238, 242, 255, 0.5)', borderRadius: '16px', border: '2px dashed #c7d2fe', padding: '24px' }}>
                                    <h4 style={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', color: '#4f46e5', marginBottom: '16px' }}>💡 PISTES PER A L'ALUMNAT</h4>
                                    <p style={{ fontSize: '14px', fontWeight: '700', color: '#3730a3', fontStyle: 'italic', marginBottom: '16px', lineHeight: '1.6' }}>"{a.programacio.pistesAlumnat}"</p>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                      {(a.programacio.blocsPrincipals || []).map((b, idx) => (
                                        <div key={idx} style={{ padding: '6px 12px', borderRadius: '8px', border: '2px solid rgba(0,0,0,0.1)', fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', background: '#e2e8f0' }}>
                                          {b.nom}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                  <div style={{ background: '#1e293b', borderRadius: '16px', padding: '24px', color: 'white' }}>
                                    <h4 style={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', color: '#94a3b8', marginBottom: '16px' }}>👨‍🏫 GUIA DE LÒGICA</h4>
                                    <p style={{ fontSize: '13px', fontWeight: '500', lineHeight: '1.6', fontFamily: 'monospace', margin: 0 }}>{a.programacio.solucioDocent}</p>
                                  </div>
                                </div>
                              )}

                              {/* Producte Final */}
                              <div style={{ background: '#0f172a', color: 'white', padding: '24px', borderRadius: '16px', borderBottom: '4px solid #6366f1' }}>
                                <h4 style={{ fontSize: '9px', fontWeight: '900', textTransform: 'uppercase', color: '#a5b4fc', marginBottom: '8px', letterSpacing: '0.1em' }}>🎯 PRODUCTE FINAL</h4>
                                <p style={{ fontSize: '16px', fontWeight: '900', display: 'flex', alignItems: 'center', gap: '12px', margin: 0 }}>
                                  <span style={{ fontSize: '24px' }}>📦</span> {a.producte}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div style={{ marginTop: '50px', borderTop: '1px solid #e2e8f0', paddingTop: '20px', fontSize: '10px', color: '#94a3b8', textAlign: 'center' }}>
                  Document generat per IA Educativa • Mentoria 4.0 CDA 2025
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

        {step === 4 && result && (
          <div className="bg-white rounded-[3rem] shadow-2xl p-12 space-y-12 animate-fadeIn border border-slate-100">
            <h2 className="text-4xl font-black text-slate-800 tracking-tight border-b pb-8 flex justify-between items-center">
                <span>Registre d'Avaluació</span>
                <button onClick={exportToCSV} className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest">Exportar CSV</button>
            </h2>
            <div className="overflow-x-auto rounded-[2rem] border border-slate-100 shadow-2xl custom-scrollbar ring-8 ring-slate-50">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="p-8 font-black text-[10px] uppercase tracking-widest sticky left-0 bg-slate-900 z-10 min-w-[220px]">Estudiant</th>
                    {uniqueCriteriaIds.map((id) => (
                        <th key={id} className="p-8 font-black text-[10px] uppercase tracking-widest text-center">CD {id}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white">
                  {students.map(s => (
                    <tr key={s.id} className="border-b border-slate-100">
                      <td className="p-8 font-black text-slate-800 sticky left-0 bg-white">{s.name}</td>
                      {uniqueCriteriaIds.map((id) => (
                        <td key={id} className="p-6">
                          <select className="w-full p-4 rounded-xl font-bold text-xs bg-slate-50 border-2 border-transparent focus:border-indigo-500 transition-all" value={s.scores[id] || ''} onChange={e => updateScore(s.id, id, e.target.value)}>
                            <option value="">--</option>
                            {EVALUATION_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                          </select>
                        </td>
                      ))}
                    </tr>
                  ))}
                  {/* Add student row */}
                  <tr>
                    <td className="p-8 sticky left-0 bg-white">
                        <div className="flex gap-2">
                            <input 
                                type="text" 
                                placeholder="Nom alumne..." 
                                className="flex-1 p-3 bg-slate-50 border rounded-xl text-sm"
                                value={newStudentName}
                                onChange={(e) => setNewStudentName(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleAddStudent()}
                            />
                            <button onClick={handleAddStudent} className="px-4 py-2 bg-indigo-600 text-white rounded-xl font-black text-xs">+</button>
                        </div>
                    </td>
                    {uniqueCriteriaIds.map((id) => <td key={id} className="p-6 bg-slate-50/50"></td>)}
                  </tr>
                </tbody>
              </table>
            </div>
            <button onClick={() => setStep(3)} className="text-[10px] font-black text-slate-300 uppercase tracking-widest hover:text-indigo-600 transition-all">⬅️ TORNAR</button>
          </div>
        )}
      </main>

      <footer className="text-center py-20 text-[10px] font-black text-slate-200 uppercase tracking-[0.4em] select-none">IA Educativa • Mentoria 4.0 CDA 2025</footer>

      <style>{`
        @keyframes float {
          0% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(3deg); }
          100% { transform: translateY(0px) rotate(0deg); }
        }
        .animate-float {
          animation: float 5s ease-in-out infinite;
        }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1); }
      `}</style>
    </div>
  );
};

export default App;
