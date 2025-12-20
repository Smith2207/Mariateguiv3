import React, { useState, useEffect } from 'react';
import { 
  Book, User, Settings, LogOut, Wifi, WifiOff, 
  Download, Upload, FileText, CheckCircle, 
  MessageSquare, BarChart2, Library, Bell, 
  Menu, X, Save, Clock, Layers, Smartphone, Eye, PlayCircle, Database, Trash2,
  GraduationCap, AlertCircle, Shield, Server, LifeBuoy, HardDrive,
  Edit3, Users, Send, Plus, Search, Radio, Lock, ChevronRight, Key, Calendar,
  MoreVertical, FilePlus, UserPlus, UserMinus, RefreshCw, Phone, Edit, List,
  AlertTriangle, Paperclip, Monitor, ArrowLeft, Video, Globe, Users as GroupIcon, Info,
  Link as LinkIcon, MessageCircle as ChatIcon
} from 'lucide-react';

// --- CONFIGURACIÓN FIREBASE (Simulada para demo) ---
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, addDoc, query, onSnapshot, orderBy, serverTimestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "API_KEY_AQUI",
  authDomain: "tu-proyecto.firebaseapp.com",
  projectId: "tu-proyecto",
  storageBucket: "tu-proyecto.appspot.com",
  messagingSenderId: "00000000000",
  appId: "1:00000000:web:0000000"
};

let app, auth, db;
let firebaseReady = false;
try {
  if (firebaseConfig.apiKey !== "API_KEY_AQUI") {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    firebaseReady = true;
  }
} catch (error) { console.error(error); }

// --- UTILIDADES ---
const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });
};

const triggerRealDownload = (dataUrl, fileName) => {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// --- COMPONENTES AUXILIARES ---

function SectionTitle({children}) { 
  return <div className="px-4 pt-4 pb-2 text-xs font-bold text-slate-500 uppercase tracking-wider">{children}</div>; 
}

function MenuButton({ icon, label, active, onClick }) {
  return (
    <button onClick={onClick} className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${active ? 'bg-red-600 text-white shadow-md' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}>
      {icon}<span>{label}</span>
    </button>
  );
}

function ContentViewer({item, onClose, notify}) { 
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = () => {
    if (item.fileData) {
      setIsDownloading(true);
      setTimeout(() => {
        triggerRealDownload(item.fileData, item.fileName || item.title + ".pdf");
        setIsDownloading(false);
        notify(`Archivo "${item.title}" descargado en tu equipo.`, 'success');
      }, 1000);
    } else {
      notify("Este archivo es de ejemplo y no tiene contenido real.", "error");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><FileText size={20}/></div>
             <div>
               <h3 className="font-bold text-slate-800 text-sm">{item.title}</h3>
               <p className="text-xs text-slate-500">{item.format || 'ARCHIVO'} • Vista Previa</p>
             </div>
          </div>
          <button onClick={onClose}><X size={20} className="text-slate-400 hover:text-red-500"/></button>
        </div>
        <div className="p-12 bg-slate-100 flex flex-col items-center justify-center min-h-[300px] text-slate-400">
           {item.format === 'VIDEO' ? <PlayCircle size={64} className="mb-4 opacity-50"/> : <Monitor size={48} className="mb-4 opacity-50"/>}
           <p className="text-sm font-medium">
             {item.fileData ? "Archivo listo para descargar" : "Visualizador de ejemplo"}
           </p>
           {item.fileName && <p className="text-xs mt-2 bg-white px-2 py-1 rounded border">{item.fileName}</p>}
        </div>
        <div className="px-6 py-4 bg-white border-t border-slate-100 flex justify-end gap-3">
             <button onClick={onClose} className="px-4 py-2 text-slate-600 text-sm font-medium hover:bg-slate-50 rounded-lg">Cerrar</button>
             {item.fileData && (
               <button onClick={handleDownload} disabled={isDownloading} className="px-5 py-2 bg-slate-900 text-white text-sm font-bold rounded-lg flex items-center gap-2 hover:bg-slate-800">
                 {isDownloading ? <RefreshCw size={16} className="animate-spin"/> : <Download size={16}/>}
                 {isDownloading ? 'Guardando...' : 'Descargar Archivo'}
               </button>
             )}
        </div>
      </div>
    </div>
  );
}

// --- DATOS INICIALES ---
const DEFAULT_DATA = {
  users: [
    { id: 1, name: 'Brahyan Fernandez Romero', role: 'Estudiante', email: 'alumno@mariategui.edu.pe', status: 'Activo', grade: '4to Sec' }, // Sin sección, solo grado
    { id: 2, name: 'Prof. Juan Mamani', role: 'Docente', email: 'docente@mariategui.edu.pe', status: 'Activo' },
    { id: 3, name: 'Admin General', role: 'Administrador', email: 'admin@mariategui.edu.pe', status: 'Activo' },
    { id: 4, name: 'Prof. Ana Torres', role: 'Docente', email: 'ana@mariategui.edu.pe', status: 'Activo' },
    { id: 5, name: 'Maria Lopez', role: 'Estudiante', email: 'maria@mariategui.edu.pe', status: 'Activo', grade: '4to Sec' },
    { id: 6, name: 'Carlos Diaz', role: 'Estudiante', email: 'carlos@mariategui.edu.pe', status: 'Activo', grade: '5to Sec' }
  ],
  courses: [
    { 
      id: 101, 
      name: 'RAZONAMIENTO MATEMÁTICO', 
      grade: '4to Sec', 
      section: 'A', 
      teacherId: 2, 
      studentIds: [1, 5],
      description: 'Curso orientado a desarrollar habilidades lógicas.',
      year: '2024'
    },
    { 
      id: 102, 
      name: 'RAZONAMIENTO VERBAL', 
      grade: '4to Sec', 
      section: 'A', 
      teacherId: 4, 
      studentIds: [1],
      description: 'Asignatura enfocada en mejorar la comprensión lectora.',
      year: '2024'
    }
  ],
  units: [
    { id: 'u1', courseId: 101, title: 'Bimestre I: Lógica Proposicional', objectives: 'Comprender los conectores lógicos.', activities: 'Resolver guía de ejercicios N°1.' }
  ],
  assignments: [
    { id: 501, courseId: 101, title: 'Práctica de Sucesiones', type: 'Tarea', deadline: '2024-11-20', status: 'published', description: 'Resolver los ejercicios pares.', fileName: 'guia_base.pdf', fileData: null },
  ],
  submissions: [],
  grades: [],
  materials: [ 
    { id: 'm1', courseId: 101, title: 'Guía de Sucesiones', category: 'Lecturas', size: '2MB', format: 'PDF', fileName: 'guia.pdf', fileData: null },
  ],
  calendarEvents: [],
  groups: [],
  meetings: [],
  // AGREGADO: Inicializamos privateMessages para evitar errores
  privateMessages: []
};

// --- COMPONENTE PRINCIPAL ---

export default function MariateguiApp() {
  const [user, setUser] = useState(null); 
  const [appUser, setAppUser] = useState(null); 
  const [isOnline, setIsOnline] = useState(true); 
  const [activeTab, setActiveTab] = useState('courses');
  const [selectedCourseId, setSelectedCourseId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [offlineQueue, setOfflineQueue] = useState([]); 
  const [notifications, setNotifications] = useState([]); 
  const [viewingItem, setViewingItem] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
   
  // Estado para indicar si estamos "impersonando" a un usuario
  const [isImpersonating, setIsImpersonating] = useState(false);

  const [globalData, setGlobalData] = useState(() => {
    const saved = localStorage.getItem('mariategui_v33_admin_final_db');
    return saved ? JSON.parse(saved) : DEFAULT_DATA;
  });

  useEffect(() => { localStorage.setItem('mariategui_v33_admin_final_db', JSON.stringify(globalData)); }, [globalData]);

  useEffect(() => {
    if (!firebaseReady) return;
    signInAnonymously(auth).catch(console.error);
    return onAuthStateChanged(auth, setUser);
  }, []);

  useEffect(() => {
    if (isOnline && offlineQueue.length > 0 && appUser) {
      const timer = setTimeout(() => {
        addNotification(`Sincronización Exitosa: ${offlineQueue.length} cambios aplicados.`, 'success');
        setOfflineQueue([]);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isOnline, offlineQueue, appUser]);

  const addNotification = (msg, type = 'info') => {
    setNotifications(prev => [{id: Date.now(), text: msg, type}, ...prev]);
    setShowNotifications(true);
    setTimeout(() => setShowNotifications(false), 4000);
  };

  const sendSMSAlert = (recipient, message) => {
    const log = `[SMS/WhatsApp] a ${recipient}: "${message}"`;
    setNotifications(prev => [{ id: Date.now(), text: log, type: 'sms' }, ...prev]);
  };

  const handleAppLogin = (role, email) => {
    let foundUser = globalData.users.find(u => 
      (role === 'student' && u.role === 'Estudiante') ||
      (role === 'teacher' && u.role === 'Docente') ||
      (role === 'admin' && u.role === 'Administrador')
    );
    if (role === 'student') foundUser = globalData.users.find(u => u.name.includes('Brahyan')) || foundUser;

    setAppUser(foundUser || { name: 'Usuario', role: 'Estudiante', id: 0 });
    
    if (role === 'admin') setActiveTab('manage_courses');
    else setActiveTab('courses'); 
    
    setSelectedCourseId(null);
    setIsImpersonating(false);
  };

  const handleImpersonate = (userId) => {
    const targetUser = globalData.users.find(u => u.id === userId);
    if (targetUser) {
      setAppUser(targetUser);
      setIsImpersonating(true);
      setActiveTab('courses');
      setSelectedCourseId(null);
      addNotification(`Ahora estás viendo el sistema como: ${targetUser.name}`, 'warning');
    }
  };

  const handleExitImpersonation = () => {
    const adminUser = globalData.users.find(u => u.role === 'Administrador');
    setAppUser(adminUser);
    setIsImpersonating(false);
    setActiveTab('manage_users');
    addNotification('Has vuelto a tu sesión de Administrador.');
  };


  // --- ACTIONS ---
  const addUnit = (unit) => {
    setGlobalData(prev => ({ ...prev, units: [...prev.units, { ...unit, id: Date.now() }] }));
    addNotification('Unidad agregada correctamente.');
  };

  const teacherAddAssignment = (data) => {
    setGlobalData(prev => ({ ...prev, assignments: [...prev.assignments, { ...data, id: Date.now(), status: 'published' }] }));
    const course = globalData.courses.find(c => c.id === data.courseId);
    if(course) {
      const students = globalData.users.filter(u => course.studentIds.includes(u.id));
      students.forEach(s => sendSMSAlert(s.name, `Nueva ${data.type} en ${course.name}: ${data.title}`));
    }
    addNotification('Actividad publicada.');
  };

  const teacherAddMaterial = (data) => {
    setGlobalData(prev => ({ ...prev, materials: [...prev.materials, { ...data, id: Date.now() }] }));
    addNotification('Material subido.');
  };

  const addCalendarEvent = (event) => {
    setGlobalData(prev => ({ ...prev, calendarEvents: [...prev.calendarEvents, { ...event, id: Date.now() }] }));
    addNotification('Evento agregado.');
  };

  const addMeeting = (meeting) => {
    setGlobalData(prev => ({ ...prev, meetings: [...prev.meetings, { ...meeting, id: Date.now() }] }));
    addNotification('Clase programada.');
  };

  const teacherGradeSubmission = (assignmentId, studentId, score, feedback) => {
    const newGrade = { assignmentId, studentId, score, feedback, date: new Date().toLocaleDateString() };
    setGlobalData(prev => {
      const filtered = prev.grades.filter(g => !(g.assignmentId === assignmentId && g.studentId === studentId));
      return { ...prev, grades: [...filtered, newGrade] };
    });
    const student = globalData.users.find(u => u.id === parseInt(studentId));
    if (student) sendSMSAlert(student.name, `Nota publicada: Tienes un ${score}.`);
    addNotification('Nota guardada.');
  };

  const studentSubmitAssignment = (assignmentId, studentId, fileData) => {
    const newSubmission = { 
      assignmentId, 
      studentId, 
      fileName: fileData.name, 
      fileData: fileData.data, 
      date: new Date().toLocaleString() 
    };
    setGlobalData(prev => ({ ...prev, submissions: [...prev.submissions, newSubmission] }));
    addNotification('Tarea entregada con archivo adjunto.');
  };

  const createGroup = (groupData) => {
    setGlobalData(prev => ({ ...prev, groups: [...prev.groups, { ...groupData, id: Date.now(), members: [] }] }));
    addNotification('Grupo creado.');
  };

  const manageGroupMembers = (groupId, studentId, action) => {
    setGlobalData(prev => {
      const group = prev.groups.find(g => g.id === groupId);
      let members = [...group.members];
      if (action === 'add' && !members.includes(studentId)) members.push(studentId);
      if (action === 'remove') members = members.filter(id => id !== studentId);
      return { ...prev, groups: prev.groups.map(g => g.id === groupId ? { ...g, members } : g) };
    });
  };

  const updateCourseInfo = (courseId, newDesc) => {
    setGlobalData(prev => ({ ...prev, courses: prev.courses.map(c => c.id === courseId ? { ...c, description: newDesc } : c) }));
    addNotification('Información actualizada.');
  };

  // --- ACTIONS (DELETE - REALES) ---
  const deleteMaterial = (id) => {
    setGlobalData(prev => ({ ...prev, materials: prev.materials.filter(m => m.id !== id) }));
    addNotification('Material eliminado permanentemente.', 'error');
  };

  const deleteAssignment = (id) => {
    setGlobalData(prev => ({ ...prev, assignments: prev.assignments.filter(a => a.id !== id) }));
    addNotification('Actividad eliminada permanentemente.', 'error');
  };

  const deleteSubmission = (assignmentId, studentId) => {
    setGlobalData(prev => ({
       ...prev,
       submissions: prev.submissions.filter(s => !(s.assignmentId === assignmentId && s.studentId === studentId))
    }));
    addNotification('Entrega del estudiante eliminada.', 'error');
  };

  // --- ACTION FALTANTE: MENSAJERÍA PRIVADA ---
  const sendPrivateMessage = (courseId, senderId, receiverId, text) => {
    if (!text.trim()) return;
    const newMessage = {
      id: Date.now(),
      courseId,
      senderId,
      receiverId,
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setGlobalData(prev => ({
      ...prev,
      privateMessages: [...(prev.privateMessages || []), newMessage]
    }));
  };


  // Admin Actions
  const adminAddCourse = (d) => { setGlobalData(prev => ({ ...prev, courses: [...prev.courses, { ...d, id: Date.now(), studentIds: [] }] })); addNotification('Curso creado.'); };
  const adminUpdateCourse = (d) => { setGlobalData(prev => ({ ...prev, courses: prev.courses.map(c => c.id === d.id ? d : c) })); addNotification('Curso actualizado.'); };
  const adminAddUser = (d) => { setGlobalData(prev => ({ ...prev, users: [...prev.users, { ...d, id: Date.now(), status: 'Activo' }] })); sendSMSAlert(d.name, 'Cuenta creada.'); };
  
  const adminDeleteUser = (id) => {
     setGlobalData(prev => ({ ...prev, users: prev.users.filter(u => u.id !== id) }));
     addNotification('Usuario eliminado del sistema.', 'error');
  };

  const adminDeleteCourse = (id) => {
     setGlobalData(prev => ({ ...prev, courses: prev.courses.filter(c => c.id !== id) }));
     addNotification('Curso eliminado.', 'error');
  };

  const adminManageEnrollment = (cid, sid, act) => {
    setGlobalData(prev => {
      const c = prev.courses.find(x => x.id === cid);
      let ids = [...c.studentIds];
      if(act === 'add' && !ids.includes(sid)) ids.push(sid);
      if(act === 'remove') ids = ids.filter(x => x !== sid);
      return { ...prev, courses: prev.courses.map(x => x.id === cid ? { ...x, studentIds: ids } : x) };
    });
    addNotification(act === 'add' ? 'Alumno matriculado.' : 'Alumno retirado.');
  };

  if (!appUser) return <LoginScreen onLogin={handleAppLogin} />;

  return (
    <div className="flex h-screen bg-slate-100 font-sans text-slate-800 relative overflow-hidden">
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 text-white transition-transform duration-300 shadow-xl ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 flex flex-col`}>
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center gap-2 mb-1"><Book className="text-red-500" /> <span className="font-bold text-lg">Mariátegui</span></div>
          <p className="text-xs text-slate-400">Aula Virtual v18.0</p>
        </div>

        <nav className="p-4 space-y-2 overflow-y-auto flex-1">
          {isImpersonating && (
             <div className="mb-4 bg-amber-500 rounded p-2 text-center text-xs font-bold text-white shadow-md animate-pulse">
                VIENDO COMO: {appUser.name}
             </div>
          )}

          {(appUser.role !== 'Administrador' || isImpersonating) && (
             <>
               <div className="text-xs font-bold text-slate-500 uppercase tracking-wider px-4 mb-2">Académico</div>
               <MenuButton icon={<Book/>} label="Mis Cursos" active={activeTab === 'courses' && !selectedCourseId} onClick={() => {setActiveTab('courses'); setSelectedCourseId(null)}} />
             </>
          )}

          {selectedCourseId && (
            <div className="mt-4 bg-slate-800 rounded-lg p-3 border border-slate-700 mx-2 animate-in slide-in-from-left">
              <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">Curso Activo</p>
              <p className="text-sm font-bold text-white leading-tight">{globalData.courses.find(c=>c.id===selectedCourseId)?.name}</p>
              <button onClick={() => setSelectedCourseId(null)} className="text-xs text-blue-400 mt-2 hover:underline flex items-center gap-1"><ArrowLeft size={10}/> Volver a lista</button>
            </div>
          )}

          {appUser.role === 'Administrador' && !isImpersonating && (
            <>
              <SectionTitle>Gestión General</SectionTitle>
              <MenuButton icon={<Settings/>} label="Matrícula y Cursos" active={activeTab === 'manage_courses'} onClick={() => { setActiveTab('manage_courses'); setSelectedCourseId(null); }} />
              <MenuButton icon={<Users/>} label="Gestión Usuarios" active={activeTab === 'manage_users'} onClick={() => { setActiveTab('manage_users'); setSelectedCourseId(null); }} />
              
              <SectionTitle>Sistema</SectionTitle>
              <MenuButton icon={<List/>} label="Reportes" active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} />
            </>
          )}
        </nav>

        <div className="p-4 bg-slate-800 border-t border-slate-700">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center font-bold text-sm text-white">{appUser.name.charAt(0)}</div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate text-white">{appUser.name}</p>
              <p className="text-xs text-slate-400 capitalize">{appUser.role}</p>
            </div>
          </div>
          {isImpersonating ? (
             <button onClick={handleExitImpersonation} className="w-full bg-amber-600 hover:bg-amber-700 text-white rounded py-2 text-xs font-bold transition-colors flex items-center justify-center gap-2">
               <LogOut size={14}/> Salir de Vista
             </button>
          ) : (
             <button onClick={() => setAppUser(null)} className="w-full flex items-center gap-2 text-red-300 text-xs hover:text-white transition-colors"><LogOut size={14} /> Cerrar Sesión</button>
          )}
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shadow-sm z-10">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-slate-600"><Menu /></button>
          
          <div className="flex items-center gap-4">
             {isImpersonating && (
                <div className="bg-amber-100 text-amber-800 px-3 py-1 rounded text-xs font-bold border border-amber-200 flex items-center gap-2">
                   <Eye size={14}/> Estás viendo el sistema como: {appUser.role}
                </div>
             )}
             <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg">
               <button onClick={() => setIsOnline(true)} className={`flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold transition-colors ${isOnline ? 'bg-green-100 text-green-700 shadow-sm' : 'text-slate-500'}`}><Wifi size={14} /> ONLINE</button>
               <button onClick={() => setIsOnline(false)} className={`flex items-center gap-2 px-3 py-1 rounded-md text-xs font-bold transition-colors ${!isOnline ? 'bg-red-100 text-red-700 shadow-sm' : 'text-slate-500'}`}><WifiOff size={14} /> OFFLINE</button>
             </div>
          </div>

          <div className="relative">
            <button onClick={() => setShowNotifications(!showNotifications)} className="relative p-2 hover:bg-slate-100 rounded-full transition-colors">
              <Bell className={showNotifications ? 'text-slate-800' : 'text-slate-500'} />
              {notifications.length > 0 && <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>}
            </button>
            {showNotifications && (
              <div className="absolute right-0 top-12 w-80 bg-white shadow-2xl rounded-xl border border-slate-200 z-50 overflow-hidden">
                <div className="p-3 border-b border-slate-100 bg-slate-50 flex justify-between items-center"><h3 className="text-sm font-bold text-slate-700">Notificaciones</h3><button onClick={() => setNotifications([])} className="text-xs text-red-500">Limpiar</button></div>
                <div className="max-h-64 overflow-y-auto p-2">
                  {notifications.length === 0 ? <p className="text-xs text-center text-slate-400 py-4">Sin notificaciones</p> : 
                    notifications.map(n => (
                      <div key={n.id} className={`p-3 mb-2 rounded-lg text-sm border ${n.type === 'sms' ? 'bg-indigo-50 border-indigo-200' : 'bg-white'}`}>
                        <p className="font-medium text-slate-800 text-xs">{n.text}</p>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-auto p-4 md:p-8 bg-slate-50 relative">
          
          {/* LISTA DE CURSOS (HOME) */}
          {activeTab === 'courses' && !selectedCourseId && (
            <CoursesList 
              user={appUser} 
              globalData={globalData} 
              onSelect={id => { setSelectedCourseId(id); setActiveTab('course_detail'); }} 
            />
          )}

          {/* DETALLE DEL CURSO (UNIFICADO) */}
          {activeTab === 'course_detail' && selectedCourseId && (
            <CourseDetailUnified 
              courseId={selectedCourseId}
              user={appUser}
              globalData={globalData}
              actions={{
                addAssignment: teacherAddAssignment,
                addMaterial: teacherAddMaterial,
                deleteMaterial: deleteMaterial,
                deleteAssignment: deleteAssignment,
                deleteSubmission: deleteSubmission,
                submitAssignment: studentSubmitAssignment,
                gradeSubmission: teacherGradeSubmission,
                createGroup,
                manageGroupMembers,
                updateCourseInfo,
                addUnit,
                addCalendarEvent,
                addMeeting,
                setViewingItem,
                notify: addNotification,
                addToQueue: setOfflineQueue,
                isOnline,
                // Pasamos la función de mensajería
                sendPrivateMessage
              }}
              onBack={() => { setSelectedCourseId(null); setActiveTab('courses'); }}
            />
          )}

          {/* ADMIN MANAGEMENT */}
          {appUser.role === 'Administrador' && !isImpersonating && (
            <>
              {activeTab === 'manage_courses' && <AdminCourseManagement globalData={globalData} onUpdateCourse={adminUpdateCourse} onAddCourse={adminAddCourse} onManageEnrollment={adminManageEnrollment} onDeleteCourse={adminDeleteCourse} />}
              {activeTab === 'manage_users' && <AdminUserManagement globalData={globalData} onAddUser={adminAddUser} onDeleteUser={adminDeleteUser} onImpersonate={handleImpersonate} />}
              {activeTab === 'reports' && <AdminReports globalData={globalData} />}
            </>
          )}

        </div>
      </main>
      {viewingItem && <ContentViewer item={viewingItem} onClose={() => setViewingItem(null)} notify={addNotification} />}
    </div>
  );
}

// --- VISTAS UNIFICADAS ---

function CoursesList({ user, globalData, onSelect }) {
  // Docente y Alumno ven SUS cursos. Admin ve TODOS si está impersonando o en su gestión
  const coursesToShow = user.role === 'Administrador' ? [] : globalData.courses.filter(c => 
    user.role === 'Estudiante' ? c.studentIds.includes(user.id) : 
    user.role === 'Docente' ? c.teacherId === user.id : false 
  );

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Mis Cursos Asignados</h2>
      
      {coursesToShow.length === 0 ? <p className="text-slate-500 text-center py-12">No hay cursos disponibles para este usuario.</p> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {coursesToShow.map(course => {
            const teacher = globalData.users.find(u => u.id === course.teacherId);
            return (
              <div key={course.id} onClick={() => onSelect(course.id)} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-lg transition-all cursor-pointer group flex flex-col h-full">
                <div className="h-24 bg-gradient-to-r from-slate-800 to-slate-900 flex items-center justify-center group-hover:from-slate-700 group-hover:to-slate-800 transition-colors">
                  <Book className="text-white/20 w-10 h-10 group-hover:scale-110 transition-transform" />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-bold text-lg text-slate-800 mb-4 line-clamp-2 leading-tight">{course.name}</h3>
                  <div className="space-y-2">
                    <div className="flex gap-2">
                        <span className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-md text-xs font-bold border border-blue-100 flex-1 text-center">
                           {course.grade}
                        </span>
                        <span className="px-3 py-1.5 bg-purple-50 text-purple-700 rounded-md text-xs font-bold border border-purple-100 flex-1 text-center">
                           Sec. {course.section}
                        </span>
                    </div>
                    {/* Alumno ve Docente. Docente ve nada. */}
                    {user.role === 'Estudiante' && teacher && (
                        <div className="px-3 py-1.5 bg-amber-50 text-amber-700 rounded-md text-xs font-bold border border-amber-100 flex items-center gap-2">
                          <User size={14} className="shrink-0"/> <span className="truncate">{teacher.name}</span>
                        </div>
                    )}
                  </div>
                  <div className="mt-auto pt-4 flex justify-end">
                      <span className="text-xs font-bold text-red-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                        Ingresar <ChevronRight size={14}/>
                      </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CourseDetailUnified({ courseId, user, globalData, actions, onBack }) {
  const [tab, setTab] = useState('materials');
  const course = globalData.courses.find(c => c.id === courseId);
  const teacher = globalData.users.find(u => u.id === course.teacherId);
  
  const units = globalData.units?.filter(u => u.courseId === courseId) || [];
  const materials = globalData.materials.filter(m => parseInt(m.courseId) === courseId);
  const assignments = globalData.assignments.filter(a => parseInt(a.courseId) === courseId);
  const calendarEvents = globalData.calendarEvents?.filter(e => e.courseId === courseId) || [];
  const groups = globalData.groups?.filter(g => g.courseId === courseId) || [];
  const meetings = globalData.meetings?.filter(m => m.courseId === courseId) || [];
  const enrolledStudents = globalData.users.filter(u => course.studentIds.includes(u.id));

  // --- ESTADOS LOCALES PARA CHAT ---
  const [chatPartnerId, setChatPartnerId] = useState(user.role === 'Estudiante' ? course.teacherId : null);
  // AGREGADO: Estado chatInput que faltaba y causaba error al escribir
  const [chatInput, setChatInput] = useState('');

  const messages = globalData.privateMessages?.filter(m => 
    m.courseId === courseId && 
    ((m.senderId === user.id && m.receiverId === chatPartnerId) || (m.senderId === chatPartnerId && m.receiverId === user.id))
  ) || [];

  const [newMatTitle, setNewMatTitle] = useState('');
  const [newAssignTitle, setNewAssignTitle] = useState('');
  const [assignType, setAssignType] = useState('Tarea');
  const [gradeInputs, setGradeInputs] = useState({});
  const [editDesc, setEditDesc] = useState(course?.description || '');
  
  const [newUnitTitle, setNewUnitTitle] = useState('');
  const [newUnitObj, setNewUnitObj] = useState('');
  const [newUnitAct, setNewUnitAct] = useState('');
  const [newEventDate, setNewEventDate] = useState('');
  const [newMeetTitle, setNewMeetTitle] = useState('');
  const [newMeetDate, setNewMeetDate] = useState('');
  const [newMeetLink, setNewMeetLink] = useState('');
  const [assignmentFile, setAssignmentFile] = useState(null);
  const [materialFile, setMaterialFile] = useState(null);
  const [newGroupName, setNewGroupName] = useState('');

  // Determine permissions based on Role
  const canEdit = user.role === 'Docente' || user.role === 'Administrador';

  const handleFileSelect = async (e, setter) => {
    const file = e.target.files[0];
    if(!file) return;
    try {
      const base64 = await fileToBase64(file);
      setter({ name: file.name, data: base64, type: file.type });
    } catch(err) { console.error(err); }
  }

  if (!course) return <div>Curso no encontrado</div>;

  const tabs = [
    { id: 'info', label: 'Info', icon: <Info size={14}/> },
    { id: 'content', label: 'Contenidos', icon: <List size={14}/> },
    { id: 'materials', label: 'Lecturas', icon: <Library size={14}/> },
    { id: 'assignments', label: 'Tareas/Exámenes', icon: <Edit3 size={14}/> },
    { id: 'calendar', label: 'Calendario', icon: <Calendar size={14}/> },
    { id: 'grades', label: 'Calificaciones', icon: <GraduationCap size={14}/> },
    { id: 'chat', label: 'Mensajería', icon: <ChatIcon size={14}/> },
    { id: 'groups', label: 'Grupos', icon: <GroupIcon size={14}/> },
    { id: 'meet', label: 'Clases Virtuales', icon: <Video size={14}/> },
  ];

  return (
    <div className="space-y-6 animate-in slide-in-from-right duration-300">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
         <div>
            <button onClick={onBack} className="text-slate-400 hover:text-slate-600 flex items-center gap-1 text-sm mb-2 font-bold"><ArrowLeft size={16}/> Volver a Mis Cursos</button>
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
               <Book className="text-red-500"/> {course.name} 
               {user.role === 'Administrador' && <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded ml-2">Vista Admin</span>}
            </h2>
            <p className="text-slate-500 text-sm ml-8">{course.grade} "{course.section}"</p>
         </div>
         <div className="flex bg-slate-100 p-1 rounded-lg overflow-x-auto w-full md:w-auto">
            {tabs.map(t => (
               <button key={t.id} onClick={() => setTab(t.id)} className={`px-3 py-2 rounded-md text-sm font-bold transition-all flex items-center gap-2 whitespace-nowrap ${tab === t.id ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                 {t.icon} {t.label}
               </button>
            ))}
         </div>
      </div>

      {/* 1. INFORMACIÓN GENERAL */}
      {tab === 'info' && (
        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-4 border-b pb-2">Información General del Curso</h3>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div><span className="text-xs font-bold text-slate-400 uppercase">Asignatura</span><p className="font-medium">{course.name}</p></div>
              <div><span className="text-xs font-bold text-slate-400 uppercase">Docente Responsable</span><p className="font-medium">{teacher ? teacher.name : 'No asignado'}</p></div>
              <div><span className="text-xs font-bold text-slate-400 uppercase">Grado y Sección</span><p className="font-medium">{course.grade} - {course.section}</p></div>
            </div>
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase">Descripción</span>
              {canEdit ? (
                <div className="mt-2">
                   <textarea className="w-full border p-2 rounded text-sm" value={editDesc} onChange={e => setEditDesc(e.target.value)} rows={4}></textarea>
                   <button onClick={() => actions.updateCourseInfo(courseId, editDesc)} className="text-xs bg-slate-900 text-white px-3 py-1 rounded mt-1">Guardar Cambios</button>
                </div>
              ) : (
                <p className="text-sm text-slate-600 mt-1 leading-relaxed">{course.description || 'Sin descripción.'}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. CONTENIDOS */}
      {tab === 'content' && (
        <div className="space-y-6">
          {canEdit && (
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
               <h4 className="text-sm font-bold text-slate-700 mb-2">AGREGAR UNIDAD / TEMA</h4>
               <input className="w-full border p-2 rounded mb-2 text-sm" placeholder="Título de la Unidad" value={newUnitTitle} onChange={e=>setNewUnitTitle(e.target.value)}/>
               <input className="w-full border p-2 rounded mb-2 text-sm" placeholder="Objetivos" value={newUnitObj} onChange={e=>setNewUnitObj(e.target.value)}/>
               <input className="w-full border p-2 rounded mb-2 text-sm" placeholder="Actividades Sugeridas" value={newUnitAct} onChange={e=>setNewUnitAct(e.target.value)}/>
               <button onClick={() => { actions.addUnit({courseId, title: newUnitTitle, objectives: newUnitObj, activities: newUnitAct}); setNewUnitTitle(''); setNewUnitObj(''); setNewUnitAct(''); }} className="bg-slate-900 text-white px-4 py-2 rounded text-xs font-bold">Agregar Contenido</button>
            </div>
          )}
          {units.length === 0 ? <p className="text-slate-400 text-center py-8">No hay contenidos configurados.</p> : 
            units.map(u => (
              <div key={u.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <h4 className="font-bold text-lg text-slate-800 mb-2">{u.title}</h4>
                <div className="space-y-2 text-sm text-slate-600 bg-slate-50 p-3 rounded">
                  <p><strong>Objetivos de Aprendizaje:</strong> {u.objectives}</p>
                  <p><strong>Actividades:</strong> {u.activities}</p>
                </div>
              </div>
            ))
          }
        </div>
      )}

      {/* 3. LECTURAS */}
      {tab === 'materials' && (
        <div className="grid gap-6">
           {canEdit && (
             <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex flex-col sm:flex-row gap-2 items-center">
                <input className="flex-1 border p-2 rounded text-sm w-full" placeholder="Título lectura/material..." value={newMatTitle} onChange={e => setNewMatTitle(e.target.value)} />
                <div className="relative overflow-hidden inline-block">
                     <button className="border border-blue-300 bg-white text-blue-600 px-3 py-2 rounded text-xs font-bold hover:bg-blue-50 flex items-center gap-1"><Paperclip size={14}/> {materialFile ? materialFile.name : 'Adjuntar'}</button>
                     <input type="file" className="absolute top-0 left-0 opacity-0 cursor-pointer w-full h-full" onChange={(e) => handleFileSelect(e, setMaterialFile)}/>
                  </div>
                <button onClick={() => { if(!materialFile) return actions.notify('Seleccione archivo', 'error'); actions.addMaterial({title: newMatTitle, courseId, format: 'PDF', category: 'Lecturas', fileName: materialFile.name, fileData: materialFile.data}); setNewMatTitle(''); setMaterialFile(null); }} className="bg-blue-600 text-white px-4 py-2 rounded font-bold text-sm w-full sm:w-auto">Subir</button>
             </div>
           )}
           <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {materials.map(m => (
                 <div key={m.id} onClick={() => actions.setViewingItem(m)} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm cursor-pointer hover:border-blue-400 transition-all group relative">
                    {canEdit && <button className="absolute top-2 right-2 text-red-400 hover:text-red-600 p-1" onClick={(e) => { e.stopPropagation(); actions.deleteMaterial(m.id); }}><Trash2 size={16}/></button>}
                    <div className="flex items-center gap-3">
                       <div className="p-3 bg-slate-100 rounded-lg"><FileText className="text-slate-400"/></div>
                       <div>
                          <h4 className="font-bold text-slate-800 text-sm">{m.title}</h4>
                          <p className="text-xs text-slate-500">{m.format}</p>
                       </div>
                       <button onClick={(e) => { e.stopPropagation(); actions.setViewingItem(m); }} className="ml-auto text-blue-600 text-xs font-bold border px-2 py-1 rounded hover:bg-blue-50 flex items-center gap-1"><Download size={12}/> Descargar</button>
                    </div>
                 </div>
              ))}
           </div>
        </div>
      )}

      {/* 4. TAREAS Y EXÁMENES */}
      {tab === 'assignments' && (
        <div className="grid gap-6">
           {canEdit && (
             <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 flex flex-col gap-3">
                <p className="text-xs font-bold text-indigo-700">CREAR NUEVA ACTIVIDAD</p>
                <div className="flex flex-col md:flex-row gap-2">
                   <select className="border p-2 rounded text-sm bg-white" value={assignType} onChange={e => setAssignType(e.target.value)}><option>Tarea</option><option>Examen</option></select>
                   <input className="flex-1 border p-2 rounded text-sm bg-white" placeholder="Título actividad..." value={newAssignTitle} onChange={e => setNewAssignTitle(e.target.value)} />
                   <div className="relative overflow-hidden inline-block">
                     <button className="border border-indigo-300 bg-white text-indigo-600 px-3 py-2 rounded text-xs font-bold hover:bg-indigo-50 flex items-center gap-1 h-full"><Paperclip size={14}/> {assignmentFile ? assignmentFile.name : 'Adjuntar'}</button>
                     <input type="file" className="absolute top-0 left-0 opacity-0 cursor-pointer w-full h-full" onChange={(e) => handleFileSelect(e, setAssignmentFile)}/>
                  </div>
                   <button onClick={() => { actions.addAssignment({title: newAssignTitle, type: assignType, courseId, deadline: 'Pronto', description: 'Realizar actividad.', fileName: assignmentFile?.name, fileData: assignmentFile?.data}); setNewAssignTitle(''); setAssignmentFile(null); }} className="bg-indigo-600 text-white px-4 py-2 rounded font-bold text-sm">Publicar</button>
                </div>
             </div>
           )}
           <div className="space-y-3">
              {assignments.map(a => {
                 const submission = globalData.submissions.find(s => s.assignmentId === a.id && s.studentId === user.id);
                 return (
                 <div key={a.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
                    <div>
                       <span className={`text-[10px] font-bold px-2 py-1 rounded mb-1 inline-block ${a.type === 'Examen' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>{a.type}</span>
                       <h4 className="font-bold text-slate-800">{a.title}</h4>
                       <p className="text-xs text-slate-500">Vence: {a.deadline}</p>
                       {a.fileData && <button onClick={() => actions.setViewingItem({title: a.title, format: 'PDF', fileName: a.fileName, fileData: a.fileData})} className="text-xs text-blue-600 hover:underline flex items-center gap-1 mt-1"><Paperclip size={12}/> Ver Adjunto</button>}
                    </div>
                    {user.role === 'Estudiante' && (
                       submission ? <span className="text-green-600 font-bold text-sm"><CheckCircle size={16} className="inline"/> Entregado</span> :
                       <div className="flex items-center gap-2">
                           <div className="relative overflow-hidden inline-block">
                             <button className="bg-slate-900 text-white px-4 py-2 rounded-lg text-xs font-bold cursor-pointer hover:bg-slate-700">Subir</button>
                             <input type="file" className="absolute top-0 left-0 opacity-0 cursor-pointer w-full h-full" onChange={(e) => handleFileSelect(e, (f) => actions.submitAssignment(a.id, user.id, f))}/>
                           </div>
                       </div>
                    )}
                    {canEdit && <button onClick={() => actions.deleteAssignment(a.id)} className="text-red-500 text-xs font-bold border border-red-200 px-2 py-1 rounded hover:bg-red-50">Eliminar</button>}
                 </div>
              )})}
           </div>
        </div>
      )}

      {/* 6. CALENDARIO */}
      {tab === 'calendar' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200">
           <h3 className="font-bold text-lg mb-4">Calendario Académico</h3>
           {canEdit && (
             <div className="flex gap-2 mb-4">
                <input type="date" className="border p-2 rounded text-sm" value={newEventDate} onChange={e => setNewEventDate(e.target.value)}/>
                <input className="border p-2 rounded text-sm flex-1" placeholder="Nombre del evento..." value={newMatTitle} onChange={e => setNewMatTitle(e.target.value)}/>
                <button onClick={() => { actions.addCalendarEvent({courseId, title: newMatTitle, date: newEventDate}); setNewMatTitle(''); setNewEventDate(''); }} className="bg-slate-900 text-white px-4 py-2 rounded text-xs font-bold">Agregar</button>
             </div>
           )}
           <div className="space-y-3">
              {calendarEvents.length === 0 ? <p className="text-slate-400">No hay eventos próximos.</p> :
                 calendarEvents.map(ev => (
                   <div key={ev.id} className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <div className="bg-white border border-slate-200 rounded p-2 text-center min-w-[50px]">
                         <span className="block text-xs text-slate-500 uppercase">{new Date(ev.date).toLocaleString('default', { month: 'short' })}</span>
                         <span className="block text-lg font-bold text-slate-800">{new Date(ev.date).getDate() + 1}</span>
                      </div>
                      <div>
                         <p className="font-bold text-sm text-slate-800">{ev.title}</p>
                         <p className="text-xs text-slate-500">Evento Académico</p>
                      </div>
                   </div>
                 ))
              }
           </div>
        </div>
      )}

      {/* 7. CALIFICACIONES */}
      {tab === 'grades' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
           <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b">
                 <tr>
                    <th className="p-4">{user.role === 'Estudiante' ? 'Actividad' : 'Alumno / Actividad'}</th>
                    {canEdit && <th className="p-4">Entrega</th>}
                    <th className="p-4">Nota</th>
                    <th className="p-4">Comentarios</th>
                    {canEdit && <th className="p-4">Acción</th>}
                 </tr>
              </thead>
              <tbody className="divide-y">
                 {user.role === 'Estudiante' ? (
                    assignments.map(a => {
                       const grade = globalData.grades.find(g => g.assignmentId === a.id && g.studentId === user.id);
                       return <tr key={a.id}><td className="p-4">{a.title}</td><td className="p-4 font-bold">{grade?.score || '-'}</td><td className="p-4 italic">{grade?.feedback || '-'}</td></tr>
                    })
                 ) : (
                    assignments.map(a => {
                       return enrolledStudents.map(s => {
                          const sub = globalData.submissions.find(sub => sub.assignmentId === a.id && sub.studentId === s.id);
                          const grade = globalData.grades.find(g => g.assignmentId === a.id && g.studentId === s.id);
                          return (
                             <tr key={`${a.id}-${s.id}`}>
                                <td className="p-4"><div>{s.name}</div><div className="text-xs text-slate-400">{a.title}</div></td>
                                <td className="p-4">{sub ? (
                                   <div className="flex gap-2 items-center">
                                      <button onClick={() => actions.setViewingItem({title: `Entrega: ${s.name}`, format: 'ARCHIVO', author: s.name, fileData: sub.fileData, fileName: sub.fileName})} className="text-blue-600 text-xs font-bold hover:underline flex items-center gap-1"><Paperclip size={12}/> Ver</button>
                                      {user.role === 'Administrador' && <button onClick={() => actions.deleteSubmission(a.id, s.id)} className="text-red-500 hover:text-red-700 p-1"><Trash2 size={12}/></button>}
                                   </div>
                                ) : <span className="text-red-400 text-xs flex items-center gap-1"><AlertTriangle size={12}/> Sin entrega</span>}</td>
                                <td className="p-4"><input className="border w-12 text-center p-1 rounded" placeholder={grade?.score || '-'} onChange={e => setGradeInputs({...gradeInputs, [`${a.id}-${s.id}-score`]: e.target.value})}/></td>
                                <td className="p-4"><input className="border w-full p-1 rounded" placeholder={grade?.feedback || '...'} onChange={e => setGradeInputs({...gradeInputs, [`${a.id}-${s.id}-feed`]: e.target.value})}/></td>
                                <td className="p-4"><button onClick={() => actions.gradeSubmission(a.id, s.id, gradeInputs[`${a.id}-${s.id}-score`], gradeInputs[`${a.id}-${s.id}-feed`] || '')} className="text-green-600 font-bold hover:bg-green-50 px-2 py-1 rounded">Guardar</button></td>
                             </tr>
                          )
                       })
                    })
                 )}
              </tbody>
           </table>
        </div>
      )}

      {/* 8. CHAT / MENSAJERÍA PRIVADA 1 a 1 */}
      {tab === 'chat' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden flex h-[500px]">
          {/* Sidebar Chat (Solo Docente ve lista) */}
          {canEdit && (
            <div className="w-1/3 border-r border-slate-200 bg-slate-50 overflow-y-auto">
               <div className="p-3 border-b text-xs font-bold text-slate-500">MIS ESTUDIANTES</div>
               {enrolledStudents.map(s => (
                  <div key={s.id} onClick={() => setChatPartnerId(s.id)} className={`p-3 cursor-pointer hover:bg-white border-b border-slate-100 ${chatPartnerId === s.id ? 'bg-white border-l-4 border-l-blue-500' : ''}`}>
                     <p className="text-sm font-bold text-slate-700">{s.name}</p>
                  </div>
               ))}
            </div>
          )}
          
          {/* Area Chat */}
          <div className="flex-1 flex flex-col">
             <div className="p-3 border-b bg-white font-bold text-sm text-slate-700">
               {user.role === 'Estudiante' ? `Chat con Prof. ${teacher?.name}` : chatPartnerId ? `Chat con ${enrolledStudents.find(s=>s.id===chatPartnerId)?.name}` : 'Selecciona un estudiante'}
             </div>
             <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50">
                {user.role === 'Docente' && !chatPartnerId ? (
                   <p className="text-center text-slate-400 mt-10">Selecciona un alumno para iniciar chat privado.</p>
                ) : (
                   messages.length === 0 ? <p className="text-center text-slate-400 mt-10">No hay mensajes aún.</p> :
                   messages.map(msg => (
                    <div key={msg.id} className={`flex flex-col ${msg.senderId === user.id ? 'items-end' : 'items-start'}`}>
                       <div className={`max-w-[80%] p-3 rounded-xl text-sm ${msg.senderId === user.id ? 'bg-blue-600 text-white' : 'bg-white border'}`}>
                         {msg.text}
                       </div>
                       <span className="text-[10px] text-slate-400 mt-1">{msg.time}</span>
                    </div>
                   ))
                )}
             </div>
             <div className="p-4 bg-white border-t flex gap-2">
                <input className="flex-1 border rounded px-3 text-sm" placeholder="Escribe un mensaje..." value={chatInput} onChange={e => setChatInput(e.target.value)} />
                <button onClick={() => { 
                   if(user.role==='Docente' && !chatPartnerId) return;
                   const receiver = user.role === 'Estudiante' ? course.teacherId : chatPartnerId;
                   actions.sendPrivateMessage(courseId, user.id, receiver, chatInput); 
                   setChatInput(''); 
                }} className="bg-slate-900 text-white p-2 rounded"><Send size={18}/></button>
             </div>
          </div>
        </div>
      )}

      {/* 9. GRUPOS */}
      {tab === 'groups' && (
        <div className="grid gap-6">
           {canEdit && (
             <div className="bg-purple-50 p-4 rounded-xl border border-purple-100">
                 <h4 className="text-sm font-bold text-purple-700 mb-2">Crear Nuevo Grupo</h4>
                 <input className="w-full border p-2 rounded text-sm mb-2" placeholder="Nombre del Grupo (ej: Grupo A)" value={actions.newGroupName} onChange={e => actions.setNewGroupName(e.target.value)} />
                 <button onClick={() => { actions.createGroup({name: actions.newGroupName, courseId}); actions.setNewGroupName(''); }} className="bg-purple-600 text-white px-4 py-2 rounded text-xs font-bold">Crear Grupo</button>
             </div>
           )}
           <div className="space-y-4">
              {groups.map(g => (
                 <div key={g.id} className="bg-white p-5 rounded-xl border border-slate-200">
                    <h4 className="font-bold text-lg text-slate-800 mb-2 flex justify-between items-center">
                       <span className="flex items-center gap-2"><GroupIcon className="text-purple-600"/> {g.name}</span>
                       {canEdit && <button className="text-red-500 text-xs border px-2 py-1 rounded">Eliminar</button>}
                    </h4>
                    <div className="flex flex-wrap gap-2 mb-3">
                       {g.members.length === 0 && <span className="text-xs text-slate-400">Sin miembros</span>}
                       {g.members.map((mId, idx) => {
                          const mName = globalData.users.find(u => u.id === mId)?.name;
                          return <span key={idx} className="bg-slate-100 text-slate-700 text-xs px-3 py-1 rounded-full font-medium flex items-center gap-1">{mName} {canEdit && <X size={10} className="cursor-pointer" onClick={() => actions.manageGroupMembers(g.id, mId, 'remove')}/>}</span>
                       })}
                    </div>
                    {canEdit && (
                       <div className="mt-2 border-t pt-2">
                          <p className="text-xs font-bold text-slate-400 mb-1">Agregar Estudiante:</p>
                          <select className="border p-1 rounded text-xs" onChange={(e) => { if(e.target.value) actions.manageGroupMembers(g.id, parseInt(e.target.value), 'add'); }}>
                             <option value="">Seleccionar...</option>
                             {enrolledStudents.filter(s => !g.members.includes(s.id)).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                          </select>
                       </div>
                    )}
                 </div>
              ))}
           </div>
        </div>
      )}

      {/* 10. CLASES VIRTUALES */}
      {tab === 'meet' && (
        <div className="space-y-4">
           {canEdit && (
             <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex gap-2">
                <input className="border p-2 rounded text-sm flex-1" placeholder="Título Clase Virtual" value={newMeetTitle} onChange={e=>setNewMeetTitle(e.target.value)}/>
                <input className="border p-2 rounded text-sm flex-1" placeholder="Enlace (Google Meet/Zoom)" value={newMeetLink} onChange={e=>setNewMeetLink(e.target.value)}/>
                <input type="datetime-local" className="border p-2 rounded text-sm" value={newMeetDate} onChange={e=>setNewMeetDate(e.target.value)}/>
                <button onClick={() => { actions.addMeeting({courseId, title: newMeetTitle, link: newMeetLink, date: newMeetDate}); setNewMeetTitle(''); }} className="bg-blue-600 text-white px-4 py-2 rounded text-xs font-bold">Programar</button>
             </div>
           )}
           {meetings.map(m => (
             <div key={m.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center">
                <div>
                   <h4 className="font-bold text-lg text-slate-800 flex items-center gap-2"><Video className="text-red-500"/> {m.title}</h4>
                   <p className="text-sm text-slate-500">{m.date}</p>
                </div>
                <button onClick={() => window.open(m.link, '_blank')} className="bg-blue-600 text-white px-5 py-2 rounded-lg font-bold text-sm hover:bg-blue-700 transition-colors">Unirse a la Clase</button>
             </div>
           ))}
           {meetings.length === 0 && <p className="text-slate-400 text-center py-8">No hay clases virtuales programadas.</p>}
        </div>
      )}
      
    </div>
  );
}

// ... (LoginScreen y Admin Components se mantienen igual para asegurar funcionamiento) ...
// --- VISTAS ESPECÍFICAS (LOGIN) ---

function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [imgError, setImgError] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password !== '123') { setError('Contraseña incorrecta'); return; }
    const input = email.toLowerCase();
    if (input.includes('admin')) onLogin('admin', email);
    else if (input.includes('docente')) onLogin('teacher', email);
    else if (input.includes('alumno')) onLogin('student', email);
    else setError('Usuario no reconocido.');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <div className="w-full lg:w-5/12 flex items-center justify-center p-6 bg-white order-1 shadow-2xl z-10">
        <div className="w-full max-w-sm space-y-6"> 
          <div className="flex flex-col items-center text-center">
            <div className="w-24 h-24 mb-4 relative flex items-center justify-center">
               <div className="absolute inset-0 bg-red-700 rounded-full blur-xl opacity-20"></div>
               {!imgError ? (
                 <img src="/logo01.png" onError={() => setImgError(true)} alt="Insignia" className="w-full h-full object-contain relative z-10 drop-shadow-md" />
               ) : (
                 <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center z-10 text-white shadow-lg"><Book size={40} /></div>
               )}
            </div>
            <h1 className="text-2xl font-bold text-slate-800 uppercase tracking-wide">Aula Virtual</h1>
            <h2 className="text-lg font-serif text-slate-600 mt-1">"Mariátegui Digital"</h2>
            <div className="w-12 h-1 bg-red-600 mt-3 rounded-full"></div>
          </div>
          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="space-y-4">
              <input type="text" className="block w-full px-4 py-3 border border-slate-300 rounded-lg outline-none text-sm" placeholder="Usuario (ej: alumno)" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <input type="password" className="block w-full px-4 py-3 border border-slate-300 rounded-lg outline-none text-sm" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            {error && <div className="p-3 bg-red-50 text-red-700 text-xs font-bold rounded flex gap-2 items-center"><AlertCircle size={14}/> {error}</div>}
            <button type="submit" className="w-full py-3 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 transition">Ingresar</button>
          </form>
        </div>
      </div>
      <div className="hidden lg:flex lg:w-7/12 bg-slate-900 flex-col relative overflow-hidden order-2">
        <div className="h-1/2 relative group">
          <div className="absolute inset-0 bg-blue-900/10 z-10"></div>
          <img src="/colegio01.jpg" onError={(e) => {e.target.onerror = null; e.target.src = "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"}} alt="Estudiantes" className="absolute inset-0 w-full h-full object-cover" />
        </div>
        <div className="h-1/2 relative group">
          <div className="absolute inset-0 bg-red-900/10 z-10"></div>
          <img src="/foto-colegio-2.jpg" onError={(e) => {e.target.onerror = null; e.target.src = "https://images.unsplash.com/photo-1509062522246-3755977927d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"}} alt="Campus" className="absolute inset-0 w-full h-full object-cover" />
        </div>
      </div>
    </div>
  );
}

// --- ADMIN COMPONENTS ---
function AdminUserManagement({ globalData, onAddUser, onDeleteUser, onImpersonate }) {
  const [activeTab, setActiveTab] = useState('students'); // 'students' | 'teachers' | 'admins'
  const [form, setForm] = useState({ name: '', role: 'Estudiante', email: '', grade: '4to Sec' });

  // Filtrar usuarios según la pestaña activa
  const usersToShow = globalData.users.filter(u => 
    (activeTab === 'students' && u.role === 'Estudiante') ||
    (activeTab === 'teachers' && u.role === 'Docente') ||
    (activeTab === 'admins' && u.role === 'Administrador')
  );

  const handleAdd = () => {
    // Definir rol automáticamente según la pestaña
    let role = 'Estudiante';
    if (activeTab === 'teachers') role = 'Docente';
    if (activeTab === 'admins') role = 'Administrador';

    // Para estudiantes se requiere grado, para otros se ignora
    const userToSave = { 
      name: form.name, 
      email: form.email, 
      role: role 
    };
    if (role === 'Estudiante') userToSave.grade = form.grade;

    onAddUser(userToSave);
    setForm({ name: '', email: '', role: 'Estudiante', grade: '4to Sec' });
  };

  return (
    <div className="space-y-6">
      {/* TABS DE USUARIOS */}
      <div className="flex gap-2 border-b border-slate-200 pb-1">
        <button onClick={() => setActiveTab('students')} className={`px-4 py-2 text-sm font-bold rounded-t-lg ${activeTab === 'students' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>Estudiantes</button>
        <button onClick={() => setActiveTab('teachers')} className={`px-4 py-2 text-sm font-bold rounded-t-lg ${activeTab === 'teachers' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>Docentes</button>
        <button onClick={() => setActiveTab('admins')} className={`px-4 py-2 text-sm font-bold rounded-t-lg ${activeTab === 'admins' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-100'}`}>Administrativos</button>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200">
        <h3 className="font-bold mb-4">Registrar Nuevo {activeTab === 'students' ? 'Estudiante' : activeTab === 'teachers' ? 'Docente' : 'Administrador'}</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
          <input className="border p-2 rounded" placeholder="Nombre Completo" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
          <input className="border p-2 rounded" placeholder="Correo (@mariategui.edu.pe)" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
          {activeTab === 'students' && (
             <select className="border p-2 rounded" value={form.grade} onChange={e => setForm({...form, grade: e.target.value})}>
               <option>1ro Sec</option>
               <option>2do Sec</option>
               <option>3ro Sec</option>
               <option>4to Sec</option>
               <option>5to Sec</option>
             </select>
          )}
        </div>
        <button onClick={handleAdd} className="bg-slate-900 text-white px-4 py-2 rounded font-bold">Guardar Usuario</button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200">
        <table className="w-full text-left text-sm"><thead className="bg-slate-50 border-b"><tr><th className="p-4">Nombre</th><th className="p-4">Correo</th>{activeTab==='students' && <th className="p-4">Grado</th>}<th className="p-4">Acciones</th></tr></thead><tbody>
        {usersToShow.map(u => (
          <tr key={u.id}>
             <td className="p-4">{u.name}</td>
             <td className="p-4">{u.email}</td>
             {activeTab === 'students' && <td className="p-4">{u.grade}</td>}
             <td className="p-4 flex gap-2">
                <button onClick={() => onImpersonate(u.id)} className="text-blue-600 font-bold hover:underline flex items-center gap-1"><Eye size={14}/> Ver Perfil</button>
                <button onClick={() => onDeleteUser(u.id)} className="text-red-600 font-bold hover:underline flex items-center gap-1"><Trash2 size={14}/> Eliminar</button>
             </td>
          </tr>
        ))}
        </tbody></table>
      </div>
    </div>
  );
}

function AdminCourseManagement({ globalData, onUpdateCourse, onAddCourse, onManageEnrollment, onDeleteCourse }) {
  const teachers = globalData.users.filter(u => u.role === 'Docente');
  const students = globalData.users.filter(u => u.role === 'Estudiante');
  const [editingCourse, setEditingCourse] = useState(null);
  const [newCourse, setNewCourse] = useState({name: '', grade: '4to Sec', section: 'A'});
  const [studentToAdd, setStudentToAdd] = useState('');

  // Filtrar estudiantes elegibles por grado (Estricto)
  const eligibleStudents = editingCourse 
    ? globalData.users.filter(u => u.role === 'Estudiante' && u.grade === editingCourse.grade && !editingCourse.studentIds.includes(u.id))
    : [];

  const enrolledStudents = editingCourse
    ? globalData.users.filter(u => editingCourse.studentIds.includes(u.id))
    : [];

  // VISTA LISTADO O DETALLE
  if (!editingCourse) {
      return (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200">
            <h3 className="font-bold mb-4">Crear Curso</h3>
            <div className="grid grid-cols-3 gap-4 mb-3">
              <input className="border p-2 rounded" placeholder="Nombre Curso" value={newCourse.name} onChange={e=>setNewCourse({...newCourse, name:e.target.value})} />
              <select className="border p-2 rounded" value={newCourse.grade} onChange={e=>setNewCourse({...newCourse, grade:e.target.value})}>
                 <option>1ro Sec</option>
                 <option>2do Sec</option>
                 <option>3ro Sec</option>
                 <option>4to Sec</option>
                 <option>5to Sec</option>
              </select>
              <input className="border p-2 rounded" placeholder="Sección (ej: A)" value={newCourse.section} onChange={e=>setNewCourse({...newCourse, section:e.target.value})} />
            </div>
            <button onClick={() => { 
                const created = { ...newCourse, id: Date.now(), studentIds: [] };
                onAddCourse(newCourse); 
                setNewCourse({name:'', grade:'4to Sec', section:'A'});
                // Auto-navegar al detalle
                setEditingCourse(created);
            }} className="bg-green-600 text-white px-4 py-2 rounded font-bold">Crear y Gestionar</button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="p-4 bg-slate-50 border-b font-bold">Cursos Existentes</div>
            {globalData.courses.map(c => (
              <div key={c.id} className="p-4 border-b flex justify-between items-center hover:bg-slate-50 cursor-pointer" onClick={() => setEditingCourse(c)}>
                <div><p className="font-bold">{c.name}</p><p className="text-xs text-slate-500">{c.grade} "{c.section}"</p></div>
                <div className="flex gap-2">
                  <span className="text-xs bg-slate-200 px-2 py-1 rounded">Gestionar</span>
                  <button onClick={(e) => { e.stopPropagation(); onDeleteCourse(c.id); }} className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded">Eliminar</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      );
  }

  // VISTA DETALLE DE CURSO
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <button onClick={() => setEditingCourse(null)} className="mb-4 text-slate-500 hover:text-slate-800 flex items-center gap-1 font-bold text-sm"><ArrowLeft size={14}/> Volver a lista</button>
      <h3 className="font-bold mb-6 text-xl border-b pb-2">Gestionando: {editingCourse.name} <span className="text-sm font-normal text-slate-500">({editingCourse.grade} "{editingCourse.section}")</span></h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
         {/* Asignar Docente */}
         <div className="bg-slate-50 p-4 rounded border border-slate-200 h-fit">
            <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Docente Responsable</label>
            <select 
              className="w-full border p-2 rounded bg-white" 
              value={editingCourse.teacherId || ''} 
              onChange={(e) => onUpdateCourse({ ...editingCourse, teacherId: parseInt(e.target.value) })}
            >
              <option value="">Seleccionar Docente...</option>
              {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <p className="text-xs text-slate-400 mt-2">Solo aparecen usuarios con rol "Docente".</p>
         </div>

         {/* Matrícula */}
         <div>
            <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Matrícula de Estudiantes</label>
            
            {/* Buscador Add */}
            <div className="flex gap-2 mb-4">
                <select className="flex-1 border p-2 rounded text-sm" value={studentToAdd} onChange={e => setStudentToAdd(e.target.value)}>
                   <option value="">Seleccionar alumno de {editingCourse.grade}...</option>
                   {eligibleStudents.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <button 
                  onClick={() => { if(studentToAdd) { onManageEnrollment(editingCourse.id, parseInt(studentToAdd), 'add'); setStudentToAdd(''); } }}
                  className="bg-green-600 text-white px-3 py-1 rounded text-xs font-bold disabled:opacity-50"
                  disabled={!studentToAdd}
                >
                  Matricular
                </button>
            </div>

            {/* Lista Matriculados */}
            <div className="border rounded-lg overflow-hidden">
               <div className="bg-slate-100 p-2 text-xs font-bold text-slate-600 flex justify-between">
                 <span>Alumnos Inscritos ({enrolledStudents.length})</span>
               </div>
               <div className="max-h-60 overflow-y-auto p-2 space-y-1">
                 {enrolledStudents.length === 0 && <p className="text-center text-xs text-slate-400 py-4">No hay alumnos.</p>}
                 {enrolledStudents.map(s => (
                    <div key={s.id} className="flex justify-between items-center text-sm p-2 bg-white rounded border border-slate-100 hover:border-blue-200">
                      <span className="font-medium text-slate-700">{s.name}</span>
                      <button 
                        onClick={() => onManageEnrollment(editingCourse.id, s.id, 'remove')}
                        className="text-red-500 hover:text-red-700 p-1 hover:bg-red-50 rounded"
                        title="Retirar del curso"
                      >
                        <Trash2 size={14}/>
                      </button>
                    </div>
                 ))}
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}

function AdminReports({ globalData }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 text-center">
       <h3 className="font-bold text-lg mb-4">Reportes Generales</h3>
       <p className="text-slate-500">Total Usuarios: {globalData.users.length}</p>
       <p className="text-slate-500">Total Cursos: {globalData.courses.length}</p>
    </div>
  )
}