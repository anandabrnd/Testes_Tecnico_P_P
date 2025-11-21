import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, XCircle, Link as LinkIcon, 
  MessageSquare, UserCircle, MonitorPlay, 
  Briefcase, ArrowRight, FileText, Clock
} from 'lucide-react';

// Firebase Imports
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  onAuthStateChanged,
  signInWithCustomToken
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  onSnapshot, 
  doc, 
  updateDoc, 
  serverTimestamp,
  query
} from 'firebase/firestore';

// --- Configuração do Firebase ---

const firebaseConfig = {
  apiKey: "AIzaSyDfa4A20njlbRaeQDiUz82Fl-5hSRcWui0",
  authDomain: "vagas-jasson-app.firebaseapp.com",
  projectId: "vagas-jasson-app",
  storageBucket: "vagas-jasson-app.firebasestorage.app",
  messagingSenderId: "943643979534",
  appId: "1:943643979534:web:226e67488888fc95d9315f"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'app-local-teste'; 

// --- Design System (Estilo V4 - Light Mode) ---

const Button = ({ children, onClick, variant = 'primary', className = '', type = 'button', disabled }) => {
  const baseStyle = "px-6 py-3 rounded-lg font-bold text-sm transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wide";
  
  const variants = {
    // Vermelho V4
    primary: "bg-[#C41818] text-white hover:bg-[#A01212] shadow-md shadow-red-900/10", 
    // Outline/Ghost para light mode
    secondary: "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50", 
    danger: "bg-red-50 text-red-600 hover:bg-red-100 border border-red-200",
    success: "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200",
  };

  return (
    <button 
      type={type}
      onClick={onClick} 
      disabled={disabled}
      className={`${baseStyle} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

const Input = ({ label, icon: Icon, ...props }) => (
  <div className="space-y-1.5">
    <label className="text-xs font-bold text-gray-500 ml-1 uppercase tracking-wider">{label}</label>
    <div className="relative group">
      <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-[#C41818] transition-colors">
        {Icon && <Icon size={18} />}
      </div>
      <input 
        {...props}
        className="w-full bg-white border border-gray-300 rounded-lg py-3 pl-10 pr-4 text-gray-900 text-sm placeholder-gray-400 focus:outline-none focus:border-[#C41818] focus:ring-1 focus:ring-[#C41818] transition-all duration-200 shadow-sm"
      />
    </div>
  </div>
);

const StatusTag = ({ status }) => {
  const config = {
    pending: { color: 'text-yellow-700 bg-yellow-50 border-yellow-200', label: 'Pendente' },
    approved: { color: 'text-emerald-700 bg-emerald-50 border-emerald-200', label: 'Aprovado' },
    rejected: { color: 'text-red-700 bg-red-50 border-red-200', label: 'Reprovado' }
  };
  
  const style = config[status] || config.pending;

  return (
    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wide border ${style.color}`}>
      {style.label}
    </span>
  );
};

// --- Main Application ---
export default function SubmissionApp() {
  const [user, setUser] = useState(null);
  const [viewMode, setViewMode] = useState('candidate');
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Auth
  useEffect(() => {
    const initAuth = async () => {
      if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
        await signInWithCustomToken(auth, __initial_auth_token);
      } else {
        await signInAnonymously(auth);
      }
    };
    initAuth();
    return onAuthStateChanged(auth, setUser);
  }, []);

  // Data Fetching
  useEffect(() => {
    if (!user) return;
    // Usando collection pública para demonstração
    const q = query(collection(db, 'artifacts', appId, 'public', 'data', 'submissions'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id, ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date()
      })).sort((a, b) => b.createdAt - a.createdAt);
      setSubmissions(data);
      setLoading(false);
    }, (error) => {
        console.error("Erro:", error);
        showToast('Erro de conexão', 'error');
    });
    return () => unsubscribe();
  }, [user]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // --- Views ---
  const CandidateView = () => {
    const [formData, setFormData] = useState({ name: '', mediaLink: '' });
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
      e.preventDefault();
      if (!formData.name || !formData.mediaLink) return showToast('Preencha todos os campos', 'error');

      setSubmitting(true);
      try {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'submissions'), {
          ...formData, 
          status: 'pending', 
          observation: '', 
          createdAt: serverTimestamp()
        });
        showToast('Enviado com sucesso!');
        setFormData({ name: '', mediaLink: '' });
      } catch (error) {
        console.error(error);
        showToast('Erro ao enviar', 'error');
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <div className="flex flex-col items-center justify-center pt-10 pb-20 px-4 animate-in fade-in duration-500">
        {/* Hero Section Simplificada */}
        <div className="text-center max-w-2xl mb-10">
          <span className="bg-white border border-gray-200 px-4 py-1.5 rounded-full text-xs font-bold text-gray-600 uppercase tracking-wider shadow-sm mb-6 inline-block">
            Processo Seletivo
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight mb-4">
            Faça parte da <span className="text-[#C41818]">maior assessoria</span> de marketing digital
          </h1>
        </div>

        {/* Briefing Card */}
        <div className="w-full max-w-2xl bg-white p-8 rounded-2xl shadow-sm border border-gray-200 mb-8 text-left">
          <div className="flex items-center gap-3 mb-6 border-b border-gray-100 pb-4">
             <div className="p-2 bg-red-50 rounded-lg">
                <FileText className="text-[#C41818]" size={24} />
             </div>
             <div>
                <h2 className="text-xl font-bold text-gray-900">Desafio Técnico</h2>
                <p className="text-sm text-gray-500">Leia atentamente as instruções abaixo</p>
             </div>
          </div>
          
          <div className="space-y-6 text-gray-600 leading-relaxed text-sm md:text-base">
            <p>
              Você foi contratado para fazer materiais visuais de uma campanha de marketing de <strong className="text-gray-900 font-bold bg-yellow-100 px-1">BLACK FRIDAY</strong> para uma loja de games chamada <strong className="text-gray-900">"XPTO games"</strong>.
              O objetivo da campanha é anunciar o produto <strong className="text-gray-900">Playstation 5</strong>.
            </p>
            
            <div className="bg-gray-50 p-5 rounded-xl border border-gray-100">
              <h3 className="font-bold text-gray-900 text-xs uppercase tracking-wider mb-4 flex items-center gap-2">
                <CheckCircle2 size={14} className="text-[#C41818]" /> Entregáveis Obrigatórios:
              </h3>
              <ul className="space-y-3 font-medium text-gray-700">
                <li className="flex items-start gap-2">
                    <span className="bg-white border border-gray-200 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold mt-0.5 text-gray-500">1</span>
                    01 Key Visual (feed e stories)
                </li>
                <li className="flex items-start gap-2">
                    <span className="bg-white border border-gray-200 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold mt-0.5 text-gray-500">2</span>
                    01 Carrossel de 03 páginas
                </li>
                <li className="flex items-start gap-2">
                    <span className="bg-white border border-gray-200 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold mt-0.5 text-gray-500">3</span>
                    01 Vídeo editado explicando seu processo de criação
                </li>
              </ul>
            </div>

            <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg border border-blue-100 text-sm text-blue-800">
              <Clock size={18} className="mt-0.5 flex-shrink-0" />
              <p>
                <span className="font-bold">Prazo:</span> 48 horas. Sinta-se livre para criar o que quiser e como quiser. Surpreenda-nos!
              </p>
            </div>
          </div>
        </div>

        {/* Form Card */}
        <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] border border-gray-100 relative overflow-hidden">
            {/* Detalhe decorativo no topo */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-[#C41818]"></div>
            
            <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
              <div className="mb-2">
                <h3 className="text-xl font-bold text-gray-900">Envio de Material</h3>
                <p className="text-sm text-gray-500">Cole o link do seu Drive com os arquivos.</p>
              </div>

              <Input 
                label="Nome Completo" 
                icon={UserCircle} 
                placeholder="Seu nome" 
                value={formData.name} 
                onChange={e => setFormData({...formData, name: e.target.value})} 
              />
              
              <Input 
                label="Link da Mídia" 
                icon={LinkIcon} 
                placeholder="URL do Drive/Figma/PDF" 
                value={formData.mediaLink} 
                onChange={e => setFormData({...formData, mediaLink: e.target.value})} 
              />
              
              <Button type="submit" className="w-full mt-4 shadow-lg shadow-red-600/20" disabled={submitting}>
                {submitting ? 'Enviando...' : (
                  <>
                    Enviar Material <ArrowRight size={18} />
                  </>
                )}
              </Button>
            </form>
        </div>
      </div>
    );
  };

  const EvaluatorView = () => {
    const [activeTab, setActiveTab] = useState('pending');
    const [editingId, setEditingId] = useState(null);
    const [obsText, setObsText] = useState('');

    const filtered = submissions.filter(s => s.status === activeTab);

    const handleStatus = async (id, status) => {
      try {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'submissions', id), { status });
        showToast(status === 'approved' ? 'Candidato Aprovado' : status === 'rejected' ? 'Candidato Reprovado' : 'Movido para Pendente');
      } catch (err) {
        showToast('Erro ao atualizar', 'error');
      }
    };

    const handleObs = async (id) => {
      try {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'submissions', id), { observation: obsText });
        setEditingId(null);
      } catch (err) {
        showToast('Erro ao salvar obs', 'error');
      }
    };

    const Tab = ({ id, label, count }) => (
      <button 
        onClick={() => setActiveTab(id)}
        className={`pb-3 px-6 text-sm font-bold border-b-2 transition-colors ${
          activeTab === id 
          ? 'border-[#C41818] text-[#C41818]' 
          : 'border-transparent text-gray-500 hover:text-gray-700'
        }`}
      >
        {label} <span className={`ml-1 text-xs px-1.5 py-0.5 rounded-full ${activeTab === id ? 'bg-red-50 text-red-700' : 'bg-gray-100 text-gray-600'}`}>{count}</span>
      </button>
    );

    return (
      <div className="max-w-5xl mx-auto pt-12 px-4 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-10 gap-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Painel de Avaliação</h2>
            <p className="text-gray-500 mt-1">Gerencie e avalie os testes técnicos recebidos.</p>
          </div>
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-gray-200 shadow-sm">
             <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
             <span className="text-xs text-gray-600 font-bold uppercase tracking-wider">Sincronizado</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex mb-8 border-b border-gray-200 overflow-x-auto">
          <Tab id="pending" label="Pendentes" count={submissions.filter(s => s.status === 'pending').length} />
          <Tab id="approved" label="Aprovados" count={submissions.filter(s => s.status === 'approved').length} />
          <Tab id="rejected" label="Reprovados" count={submissions.filter(s => s.status === 'rejected').length} />
        </div>

        <div className="space-y-4 pb-20">
          {filtered.length === 0 && (
            <div className="py-16 text-center bg-white border border-dashed border-gray-300 rounded-xl">
              <div className="mx-auto w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3">
                <Briefcase className="text-gray-400" />
              </div>
              <p className="text-gray-500 font-medium">Nenhum candidato nesta etapa.</p>
            </div>
          )}
          
          {filtered.map(sub => (
            <div key={sub.id} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-all flex flex-col md:flex-row gap-6 group">
              
              {/* Info Principal */}
              <div className="flex-1">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-bold">
                        {sub.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-900 text-lg leading-none">{sub.name}</h3>
                        <span className="text-xs text-gray-400 font-medium">Enviado em {new Date(sub.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  {activeTab !== 'pending' && <StatusTag status={sub.status} />}
                </div>
                
                <div className="flex flex-wrap gap-3 mb-5 pl-[52px]">
                  <a 
                    href={sub.mediaLink} 
                    target="_blank" 
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-50 text-blue-700 text-sm font-medium hover:bg-blue-100 transition-colors"
                  >
                    <LinkIcon size={14} /> 
                    Acessar Drive/Arquivo
                  </a>
                </div>

                {/* Area de Observação */}
                <div className="pl-[52px]">
                    <div className="bg-gray-50 rounded-lg p-3 border border-gray-100 relative">
                    {editingId === sub.id ? (
                        <div className="flex flex-col gap-2">
                        <textarea 
                            className="bg-white border border-gray-200 rounded-md p-2 w-full text-sm text-gray-800 focus:outline-none focus:border-gray-400 resize-none" 
                            rows={2} 
                            autoFocus
                            value={obsText}
                            onChange={e => setObsText(e.target.value)}
                            placeholder="Escreva seu feedback interno..."
                        />
                        <div className="flex justify-end gap-2">
                            <button onClick={() => setEditingId(null)} className="text-xs text-gray-500 hover:text-gray-700 font-medium">Cancelar</button>
                            <button onClick={() => handleObs(sub.id)} className="text-xs text-[#C41818] font-bold">Salvar Nota</button>
                        </div>
                        </div>
                    ) : (
                        <div onClick={() => { setEditingId(sub.id); setObsText(sub.observation || ''); }} className="cursor-pointer group/obs hover:bg-white transition-colors p-1 rounded">
                        <p className={`text-sm flex items-start gap-2 ${sub.observation ? 'text-gray-700' : 'text-gray-400 italic'}`}>
                            <MessageSquare size={14} className="mt-0.5 opacity-50" />
                            {sub.observation || "Adicionar nota interna..."}
                        </p>
                        </div>
                    )}
                    </div>
                </div>
              </div>

              {/* Ações */}
              <div className="flex flex-row md:flex-col gap-2 border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6 items-center justify-center min-w-[140px]">
                {sub.status === 'pending' ? (
                  <>
                    <Button variant="success" className="w-full py-2 text-xs" onClick={() => handleStatus(sub.id, 'approved')}>Aprovar</Button>
                    <Button variant="danger" className="w-full py-2 text-xs" onClick={() => handleStatus(sub.id, 'rejected')}>Reprovar</Button>
                  </>
                ) : (
                   <button onClick={() => handleStatus(sub.id, 'pending')} className="text-xs text-gray-500 hover:text-[#C41818] font-medium underline decoration-gray-300 hover:decoration-[#C41818] transition-all">
                     Reavaliar
                   </button>
                )}
              </div>

            </div>
          ))}
        </div>
      </div>
    );
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-gray-200 border-t-[#C41818] rounded-full animate-spin"></div>
            <span className="text-gray-500 text-xs font-bold uppercase tracking-widest">Carregando</span>
        </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F2F2F2] text-gray-900 font-sans selection:bg-red-100 selection:text-red-900">
      
      {/* Header Light */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          
          {/* Logo / Branding style V4 */}
          <div className="flex items-center gap-2">
            <img 
              src="/logo.webp" 
              alt="Logo V4" 
              className="w-10 h-10 rounded shadow-sm object-contain" 
            />
            <div className="flex flex-col leading-tight">
                <span className="font-bold text-gray-900 tracking-tight">Jasson Oliveira</span>
                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">& Co.</span>
            </div>
          </div>
          
          {/* Toggle Switch Moderno Light */}
          
        </div>
      </header>

      <main className="pb-20">
        {viewMode === 'candidate' ? <CandidateView /> : <EvaluatorView />}
      </main>

      {/* Toast Light */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 duration-300">
          <div className={`px-5 py-4 rounded-lg shadow-xl border text-sm font-bold flex items-center gap-3 ${
            toast.type === 'success' ? 'bg-white border-emerald-100 text-emerald-700' : 'bg-white border-red-100 text-red-700'
          }`}>
            {toast.type === 'success' ? <CheckCircle2 size={18} className="text-emerald-500" /> : <XCircle size={18} className="text-red-500" />}
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
}