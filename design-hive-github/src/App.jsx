import React, { useState, useEffect, useRef } from 'react';
import {
  LayoutDashboard, Users, Briefcase, FileText, Receipt, Clock,
  FolderLock, BarChart3, Settings, MessageSquare, Search, Plus,
  Globe, ShieldCheck, Upload, Download, Trash2, LogIn, LogOut,
  CheckCircle2, Lock, Unlock, Play, Pause, Copy, Check, Cloud, HardDrive
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';
import { supabase, isSupabaseConfigured, signInWithGoogle, signOutUser } from './lib/supabase';
import {
  uploadPrivateFile, listMyPrivateFiles, getPrivateFileUrl, deletePrivateFile
} from './services/vaultService';

const STORAGE_KEY = 'design_hive_2_state_v1';
const COMM_KEY = 'dh_communications_v1';

const DEFAULT_STATE = {
  lang: 'en',
  currency: 'USD',
  studioName: 'Design Hive Studio',
  ownerName: 'Creative Director',
  rates: {
    boothSqm: 45,
    boothTechDrawingsPct: 40,
    product3dScene: 180,
    product3dModelScratch: 250,
    brandingConcept: 320,
    packagingDiecut: 280,
    uiScreen: 95,
    uiDesignSystem: 450,
    rushPct: 30,
    extraRevision: 75,
  },
  leads: [
    { id: 'L-101', name: 'Nadia Mansour', company: 'Veloce Mobility', specialty: 'Exhibition Booths', budget: 4800, stage: 'Proposal Sent', followUp: '2026-12-22' },
    { id: 'L-102', name: 'Karim El-Masry', company: 'Saffron Roasters', specialty: 'Branding & Packaging', budget: 2400, stage: 'Qualified', followUp: '2026-12-21' },
  ],
  projects: [
    {
      id: 'PRJ-201',
      title: 'Pavilion 48m² Tech Expo Booth',
      client: 'Veloce Mobility',
      specialty: 'Exhibition Booths',
      value: 4800,
      paid: 2400,
      hoursLogged: 18.5,
      estimatedHours: 32,
      paymentConfirmed: false,
      tasks: [
        { id: 't1', label: 'Venue Floorplan & Height Rules', done: true },
        { id: 't2', label: '3D Structural Modeling & Lighting', done: true },
        { id: 't3', label: 'Client Clay & Hero Render Approval', done: false },
        { id: 't4', label: 'Technical CAD & Elevation Drawings', done: false },
      ],
    },
    {
      id: 'PRJ-202',
      title: 'Cold Brew Can Packaging & 3D Renders',
      client: 'Saffron Roasters',
      specialty: 'Branding & Packaging',
      value: 2400,
      paid: 2400,
      hoursLogged: 14,
      estimatedHours: 16,
      paymentConfirmed: true,
      tasks: [
        { id: 't5', label: '330ml Aluminum Die-Cut Layout', done: true },
        { id: 't6', label: 'Print-Ready CMYK + Pantone Separation', done: true },
        { id: 't7', label: '4K Studio Condensation Renders', done: true },
      ],
    },
  ],
};

const DEFAULT_COMMS = [
  {
    id: 'C-1',
    channel: 'Email',
    contact: 'Nadia Mansour',
    project: 'Pavilion 48m² Tech Expo Booth',
    subject: 'Structural height clearance & power drop specs',
    notes: 'Confirmed max rig height 5.5m; sending final CAD grid tomorrow.',
    followUp: '2026-12-22',
    createdAt: '2026-12-20',
  },
];

const I18N = {
  en: {
    brand: 'Design Hive',
    tagline: 'Your Creative Business, Under Control.',
    nav: {
      overview: 'Overview',
      leads: 'Leads CRM',
      quotes: 'Smart Quotes',
      projects: 'Projects & Timer',
      vault: 'Private Vault & Gate',
      messages: 'Messages',
      settings: 'Rate Card & Backup',
    },
    signInGoogle: 'Continue with Google',
    signOut: 'Sign Out',
    localMode: 'Local Browser Mode',
    cloudSynced: 'Cloud Vault Synced',
    totalRevenue: 'Total Contract Value',
    collected: 'Collected Cash',
    outstanding: 'Outstanding Balance',
    activeProjects: 'Active Projects',
    quoteCalc: 'Discipline Quote Calculator',
    specialty: 'Specialty',
    quantity: 'Area (m²) / Units / Screens',
    techAddon: 'Include Technical Drawings / Die-Cut / Design System',
    rushOrder: 'Rush Delivery (+%)',
    basicPkg: 'Basic',
    proPkg: 'Recommended Pro',
    expressPkg: 'Express Full',
    privateVaultTitle: 'Private Cloud File Vault & Watermark Gate',
    privateVaultDesc: 'Upload raw originals strictly to your private user folder, or stamp watermarked previews before payment.',
    uploadPrivate: 'Upload Private File',
    watermarkPreview: 'Generate Watermarked Preview',
    releaseGate: 'Payment & Release Gate',
    confirmPaid: 'Confirm Full Payment Received',
    paidReleased: 'Paid & Unlocked',
    messagesTitle: 'Client Communication Log & Templates',
    copyTemplate: 'Copy Template',
    copied: 'Copied',
    exportBackup: 'Export JSON Backup',
    importBackup: 'Import JSON Backup',
  },
  ar: {
    brand: 'Design Hive',
    tagline: 'إدارة أعمالك الإبداعية باحترافية وتحكم كامل.',
    nav: {
      overview: 'نظرة عامة',
      leads: 'العملاء المحتملين',
      quotes: 'حاسبة التسعير',
      projects: 'المشاريع والوقت',
      vault: 'الخزنة الخاصة والتسليم',
      messages: 'التواصل والمتابعة',
      settings: 'الأسعار والنسخ الاحتياطي',
    },
    signInGoogle: 'الدخول بحساب Google',
    signOut: 'تسجيل الخروج',
    localMode: 'وضع المتصفح المحلي',
    cloudSynced: 'متزامن مع السحابة الخاصة',
    totalRevenue: 'إجمالي قيمة العقود',
    collected: 'المبالغ المحصّلة',
    outstanding: 'المستحقات المتبقية',
    activeProjects: 'المشاريع النشطة',
    quoteCalc: 'محرك التسعير الذكي حسب التخصص',
    specialty: 'التخصص',
    quantity: 'المساحة (م²) / المشاهد / الشاشات',
    techAddon: 'تضمين الرسومات التنفيذية / قوالب القص / نظام التصميم',
    rushOrder: 'تسليم مستعجل (+%)',
    basicPkg: 'الباقة الأساسية',
    proPkg: 'الباقة الاحترافية (الموصى بها)',
    expressPkg: 'الباقة السريعة الشاملة',
    privateVaultTitle: 'خزنة الملفات الخاصة وبوابة العلامة المائية',
    privateVaultDesc: 'ارفع ملفاتك الأصلية في مجلدك الخاص المشفّر، أو أنشئ معاينة بعلامة مائية قبل تأكيد الدفع.',
    uploadPrivate: 'رفع ملف لخزنتك الخاصة',
    watermarkPreview: 'إنشاء معاينة بعلامة مائية',
    releaseGate: 'بوابة تأكيد الدفع والتسليم',
    confirmPaid: 'تأكيد استلام كامل الدفعة',
    paidReleased: 'مدفوع ومفتوح للتسليم',
    messagesTitle: 'سجل تواصل العملاء وقوالب الرسائل',
    copyTemplate: 'نسخ القالب',
    copied: 'تم النسخ',
    exportBackup: 'تصدير نسخة احتياطية JSON',
    importBackup: 'استيراد نسخة احتياطية JSON',
  },
};

export default function App() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...DEFAULT_STATE, ...JSON.parse(saved) } : DEFAULT_STATE;
    } catch {
      return DEFAULT_STATE;
    }
  });

  const [comms, setComms] = useState(() => {
    try {
      const saved = localStorage.getItem(COMM_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_COMMS;
    } catch {
      return DEFAULT_COMMS;
    }
  });

  const [tab, setTab] = useState('overview');
  const [search, setSearch] = useState('');
  const [user, setUser] = useState(null);
  const [syncStatus, setSyncStatus] = useState('local');
  const [privateFiles, setPrivateFiles] = useState([]);
  const [vaultError, setVaultError] = useState('');
  const [uploading, setUploading] = useState(false);

  // Quote builder state
  const [qSpec, setQSpec] = useState('Exhibition Booths');
  const [qQty, setQQty] = useState(36);
  const [qAddon, setQAddon] = useState(true);
  const [qRush, setQRush] = useState(false);

  // Timer state
  const [activeTimerId, setActiveTimerId] = useState(null);

  // Watermark canvas ref
  const canvasRef = useRef(null);
  const [wmText, setWmText] = useState('DESIGN HIVE PREVIEW • UNPAID');
  const [wmReady, setWmReady] = useState(false);

  // Communication form
  const [commForm, setCommForm] = useState({ channel: 'Email', contact: '', project: '', subject: '', notes: '', followUp: '' });
  const [copiedIdx, setCopiedIdx] = useState(null);

  const isRTL = state.lang === 'ar';
  const t = I18N[state.lang] || I18N.en;

  useEffect(() => {
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    document.documentElement.lang = state.lang;
  }, [isRTL, state.lang]);

  // Local persistence
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    localStorage.setItem(COMM_KEY, JSON.stringify(comms));
  }, [comms]);

  // Supabase Auth & Workspace Sync
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !supabase) {
      setSyncStatus('local');
      setPrivateFiles([]);
      return;
    }
    setSyncStatus('syncing');
    supabase
      .from('workspaces')
      .select('state, communications')
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.state && Object.keys(data.state).length > 0) {
          setState((prev) => ({ ...prev, ...data.state }));
        }
        if (Array.isArray(data?.communications)) {
          setComms(data.communications);
        }
        setSyncStatus('synced');
      });

    listMyPrivateFiles()
      .then(setPrivateFiles)
      .catch((err) => setVaultError(err.message));
  }, [user]);

  useEffect(() => {
    if (!user || !supabase) return;
    const timer = setTimeout(() => {
      supabase
        .from('workspaces')
        .upsert({
          user_id: user.id,
          state,
          communications: comms,
          updated_at: new Date().toISOString(),
        })
        .then(() => setSyncStatus('synced'));
    }, 1200);
    return () => clearTimeout(timer);
  }, [state, comms, user]);

  // Live project timer tick
  useEffect(() => {
    if (!activeTimerId) return;
    const interval = setInterval(() => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === activeTimerId
            ? { ...p, hoursLogged: Number((p.hoursLogged + 1 / 3600).toFixed(4)) }
            : p
        ),
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, [activeTimerId]);

  // Pricing calculation
  const calcQuote = () => {
    const r = state.rates;
    let base = 0;
    if (qSpec === 'Exhibition Booths') {
      base = qQty * r.boothSqm * (qAddon ? 1 + r.boothTechDrawingsPct / 100 : 1);
    } else if (qSpec === '3D Product Visualization') {
      base = qQty * r.product3dScene + (qAddon ? r.product3dModelScratch : 0);
    } else if (qSpec === 'Branding & Packaging') {
      base = qQty * r.brandingConcept + (qAddon ? r.packagingDiecut : 0);
    } else {
      base = qQty * r.uiScreen + (qAddon ? r.uiDesignSystem : 0);
    }
    if (qRush) base *= 1 + r.rushPct / 100;
    const pro = Math.round(base);
    return {
      basic: Math.round(pro * 0.78),
      pro,
      express: Math.round(pro * 1.32),
    };
  };

  const quoteTiers = calcQuote();

  const fmtMoney = (val) =>
    new Intl.NumberFormat(isRTL ? 'ar-EG' : 'en-US', {
      style: 'currency',
      currency: state.currency || 'USD',
      maximumFractionDigits: 0,
    }).format(val || 0);

  const totalValue = state.projects.reduce((acc, p) => acc + p.value, 0);
  const totalCollected = state.projects.reduce((acc, p) => acc + p.paid, 0);
  const totalOutstanding = Math.max(0, totalValue - totalCollected);

  const chartData = [
    { name: 'W1', revenue: Math.round(totalCollected * 0.25), target: 2000 },
    { name: 'W2', revenue: Math.round(totalCollected * 0.52), target: 3500 },
    { name: 'W3', revenue: Math.round(totalCollected * 0.78), target: 5000 },
    { name: 'W4', revenue: totalCollected, target: totalValue || 6500 },
  ];

  const handleWatermarkUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      ctx.save();
      ctx.fillStyle = 'rgba(197, 243, 107, 0.28)';
      const fontSize = Math.max(20, Math.round(img.width / 22));
      ctx.font = `700 ${fontSize}px Inter, sans-serif`;
      ctx.rotate((-24 * Math.PI) / 180);
      for (let y = -img.height; y < img.height * 2; y += fontSize * 4.5) {
        for (let x = -img.width; x < img.width * 2; x += fontSize * 12) {
          ctx.fillText(wmText, x, y);
        }
      }
      ctx.restore();
      setWmReady(true);
    };
    img.src = URL.createObjectURL(file);
  };

  const handlePrivateUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVaultError('');
    setUploading(true);
    try {
      const record = await uploadPrivateFile({
        file,
        projectId: state.projects[0]?.id || 'general',
        fileType: 'original',
      });
      setPrivateFiles((prev) => [record, ...prev]);
    } catch (err) {
      setVaultError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadPrivate = async (record) => {
    try {
      const url = await getPrivateFileUrl(record.storage_path);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setVaultError(err.message);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify({ state, comms }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `design-hive-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (parsed.state) setState(parsed.state);
        if (Array.isArray(parsed.comms)) setComms(parsed.comms);
      } catch {
        alert('Invalid backup JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const templates = isRTL
    ? [
        { title: 'بدء المشروع وطلب الملفات', text: 'أهلاً بك، متحمس لبدء العمل على المشروع. برجاء مشاركة الشعار والأبعاد المطلوبة لنبدأ المرحلة الأولى.' },
        { title: 'إرسال معاينة محمية', text: 'تم الانتهاء من المسودة الأولى. مرفق نسخة المعاينة للمراجعة وإبداء الملاحظات قبل تجهيز الملفات النهائية.' },
        { title: 'تذكير بالدفعة النهائية', text: 'المشروع جاهز للتسليم النهائي. فور تأكيد تحويل الدفعة المتبقية سيتم فتح رابط تحميل الملفات الأصلية مباشرة.' },
      ]
    : [
        { title: 'Kickoff & Assets Request', text: 'Excited to kick off our project. Please share your brand files, dimensions, and brief references so we can start Stage 1.' },
        { title: 'Watermarked Preview Ready', text: 'Your first preview is ready for review. Please share any feedback before we finalize the high-resolution release files.' },
        { title: 'Final Payment & File Release', text: 'Final deliverables are approved and ready. Once the remaining balance is confirmed, your clean master files unlock immediately.' },
      ];

  const navItems = [
    { id: 'overview', label: t.nav.overview, icon: LayoutDashboard },
    { id: 'leads', label: t.nav.leads, icon: Users },
    { id: 'quotes', label: t.nav.quotes, icon: FileText },
    { id: 'projects', label: t.nav.projects, icon: Briefcase },
    { id: 'vault', label: t.nav.vault, icon: FolderLock },
    { id: 'messages', label: t.nav.messages, icon: MessageSquare },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#111315] text-[#F4F4EF] flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#1A1E20] border-b md:border-b-0 md:border-e border-[#303638] p-4 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-3 px-2 py-3 mb-6">
            <div className="w-9 h-9 rounded-lg bg-[#C5F36B] text-[#111315] font-bold flex items-center justify-center">
              DH
            </div>
            <div>
              <div className="font-semibold tracking-tight text-[#F4F4EF]">{t.brand}</div>
              <div className="text-xs text-[#858C8D]">OS v2.0</div>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    active
                      ? 'bg-[#222729] text-[#C5F36B] border border-[#303638]'
                      : 'text-[#858C8D] hover:text-[#F4F4EF] hover:bg-[#222729]/50'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Account & Storage Status */}
        <div className="mt-6 pt-4 border-t border-[#303638] space-y-3">
          <div className="flex items-center gap-2 text-xs text-[#858C8D] px-2">
            {user ? <Cloud className="w-3.5 h-3.5 text-[#80D99A]" /> : <HardDrive className="w-3.5 h-3.5 text-[#F2BD65]" />}
            <span>{user ? `${t.cloudSynced} (${syncStatus})` : t.localMode}</span>
          </div>

          {user ? (
            <div className="bg-[#222729] p-2.5 rounded-lg border border-[#303638] flex items-center justify-between gap-2">
              <div className="truncate text-xs">
                <div className="font-medium text-[#F4F4EF] truncate">{user.user_metadata?.full_name || user.email}</div>
                <div className="text-[#858C8D] truncate">{user.email}</div>
              </div>
              <button
                onClick={signOutUser}
                title={t.signOut}
                className="p-1.5 rounded bg-[#1A1E20] hover:text-[#F07878] text-[#858C8D]"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() =>
                signInWithGoogle().catch((e) =>
                  alert(e.message || 'Configure VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY in .env to enable Google login.')
                )
              }
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#C5F36B] text-[#111315] font-semibold text-xs hover:opacity-90 transition"
            >
              <LogIn className="w-4 h-4" />
              <span>{t.signInGoogle}</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 md:p-8 overflow-y-auto">
        {/* Topbar */}
        <header className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-[#303638]">
          <div>
            <h1 className="text-xl font-semibold">{state.studioName}</h1>
            <p className="text-xs text-[#858C8D]">{t.tagline}</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#858C8D] absolute top-2.5 start-3" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isRTL ? 'بحث سريع...' : 'Quick search...'}
                className="bg-[#1A1E20] border border-[#303638] rounded-lg ps-9 pe-3 py-1.5 text-sm focus:outline-none focus:border-[#C5F36B]"
              />
            </div>

            <button
              onClick={() => setState((s) => ({ ...s, lang: s.lang === 'en' ? 'ar' : 'en' }))}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1A1E20] border border-[#303638] text-xs font-medium hover:border-[#C5F36B]"
            >
              <Globe className="w-3.5 h-3.5 text-[#C5F36B]" />
              <span>{state.lang === 'en' ? 'العربية' : 'EN'}</span>
            </button>
          </div>
        </header>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#1A1E20] border border-[#303638] rounded-xl p-4">
                <div className="text-xs text-[#858C8D]">{t.totalRevenue}</div>
                <div className="text-2xl font-bold mt-1">{fmtMoney(totalValue)}</div>
              </div>
              <div className="bg-[#1A1E20] border border-[#303638] rounded-xl p-4">
                <div className="text-xs text-[#858C8D]">{t.collected}</div>
                <div className="text-2xl font-bold text-[#80D99A] mt-1">{fmtMoney(totalCollected)}</div>
              </div>
              <div className="bg-[#1A1E20] border border-[#303638] rounded-xl p-4">
                <div className="text-xs text-[#858C8D]">{t.outstanding}</div>
                <div className="text-2xl font-bold text-[#F2BD65] mt-1">{fmtMoney(totalOutstanding)}</div>
              </div>
              <div className="bg-[#1A1E20] border border-[#303638] rounded-xl p-4">
                <div className="text-xs text-[#858C8D]">{t.activeProjects}</div>
                <div className="text-2xl font-bold text-[#C5F36B] mt-1">{state.projects.length}</div>
              </div>
            </div>

            <div className="bg-[#1A1E20] border border-[#303638] rounded-xl p-5">
              <div className="text-sm font-medium mb-4">{isRTL ? 'تدفق الإيرادات المحصلة' : 'Collected Revenue Trajectory'}</div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#303638" />
                    <XAxis dataKey="name" stroke="#858C8D" fontSize={12} />
                    <YAxis stroke="#858C8D" fontSize={12} />
                    <Tooltip contentStyle={{ backgroundColor: '#1A1E20', borderColor: '#303638' }} />
                    <Area type="monotone" dataKey="revenue" stroke="#C5F36B" fill="#C5F36B" fillOpacity={0.18} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* LEADS */}
        {tab === 'leads' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">{t.nav.leads}</h2>
              <button
                onClick={() =>
                  setState((prev) => ({
                    ...prev,
                    leads: [
                      {
                        id: `L-${Date.now().toString().slice(-3)}`,
                        name: isRTL ? 'عميل جديد' : 'New Prospect',
                        company: 'Studio Client',
                        specialty: '3D Product Visualization',
                        budget: 1800,
                        stage: 'New Lead',
                        followUp: new Date().toISOString().slice(0, 10),
                      },
                      ...prev.leads,
                    ],
                  }))
                }
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#C5F36B] text-[#111315] text-xs font-semibold"
              >
                <Plus className="w-4 h-4" />
                <span>{isRTL ? 'إضافة عميل محتمل' : 'Add Lead'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {state.leads
                .filter((l) => l.name.toLowerCase().includes(search.toLowerCase()) || l.company.toLowerCase().includes(search.toLowerCase()))
                .map((lead) => (
                  <div key={lead.id} className="bg-[#1A1E20] border border-[#303638] rounded-xl p-4 flex justify-between items-start">
                    <div>
                      <div className="font-semibold">{lead.name} — <span className="text-[#858C8D]">{lead.company}</span></div>
                      <div className="text-xs text-[#C5F36B] mt-1">{lead.specialty} • {fmtMoney(lead.budget)}</div>
                      <div className="text-xs text-[#858C8D] mt-2">Stage: {lead.stage} • Follow-up: {lead.followUp}</div>
                    </div>
                    <button
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          leads: prev.leads.filter((x) => x.id !== lead.id),
                          projects: [
                            {
                              id: `PRJ-${Date.now().toString().slice(-3)}`,
                              title: `${lead.company} — ${lead.specialty}`,
                              client: lead.name,
                              specialty: lead.specialty,
                              value: lead.budget,
                              paid: Math.round(lead.budget * 0.5),
                              hoursLogged: 0,
                              estimatedHours: 20,
                              paymentConfirmed: false,
                              tasks: [{ id: `t-${Date.now()}`, label: 'Kickoff & Brief Alignment', done: false }],
                            },
                            ...prev.projects,
                          ],
                        }))
                      }
                      className="px-2.5 py-1.5 rounded bg-[#222729] border border-[#303638] text-xs hover:border-[#C5F36B]"
                    >
                      {isRTL ? 'تحويل لمشروع' : 'Convert to Project'}
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* SMART QUOTES */}
        {tab === 'quotes' && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold">{t.quoteCalc}</h2>
            <div className="bg-[#1A1E20] border border-[#303638] rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#858C8D] mb-1.5">{t.specialty}</label>
                <select
                  value={qSpec}
                  onChange={(e) => setQSpec(e.target.value)}
                  className="w-full bg-[#222729] border border-[#303638] rounded-lg px-3 py-2 text-sm"
                >
                  <option>Exhibition Booths</option>
                  <option>3D Product Visualization</option>
                  <option>Branding & Packaging</option>
                  <option>Web & App UI</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#858C8D] mb-1.5">{t.quantity}</label>
                <input
                  type="number"
                  min={1}
                  value={qQty}
                  onChange={(e) => setQQty(Math.max(1, Number(e.target.value)))}
                  className="w-full bg-[#222729] border border-[#303638] rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={qAddon} onChange={(e) => setQAddon(e.target.checked)} />
                <span>{t.techAddon}</span>
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={qRush} onChange={(e) => setQRush(e.target.checked)} />
                <span>{t.rushOrder} ({state.rates.rushPct}%)</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { name: t.basicPkg, price: quoteTiers.basic, highlight: false },
                { name: t.proPkg, price: quoteTiers.pro, highlight: true },
                { name: t.expressPkg, price: quoteTiers.express, highlight: false },
              ].map((tier) => (
                <div
                  key={tier.name}
                  className={`rounded-xl p-5 border ${
                    tier.highlight ? 'bg-[#222729] border-[#C5F36B]' : 'bg-[#1A1E20] border-[#303638]'
                  }`}
                >
                  <div className="text-xs text-[#858C8D]">{tier.name}</div>
                  <div className="text-2xl font-bold mt-2">{fmtMoney(tier.price)}</div>
                  <div className="text-xs text-[#858C8D] mt-2">
                    50% Deposit: {fmtMoney(Math.round(tier.price * 0.5))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PROJECTS & TIMER */}
        {tab === 'projects' && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">{t.nav.projects}</h2>
            {state.projects.map((p) => {
              const doneCount = p.tasks.filter((tk) => tk.done).length;
              const progress = p.tasks.length ? Math.round((doneCount / p.tasks.length) * 100) : 0;
              const effectiveRate = p.hoursLogged > 0 ? Math.round(p.value / p.hoursLogged) : 0;
              const running = activeTimerId === p.id;

              return (
                <div key={p.id} className="bg-[#1A1E20] border border-[#303638] rounded-xl p-5 space-y-4">
                  <div className="flex flex-wrap justify-between items-center gap-3">
                    <div>
                      <div className="font-semibold text-base">{p.title}</div>
                      <div className="text-xs text-[#858C8D]">
                        {p.client} • {p.specialty} • {fmtMoney(p.value)} ({isRTL ? 'الساعة الفعلية:' : 'Effective:'} {fmtMoney(effectiveRate)}/hr)
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveTimerId(running ? null : p.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                        running ? 'bg-[#F07878] text-[#111315]' : 'bg-[#C5F36B] text-[#111315]'
                      }`}
                    >
                      {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{p.hoursLogged.toFixed(2)} hrs</span>
                    </button>
                  </div>

                  <div className="w-full bg-[#111315] h-2 rounded-full overflow-hidden">
                    <div className="bg-[#C5F36B] h-full transition-all" style={{ width: `${progress}%` }} />
                  </div>

                  <div className="space-y-2">
                    {p.tasks.map((tk) => (
                      <label key={tk.id} className="flex items-center gap-2.5 text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={tk.done}
                          onChange={() =>
                            setState((prev) => ({
                              ...prev,
                              projects: prev.projects.map((proj) =>
                                proj.id === p.id
                                  ? {
                                      ...proj,
                                      tasks: proj.tasks.map((x) => (x.id === tk.id ? { ...x, done: !x.done } : x)),
                                    }
                                  : proj
                              ),
                            }))
                          }
                        />
                        <span className={tk.done ? 'line-through text-[#858C8D]' : ''}>{tk.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* PRIVATE VAULT & WATERMARK GATE */}
        {tab === 'vault' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold">{t.privateVaultTitle}</h2>
              <p className="text-xs text-[#858C8D] mt-1">{t.privateVaultDesc}</p>
            </div>

            {/* Private Cloud Storage Section */}
            <div className="bg-[#1A1E20] border border-[#303638] rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#C5F36B]" />
                  <span className="font-medium text-sm">
                    {user
                      ? `${isRTL ? 'مجلدك الخاص:' : 'Private User Bucket:'} ${user.email}`
                      : isRTL
                      ? 'سجل الدخول بحساب Google لحفظ ملفاتك الخاصة في السحابة'
                      : 'Sign in with Google to store encrypted private files in your personal cloud vault'}
                  </span>
                </div>

                {user && (
                  <label className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#C5F36B] text-[#111315] text-xs font-semibold cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>{uploading ? '...' : t.uploadPrivate}</span>
                    <input type="file" className="hidden" onChange={handlePrivateUpload} disabled={uploading} />
                  </label>
                )}
              </div>

              {vaultError && <div className="text-xs text-[#F07878]">{vaultError}</div>}

              {user && privateFiles.length > 0 && (
                <div className="divide-y divide-[#303638] border border-[#303638] rounded-lg">
                  {privateFiles.map((f) => (
                    <div key={f.id} className="p-3 flex items-center justify-between gap-3 text-sm">
                      <div className="truncate">
                        <div className="font-medium truncate">{f.file_name}</div>
                        <div className="text-xs text-[#858C8D]">
                          {f.file_type} • {Math.round((f.size_bytes || 0) / 1024)} KB
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleDownloadPrivate(f)}
                          className="p-1.5 rounded bg-[#222729] hover:text-[#C5F36B]"
                          title="Signed Download"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() =>
                            deletePrivateFile(f).then(() =>
                              setPrivateFiles((prev) => prev.filter((x) => x.id !== f.id))
                            )
                          }
                          className="p-1.5 rounded bg-[#222729] hover:text-[#F07878]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Watermark Generator & Release Gate */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-[#1A1E20] border border-[#303638] rounded-xl p-5 space-y-4">
                <div className="font-medium text-sm">{t.watermarkPreview}</div>
                <input
                  value={wmText}
                  onChange={(e) => setWmText(e.target.value)}
                  className="w-full bg-[#222729] border border-[#303638] rounded-lg px-3 py-2 text-xs"
                />
                <input type="file" accept="image/*" onChange={handleWatermarkUpload} className="text-xs text-[#858C8D]" />
                <canvas ref={canvasRef} className={`w-full rounded-lg border border-[#303638] ${wmReady ? 'block' : 'hidden'}`} />
              </div>

              <div className="bg-[#1A1E20] border border-[#303638] rounded-xl p-5 space-y-3">
                <div className="font-medium text-sm">{t.releaseGate}</div>
                {state.projects.map((p) => (
                  <div key={p.id} className="p-3 rounded-lg bg-[#222729] border border-[#303638] flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-medium">{p.title}</div>
                      <div className="text-xs text-[#858C8D]">
                        {fmtMoney(p.paid)} / {fmtMoney(p.value)}
                      </div>
                    </div>
                    {p.paymentConfirmed ? (
                      <span className="flex items-center gap-1 text-xs text-[#80D99A] font-medium">
                        <Unlock className="w-3.5 h-3.5" />
                        {t.paidReleased}
                      </span>
                    ) : (
                      <button
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            projects: prev.projects.map((proj) =>
                              proj.id === p.id ? { ...proj, paid: proj.value, paymentConfirmed: true } : proj
                            ),
                          }))
                        }
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#C5F36B] text-[#111315] text-xs font-semibold"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>{t.confirmPaid}</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* MESSAGES */}
        {tab === 'messages' && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold">{t.messagesTitle}</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {templates.map((tpl, idx) => (
                <div key={tpl.title} className="bg-[#1A1E20] border border-[#303638] rounded-xl p-4 flex flex-col justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-[#C5F36B]">{tpl.title}</div>
                    <p className="text-xs text-[#858C8D] mt-2 leading-relaxed">{tpl.text}</p>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(tpl.text);
                      setCopiedIdx(idx);
                      setTimeout(() => setCopiedIdx(null), 1500);
                    }}
                    className="self-start flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#222729] text-xs"
                  >
                    {copiedIdx === idx ? <Check className="w-3.5 h-3.5 text-[#80D99A]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedIdx === idx ? t.copied : t.copyTemplate}</span>
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!commForm.contact.trim() || !commForm.subject.trim()) return;
                setComms((prev) => [
                  { ...commForm, id: `C-${Date.now()}`, createdAt: new Date().toISOString().slice(0, 10) },
                  ...prev,
                ]);
                setCommForm({ channel: 'Email', contact: '', project: '', subject: '', notes: '', followUp: '' });
              }}
              className="bg-[#1A1E20] border border-[#303638] rounded-xl p-4 grid grid-cols-1 md:grid-cols-4 gap-3"
            >
              <input
                value={commForm.contact}
                onChange={(e) => setCommForm({ ...commForm, contact: e.target.value })}
                placeholder={isRTL ? 'اسم العميل' : 'Client Name'}
                className="bg-[#222729] border border-[#303638] rounded-lg px-3 py-2 text-xs"
              />
              <input
                value={commForm.subject}
                onChange={(e) => setCommForm({ ...commForm, subject: e.target.value })}
                placeholder={isRTL ? 'موضوع التواصل' : 'Subject'}
                className="bg-[#222729] border border-[#303638] rounded-lg px-3 py-2 text-xs"
              />
              <input
                type="date"
                value={commForm.followUp}
                onChange={(e) => setCommForm({ ...commForm, followUp: e.target.value })}
                className="bg-[#222729] border border-[#303638] rounded-lg px-3 py-2 text-xs"
              />
              <button type="submit" className="bg-[#C5F36B] text-[#111315] font-semibold rounded-lg px-3 py-2 text-xs">
                {isRTL ? 'حفظ السجل' : 'Log Message'}
              </button>
            </form>

            <div className="space-y-2">
              {comms.map((c) => (
                <div key={c.id} className="bg-[#1A1E20] border border-[#303638] rounded-xl p-4 flex justify-between items-center">
                  <div>
                    <div className="text-sm font-medium">{c.contact} — <span className="text-[#C5F36B]">{c.subject}</span></div>
                    <div className="text-xs text-[#858C8D] mt-1">{c.notes} • Follow-up: {c.followUp || '—'}</div>
                  </div>
                  <button onClick={() => setComms((prev) => prev.filter((x) => x.id !== c.id))} className="text-[#858C8D] hover:text-[#F07878]">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SETTINGS & BACKUP */}
        {tab === 'settings' && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold">{t.nav.settings}</h2>
            <div className="bg-[#1A1E20] border border-[#303638] rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-[#858C8D] mb-1">Studio Name</label>
                <input
                  value={state.studioName}
                  onChange={(e) => setState({ ...state, studioName: e.target.value })}
                  className="w-full bg-[#222729] border border-[#303638] rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#858C8D] mb-1">Currency</label>
                <select
                  value={state.currency}
                  onChange={(e) => setState({ ...state, currency: e.target.value })}
                  className="w-full bg-[#222729] border border-[#303638] rounded-lg px-3 py-2 text-sm"
                >
                  <option value="USD">USD ($)</option>
                  <option value="EGP">EGP (ج.م)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="SAR">SAR (ر.س)</option>
                  <option value="AED">AED (د.إ)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#858C8D] mb-1">Booth Rate / m²</label>
                <input
                  type="number"
                  value={state.rates.boothSqm}
                  onChange={(e) =>
                    setState({ ...state, rates: { ...state.rates, boothSqm: Number(e.target.value) } })
                  }
                  className="w-full bg-[#222729] border border-[#303638] rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleExportJson}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C5F36B] text-[#111315] text-xs font-semibold"
              >
                <Download className="w-4 h-4" />
                <span>{t.exportBackup}</span>
              </button>
              <label className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#1A1E20] border border-[#303638] text-xs font-semibold cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>{t.importBackup}</span>
                <input type="file" accept=".json" onChange={handleImportJson} className="hidden" />
              </label>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
