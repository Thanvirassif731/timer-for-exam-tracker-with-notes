import React, { useState, useEffect, useRef } from 'react';
import { 
  Clock, Plus, Edit2, Trash2, Pin, Play, Pause, 
  RotateCcw, Check, Sparkles, BookOpen, Trash, Star, 
  Moon, Sun, AlertCircle, Volume2, Database, User as UserIcon, LogOut, Trophy, Save, Edit3, ArrowLeft, ArrowRight
} from 'lucide-react';

// Quotes database for study inspiration
const QUOTES = [
  { text: "The best way to predict the future is to invent it.", author: "Alan Kay" },
  { text: "Make it work, make it right, make it fast.", author: "Kent Beck" },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
  { text: "Amateurs sit and wait for inspiration, the rest of us just get up and go to work.", author: "Stephen King" },
  { text: "An investment in knowledge pays the best interest.", author: "Benjamin Franklin" },
  { text: "Continuous improvement is better than delayed perfection.", author: "Mark Twain" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
  { text: "The only way to learn a new programming language is by writing programs in it.", author: "Dennis Ritchie" },
  { text: "Code is like humor. When you have to explain it, it’s bad.", author: "Cory House" }
];

// Preset Badges using custom CSS and inline styled SVGs
const Presets = {
  aws: () => (
    <svg style={{ width: '100%', height: '100%', borderRadius: 'inherit' }} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="awsGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF9900" />
          <stop offset="100%" stopColor="#FF4F00" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#awsGrad)" />
      <path d="M22 64C35 72 65 72 78 64" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
      <path d="M72 60L78 64L82 56" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <text x="50" y="44" fill="#FFFFFF" fontSize="22" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">AWS</text>
    </svg>
  ),
  claude: () => (
    <svg style={{ width: '100%', height: '100%', borderRadius: 'inherit' }} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="claudeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E07A5F" />
          <stop offset="100%" stopColor="#8D3B26" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#claudeGrad)" />
      <text x="50" y="55" fill="#FFFFFF" fontSize="20" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">CLAUDE</text>
    </svg>
  ),
  gcp: () => (
    <svg style={{ width: '100%', height: '100%', borderRadius: 'inherit' }} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="gcpGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4285F4" />
          <stop offset="35%" stopColor="#34A853" />
          <stop offset="70%" stopColor="#FBBC05" />
          <stop offset="100%" stopColor="#EA4335" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#gcpGrad)" />
      <text x="50" y="55" fill="#FFFFFF" fontSize="22" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">GCP</text>
    </svg>
  ),
  azure: () => (
    <svg style={{ width: '100%', height: '100%', borderRadius: 'inherit' }} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="azGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0078D4" />
          <stop offset="100%" stopColor="#00BCF2" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#azGrad)" />
      <text x="50" y="55" fill="#FFFFFF" fontSize="20" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">AZURE</text>
    </svg>
  ),
  kubernetes: () => (
    <svg style={{ width: '100%', height: '100%', borderRadius: 'inherit' }} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="k8sGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#326CE5" />
          <stop offset="100%" stopColor="#1F4493" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#k8sGrad)" />
      <text x="50" y="55" fill="#FFFFFF" fontSize="22" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">K8s</text>
    </svg>
  ),
  generic: () => (
    <svg style={{ width: '100%', height: '100%', borderRadius: 'inherit' }} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="genGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#genGrad)" />
      <text x="50" y="55" fill="#FFFFFF" fontSize="22" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">CERT</text>
    </svg>
  )
};

// Component to render the badge (preset or custom base64 image)
function CertBadge({ logoType, logoValue }) {
  if (logoType === 'preset' && Presets[logoValue]) {
    const PresetComponent = Presets[logoValue];
    return <PresetComponent />;
  }
  if (logoType === 'custom' && logoValue) {
    return <img src={logoValue} alt="Certification Badge" style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 'inherit' }} />;
  }
  return <Presets.generic />;
}

// Default fallback data for local standalone operations (populated with sample notes & flashcards)
const DEFAULT_FALLBACK_EXAMS = [
  {
    id: '1',
    name: 'AWS Certified Solutions Architect - Associate',
    date: '2026-08-17T09:00:00',
    startDate: '2026-06-25T10:40:00',
    logoType: 'preset',
    logoValue: 'aws',
    pinned: true,
    notes: 'AWS Solutions Architect Focus Areas:\n- VPC: Stateful Security Groups vs Stateless Network ACLs (subnet level).\n- S3: Durability of 11 nines. Standard/IA/Glacier tier optimizations.\n- Databases: Aurora (relational serverless), DynamoDB (single-digit ms NoSQL scale).\n- Decoupling: SQS (polling), SNS (push/pub-sub), Kinesis (streaming data).',
    flashcards: [
      { id: 'f1', question: 'What is the primary difference between a Security Group and a Network ACL?', answer: 'Security Groups are stateful (inbound rules automatically allow response outbound) and operate at instance level. NACLs are stateless (rules explicitly required both ways) and operate at subnet level.' },
      { id: 'f2', question: 'Which AWS database service provides single-digit millisecond latency at scale?', answer: 'Amazon DynamoDB (fully managed NoSQL).' },
      { id: 'f3', question: 'How is high availability achieved for a NAT Gateway?', answer: 'NAT Gateways are zone-redundant. You must deploy separate NAT Gateways in each Availability Zone (AZ) and configure routing tables accordingly.' }
    ],
    tasks: [
      { id: 't1', text: 'Read AWS Well-Architected Framework whitepapers', completed: false },
      { id: 't2', text: 'Practice serverless architecture designing (Lambda, API Gateway)', completed: false },
      { id: 't3', text: 'Take official AWS CSA practice exams', completed: false }
    ]
  },
  {
    id: '2',
    name: 'Claude Solutions Architect Certification',
    date: '2026-11-15T10:00:00',
    startDate: '2026-07-01T09:00:00',
    logoType: 'preset',
    logoValue: 'claude',
    notes: 'Claude Architect Notes:\n- System prompts: Guide tone, guardrails, and role definitions.\n- Context windows: Large 200k tokens allowing complex analysis.\n- Prompt engineering: Use XML tags (e.g., <doc>) to structure context; prefer clear instructions.',
    flashcards: [
      { id: 'f4', question: 'Why are XML tags recommended in prompt engineering for Claude?', answer: 'They help Claude distinguish instructions, system instructions, and input context structured boundaries without confusing the LLM.' }
    ],
    tasks: [
      { id: 't4', text: 'Study Claude prompt engineering best practices', completed: false },
      { id: 't5', text: 'Explore Claude 3.5 Sonnet capabilities and system prompts', completed: false }
    ]
  },
  {
    id: '3',
    name: 'GCP Associate Cloud Engineer',
    date: '2027-02-20T14:30:00',
    startDate: '2026-10-01T09:00:00',
    logoType: 'preset',
    logoValue: 'gcp',
    notes: 'GCP Core Study Topics:\n- IAM: Roles are collection of permissions. Bounded to Users/Groups via policies.\n- Compute: GCE VM sizing, autoscaling groups.\n- GKE: Kubernetes engine configurations, node-pools.',
    flashcards: [
      { id: 'f5', question: 'What is the role of GCP Cloud Router?', answer: 'Enables dynamic route exchanges using BGP between VPC networks and external on-premise networks.' }
    ],
    tasks: [
      { id: 't6', text: 'Complete Google Qwiklabs for Kubernetes & GKE', completed: false },
      { id: 't7', text: 'Understand IAM permissions and Cloud CLI commands', completed: false }
    ]
  }
];

export default function App() {
  // DB status tracking ('checking' | 'connected' | 'offline')
  const [dbStatus, setDbStatus] = useState('checking');

  // User auth state variables
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('cert7_token') || null);
  const [stats, setStats] = useState({ achievements: [], totalMinutes: 0, completedTasks: 0, certCount: 0 });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState('signin'); // 'signin' | 'signup'
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [localAvatar, setLocalAvatar] = useState(() => localStorage.getItem('cert7_guest_avatar') || '');

  // Achieved Certifications management state
  const [localAchievedCerts, setLocalAchievedCerts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('cert7_guest_achieved') || '[]');
    } catch (e) {
      return [];
    }
  });
  const [isAddingCert, setIsAddingCert] = useState(false);
  const [newCertName, setNewCertName] = useState('');
  const [newCertDate, setNewCertDate] = useState('');
  const [newCertLink, setNewCertLink] = useState('');
  const [newCertLogoType, setNewCertLogoType] = useState('preset');
  const [newCertLogoValue, setNewCertLogoValue] = useState('aws');
  const [profileTab, setProfileTab] = useState('stats'); // 'stats' | 'cleared'

  // Combined getter for UI
  const achievedCerts = user ? (user.achievedCerts || []) : localAchievedCerts;

  // Form auth controls
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Primary Exam lists & layouts
  const [exams, setExams] = useState([]);
  const [theme, setTheme] = useState(() => localStorage.getItem('aegis_prep_theme') || 'midnight');
  const [selectedExamId, setSelectedExamId] = useState(null);
  
  // Right utility panel tabs state ('checklist' | 'notes' | 'flashcards')
  const [utilityTab, setUtilityTab] = useState('checklist');
  const [notesText, setNotesText] = useState('');
  const [isSavingNotes, setIsSavingNotes] = useState(false);

  // Flashcards state
  const [flashcardsSubTab, setFlashcardsSubTab] = useState('review'); // 'review' | 'manage'
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [flashcardFlipped, setFlashcardFlipped] = useState(false);
  const [newFlashcardQ, setNewFlashcardQ] = useState('');
  const [newFlashcardA, setNewFlashcardA] = useState('');

  // Pomodoro Study Timer state (25 mins Work / 5 mins Break)
  const [pomodoro, setPomodoro] = useState({
    time: 1500, // 25 * 60
    mode: 'work',
    active: false
  });

  // Sound ambience states (using Web Audio API synthesizers)
  const [playingSound, setPlayingSound] = useState(null);
  const [volume, setVolume] = useState(0.3);
  
  // Quote Rotator
  const [quoteIndex, setQuoteIndex] = useState(0);

  // Time ticker state to trigger clock updates
  const [ticker, setTicker] = useState(Date.now());

  // Modal Control states for Exam Crud
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState(null);

  // New Exam Form states
  const [formName, setFormName] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formStartDate, setFormStartDate] = useState('');
  const [logoType, setLogoType] = useState('preset');
  const [logoValue, setLogoValue] = useState('aws');

  // Checklist task input state
  const [newTaskText, setNewTaskText] = useState('');

  // Audio refs for Web Audio API synthesis
  const audioCtxRef = useRef(null);
  const noiseSourceRef = useRef(null);
  const gainNodeRef = useRef(null);
  const lfoRef = useRef(null);

  // Load profile stats when token changes
  useEffect(() => {
    if (token) {
      localStorage.setItem('cert7_token', token);
      fetchUserProfile();
    } else {
      localStorage.removeItem('cert7_token');
      setUser(null);
      loadGuestStats();
    }
    loadExams();
  }, [token]);

  // Sync to local storage only if in offline guest mode (preserves DB auth states)
  useEffect(() => {
    if (exams.length > 0 && !token) {
      localStorage.setItem('aegis_prep_exams', JSON.stringify(exams));
    }
  }, [exams, token]);

  // Sync achieved certs to localStorage only if offline guest mode
  useEffect(() => {
    if (!token) {
      localStorage.setItem('cert7_guest_achieved', JSON.stringify(localAchievedCerts));
    }
  }, [localAchievedCerts, token]);

  // Apply theme attributes to document body
  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('aegis_prep_theme', theme);
  }, [theme]);

  // Set up clock update interval (1 second)
  useEffect(() => {
    const interval = setInterval(() => {
      setTicker(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Set up quote rotation interval (30 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteIndex(prev => (prev + 1) % QUOTES.length);
    }, 30000);
    return () => clearInterval(interval);
  }, []);


  // Pomodoro Countdown Logic
  useEffect(() => {
    let interval = null;
    if (pomodoro.active && pomodoro.time > 0) {
      interval = setInterval(() => {
        setPomodoro(prev => ({ ...prev, time: prev.time - 1 }));
      }, 1000);
    } else if (pomodoro.active && pomodoro.time === 0) {
      playChime();
      
      // Auto-log 25 mins focus session on completion
      if (pomodoro.mode === 'work' && selectedExamId) {
        const currentActive = exams.find(e => e.id === selectedExamId);
        if (currentActive) {
          logFocusMinutes(currentActive.name, 25);
        }
      }

      const nextMode = pomodoro.mode === 'work' ? 'break' : 'work';
      const nextTime = nextMode === 'work' ? 1500 : 300;
      setPomodoro({
        mode: nextMode,
        time: nextTime,
        active: true
      });
    }
    return () => clearInterval(interval);
  }, [pomodoro.active, pomodoro.time, pomodoro.mode, selectedExamId, exams]);

  // Clean up Web Audio on component unmount
  useEffect(() => {
    return () => {
      stopAmbience();
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
    };
  }, []);

  // API Call: Fetch User Profile
  const fetchUserProfile = async () => {
    try {
      const res = await fetch('/api/auth/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setStats(data.stats);
      } else {
        setToken(null);
      }
    } catch (e) {
      console.error('Error fetching user profile:', e);
    }
  };

  // Local Recalculator for guest profile details
  const loadGuestStats = () => {
    const guestStudy = JSON.parse(localStorage.getItem('cert7_guest_study') || '{}');
    let totalMinutes = 0;
    for (const mins of Object.values(guestStudy)) {
      totalMinutes += mins;
    }

    const localExams = JSON.parse(localStorage.getItem('aegis_prep_exams') || '[]');
    const certCount = localExams.length || DEFAULT_FALLBACK_EXAMS.length;

    const achievements = [];
    if (certCount >= 1) {
      achievements.push({
        id: 'first_step',
        title: 'First Step',
        description: 'Created your first certification timer.',
        icon: 'Trophy',
        unlocked: true,
        color: '#6366f1'
      });
    }
    if (totalMinutes >= 25) {
      achievements.push({
        id: 'focus_rookie',
        title: 'Focus Rookie',
        description: 'Logged 25+ minutes of focus time.',
        icon: 'Clock',
        unlocked: true,
        color: '#10b981'
      });
    }
    if (totalMinutes >= 250) {
      achievements.push({
        id: 'deep_work_master',
        title: 'Deep Work Master',
        description: 'Logged 4+ hours of focus study.',
        icon: 'Sparkles',
        unlocked: true,
        color: '#f59e0b'
      });
    }

    // Task completion counts
    let completedTasks = 0;
    const targetExams = localExams.length > 0 ? localExams : DEFAULT_FALLBACK_EXAMS;
    targetExams.forEach(exam => {
      if (exam.tasks) {
        completedTasks += exam.tasks.filter(t => t.completed).length;
      }
    });

    if (completedTasks >= 3) {
      achievements.push({
        id: 'syllabus_crusher',
        title: 'Syllabus Crusher',
        description: 'Completed 3+ checklist goals.',
        icon: 'BookOpen',
        unlocked: true,
        color: '#a855f7'
      });
    }

    setStats({
      achievements,
      totalMinutes,
      completedTasks,
      certCount
    });
  };

  // API Call: Fetch Exams list (either user-scoped or guest)
  const loadExams = async () => {
    setDbStatus('checking');
    try {
      const headers = {};
      const activeToken = token || localStorage.getItem('cert7_token');
      if (activeToken) {
        headers['Authorization'] = `Bearer ${activeToken}`;
      }

      const res = await fetch('/api/exams', { headers });
      if (!res.ok) throw new Error('API server issue');
      const data = await res.json();
      setExams(data);
      setDbStatus('connected');
      
      if (data.length > 0) {
        const pinned = data.find(e => e.pinned);
        setSelectedExamId(prev => {
          if (data.some(e => e.id === prev)) return prev;
          return pinned ? pinned.id : data[0].id;
        });
      } else {
        setSelectedExamId(null);
      }
    } catch (e) {
      console.warn('Backend API server offline. Falling back to LocalStorage:', e.message);
      setDbStatus('offline');
      
      // LocalStorage fallback loading
      const saved = localStorage.getItem('aegis_prep_exams');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setExams(parsed);
          if (parsed.length > 0) {
            const pinned = parsed.find(e => e.pinned);
            setSelectedExamId(prev => {
              if (parsed.some(e => e.id === prev)) return prev;
              return pinned ? pinned.id : parsed[0].id;
            });
          }
        } catch (err) {
          setExams(DEFAULT_FALLBACK_EXAMS);
          setSelectedExamId('1');
        }
      } else {
        setExams(DEFAULT_FALLBACK_EXAMS);
        setSelectedExamId('1');
      }
    }
  };

  // Log Focus time spent
  const logFocusMinutes = async (examName, minutes) => {
    alert(`🎉 Great job! You completed a Pomodoro study session and logged ${minutes} minutes for "${examName}"!`);
    
    if (token && dbStatus === 'connected') {
      try {
        const res = await fetch('/api/auth/log-study-time', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ examName, minutes })
        });
        if (res.ok) {
          const data = await res.json();
          setUser(prev => ({ ...prev, studyTime: data.studyTime }));
          setStats(data.stats);
        }
      } catch (err) {
        console.error('Failed db focus log study time sync', err);
      }
    } else {
      // Guest local storage study time tracking
      const guestStudy = JSON.parse(localStorage.getItem('cert7_guest_study') || '{}');
      const current = guestStudy[examName] || 0;
      guestStudy[examName] = current + minutes;
      localStorage.setItem('cert7_guest_study', JSON.stringify(guestStudy));
      loadGuestStats();
    }
  };

  // Sync to database on auth signup/signin
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');

    const isSignUp = authTab === 'signup';
    const endpoint = isSignUp ? '/api/auth/signup' : '/api/auth/signin';
    const payload = isSignUp 
      ? { name: authName, email: authEmail, password: authPassword }
      : { email: authEmail, password: authPassword };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      setToken(data.token);
      setUser(data.user);
      setIsAuthModalOpen(false);

      // Sync guest exams and achieved certs from localStorage if any exist
      const localExamsRaw = localStorage.getItem('aegis_prep_exams');
      const localCertsRaw = localStorage.getItem('cert7_guest_achieved');
      const localExams = localExamsRaw ? JSON.parse(localExamsRaw) : [];
      const localAchievedCertsData = localCertsRaw ? JSON.parse(localCertsRaw) : [];

      if (localExams.length > 0 || localAchievedCertsData.length > 0) {
        try {
          console.log('Syncing local data to your account...');
          await fetch('/api/auth/sync', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${data.token}`
            },
            body: JSON.stringify({ 
              localExams, 
              localAchievedCerts: localAchievedCertsData 
            })
          });
          localStorage.removeItem('aegis_prep_exams');
          localStorage.removeItem('cert7_guest_achieved');
          setLocalAchievedCerts([]);
        } catch (err) {
          console.error('Failed data migration syncing', err);
        }
      }

      // Sync guest study logs to member account
      const guestStudy = localStorage.getItem('cert7_guest_study');
      if (guestStudy) {
        try {
          const parsed = JSON.parse(guestStudy);
          for (const [examName, minutes] of Object.entries(parsed)) {
            await fetch('/api/auth/log-study-time', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${data.token}`
              },
              body: JSON.stringify({ examName, minutes })
            });
          }
          localStorage.removeItem('cert7_guest_study');
        } catch (err) {
          console.error('Failed study log migration sync', err);
        }
      }

      // Sync guest avatar if one exists
      const localAvatarData = localStorage.getItem('cert7_guest_avatar');
      if (localAvatarData) {
        try {
          await fetch('/api/auth/profile/avatar', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${data.token}`
            },
            body: JSON.stringify({ avatar: localAvatarData })
          });
          localStorage.removeItem('cert7_guest_avatar');
          setLocalAvatar('');
        } catch (err) {
          console.error('Failed to sync guest avatar', err);
        }
      }

      // Reload profile metrics and exams
      await loadExams();
      
      // Refresh profile state
      try {
        const profileRes = await fetch('/api/auth/profile', {
          headers: { 'Authorization': `Bearer ${data.token}` }
        });
        if (profileRes.ok) {
          const profileData = await profileRes.json();
          setUser(profileData.user);
          setStats(profileData.stats);
        }
      } catch (e) {
        console.error('Error refreshing profile after sync:', e);
      }

      setAuthName('');
      setAuthEmail('');
      setAuthPassword('');
    } catch (err) {
      setAuthError(err.message);
    }
  };

  // Sign out
  const handleSignOut = () => {
    if (confirm("Are you sure you want to sign out? Your session details will be cleared locally.")) {
      setToken(null);
      setIsProfileOpen(false);
      localStorage.removeItem('cert7_token');
    }
  };

  // Toggle Pinned status (and sync with MongoDB or local)
  const togglePin = async (examId) => {
    const targetExam = exams.find(e => e.id === examId);
    if (!targetExam) return;

    const updatedPinnedStatus = !targetExam.pinned;
    
    // Create optimistic local update mapping
    const nextExams = exams.map(e => ({
      ...e,
      pinned: e.id === examId ? updatedPinnedStatus : false
    }));
    setExams(nextExams);

    if (dbStatus === 'connected' && token) {
      try {
        await fetch(`/api/exams/${examId}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ ...targetExam, pinned: updatedPinnedStatus })
        });
        loadExams();
      } catch (err) {
        console.error('Error syncing pin to database', err);
      }
    }
  };

  // Add / Edit Modal Controls
  const openAddModal = () => {
    setEditingExam(null);
    setFormName('');
    setFormDate('');
    setFormStartDate('');
    setLogoType('preset');
    setLogoValue('aws');
    setIsModalOpen(true);
  };

  const openEditModal = (exam) => {
    setEditingExam(exam);
    setFormName(exam.name);
    const fmtDate = exam.date ? exam.date.substring(0, 16) : '';
    const fmtStartDate = exam.startDate ? exam.startDate.substring(0, 16) : '';
    setFormDate(fmtDate);
    setFormStartDate(fmtStartDate);
    setLogoType(exam.logoType || 'preset');
    setLogoValue(exam.logoValue || 'aws');
    setIsModalOpen(true);
  };

  // Custom Logo upload handler with Canvas resize compression
  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 120;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_SIZE) {
            height *= MAX_SIZE / width;
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            width = MAX_SIZE;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
        setLogoType('custom');
        setLogoValue(compressedDataUrl);
      };
      img.src = readerEvent.target.result;
    };
    reader.readAsDataURL(file);
  };

  // Form Exam Save (Create or Edit)
  const handleSaveExam = async (e) => {
    e.preventDefault();
    if (!formName.trim() || !formDate) return;

    const payload = {
      name: formName,
      date: formDate,
      startDate: formStartDate || null,
      logoType,
      logoValue,
      pinned: editingExam ? editingExam.pinned : exams.length === 0,
      notes: editingExam ? editingExam.notes : '',
      flashcards: editingExam ? editingExam.flashcards : [],
      tasks: editingExam ? editingExam.tasks : []
    };

    if (dbStatus === 'connected' && token) {
      try {
        const url = editingExam ? `/api/exams/${editingExam.id}` : '/api/exams';
        const method = editingExam ? 'PUT' : 'POST';
        const res = await fetch(url, {
          method,
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('API save error');
        await loadExams();
      } catch (err) {
        console.error('Failed database sync. Saving locally.', err);
        saveOptimisticLocal(payload);
      }
    } else {
      saveOptimisticLocal(payload);
    }

    setIsModalOpen(false);
    setEditingExam(null);
  };

  const saveOptimisticLocal = (payload) => {
    if (editingExam) {
      setExams(prev => prev.map(e => e.id === editingExam.id ? {
        ...e,
        ...payload
      } : e));
    } else {
      const newExam = {
        id: Date.now().toString(),
        ...payload
      };
      setExams(prev => [...prev, newExam]);
      if (exams.length === 0) {
        setSelectedExamId(newExam.id);
      }
    }
  };

  // Delete Exam
  const handleDeleteExam = async (examId) => {
    if (!confirm("Are you sure you want to delete this exam countdown?")) return;

    const remaining = exams.filter(e => e.id !== examId);
    setExams(remaining);
    if (selectedExamId === examId) {
      setSelectedExamId(remaining[0] ? remaining[0].id : null);
    }

    if (dbStatus === 'connected' && token) {
      try {
        await fetch(`/api/exams/${examId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        loadExams();
      } catch (err) {
        console.error('Failed database delete sync.', err);
      }
    }
  };

  // Handle custom profile photo avatar upload (with Canvas compression)
  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 120;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_SIZE) {
            height *= MAX_SIZE / width;
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            width = MAX_SIZE;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
        saveAvatar(compressedDataUrl);
      };
      img.src = readerEvent.target.result;
    };
    reader.readAsDataURL(file);
  };

  const saveAvatar = async (base64Avatar) => {
    if (token && dbStatus === 'connected') {
      try {
        const res = await fetch('/api/auth/profile/avatar', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ avatar: base64Avatar })
        });
        if (res.ok) {
          const data = await res.json();
          setUser(prev => ({ ...prev, avatar: data.avatar }));
        }
      } catch (err) {
        console.error('Error saving avatar to database:', err);
      }
    } else {
      // Guest local storage mode
      setLocalAvatar(base64Avatar);
      localStorage.setItem('cert7_guest_avatar', base64Avatar);
    }
  };

  // Handle custom badge logo upload for achieved certifications (with Canvas compression)
  const handleCertLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_SIZE = 120;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_SIZE) {
            height *= MAX_SIZE / width;
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width *= MAX_SIZE / height;
            width = MAX_SIZE;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
        setNewCertLogoType('custom');
        setNewCertLogoValue(compressedDataUrl);
      };
      img.src = readerEvent.target.result;
    };
    reader.readAsDataURL(file);
  };

  // Add achieved certification
  const handleAddAchievedCert = async (e) => {
    e.preventDefault();
    if (!newCertName.trim() || !newCertDate) return;

    const payload = {
      name: newCertName.trim(),
      date: newCertDate,
      link: newCertLink.trim(),
      logoType: newCertLogoType,
      logoValue: newCertLogoValue
    };

    if (token && dbStatus === 'connected') {
      try {
        const res = await fetch('/api/auth/profile/certifications', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const updatedCerts = await res.json();
          setUser(prev => ({ ...prev, achievedCerts: updatedCerts }));
          // Refresh profile metrics
          fetchUserProfile();
        }
      } catch (err) {
        console.error('Failed to save certification to db', err);
      }
    } else {
      // Guest local storage mode
      const newCert = {
        id: Date.now().toString(),
        ...payload
      };
      const updated = [...localAchievedCerts, newCert];
      setLocalAchievedCerts(updated);
      localStorage.setItem('cert7_guest_achieved', JSON.stringify(updated));
    }

    // Reset fields
    setNewCertName('');
    setNewCertDate('');
    setNewCertLink('');
    setNewCertLogoType('preset');
    setNewCertLogoValue('aws');
    setIsAddingCert(false);
  };

  // Delete achieved certification
  const handleDeleteAchievedCert = async (certId) => {
    if (!confirm("Are you sure you want to remove this achieved certification?")) return;

    if (token && dbStatus === 'connected') {
      try {
        const res = await fetch(`/api/auth/profile/certifications/${certId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const updatedCerts = await res.json();
          setUser(prev => ({ ...prev, achievedCerts: updatedCerts }));
          // Refresh profile metrics
          fetchUserProfile();
        }
      } catch (err) {
        console.error('Failed to delete certification from db', err);
      }
    } else {
      // Guest local storage mode
      const updated = localAchievedCerts.filter(c => c.id !== certId);
      setLocalAchievedCerts(updated);
      localStorage.setItem('cert7_guest_achieved', JSON.stringify(updated));
    }
  };

  // Syllabus Checklist managers
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskText.trim() || !selectedExamId) return;

    if (!activeExam) return;

    const newTask = {
      id: Date.now().toString(),
      text: newTaskText.trim(),
      completed: false
    };

    const updatedTasks = [...(activeExam.tasks || []), newTask];
    const updatedExam = { ...activeExam, tasks: updatedTasks };

    setExams(prev => prev.map(e => e.id === selectedExamId ? updatedExam : e));
    setNewTaskText('');

    if (dbStatus === 'connected' && token) {
      try {
        await fetch(`/api/exams/${selectedExamId}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(updatedExam)
        });
      } catch (err) {
        console.error('Failed DB update task sync.', err);
      }
    }
  };

  const toggleTaskCompleted = async (taskId) => {
    if (!activeExam) return;

    const updatedTasks = activeExam.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t);
    const updatedExam = { ...activeExam, tasks: updatedTasks };

    setExams(prev => prev.map(e => e.id === selectedExamId ? updatedExam : e));

    if (dbStatus === 'connected' && token) {
      try {
        await fetch(`/api/exams/${selectedExamId}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(updatedExam)
        });
      } catch (err) {
        console.error('Failed DB update task completed sync.', err);
      }
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!activeExam) return;

    const updatedTasks = activeExam.tasks.filter(t => t.id !== taskId);
    const updatedExam = { ...activeExam, tasks: updatedTasks };

    setExams(prev => prev.map(e => e.id === selectedExamId ? updatedExam : e));

    if (dbStatus === 'connected' && token) {
      try {
        await fetch(`/api/exams/${selectedExamId}`, {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(updatedExam)
        });
      } catch (err) {
        console.error('Failed DB task delete sync.', err);
      }
    }
  };

  // Study Notes saving logic
  const handleSaveNotes = async () => {
    if (!activeExam) return;
    setIsSavingNotes(true);

    const updatedExam = { ...activeExam, notes: notesText };
    setExams(prev => prev.map(e => e.id === selectedExamId ? updatedExam : e));

    if (dbStatus === 'connected' && token) {
      try {
        await fetch(`/api/exams/${selectedExamId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(updatedExam)
        });
      } catch (err) {
        console.error('Failed DB notes saving sync', err);
      }
    }

    setTimeout(() => {
      setIsSavingNotes(false);
    }, 800);
  };

  // Flashcards CRUD operations
  const handleAddFlashcard = async (e) => {
    e.preventDefault();
    if (!newFlashcardQ.trim() || !newFlashcardA.trim() || !activeExam) return;

    const newCard = {
      id: Date.now().toString(),
      question: newFlashcardQ.trim(),
      answer: newFlashcardA.trim()
    };

    const updatedCards = [...(activeExam.flashcards || []), newCard];
    const updatedExam = { ...activeExam, flashcards: updatedCards };

    setExams(prev => prev.map(e => e.id === selectedExamId ? updatedExam : e));
    setNewFlashcardQ('');
    setNewFlashcardA('');

    if (dbStatus === 'connected' && token) {
      try {
        await fetch(`/api/exams/${selectedExamId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(updatedExam)
        });
      } catch (err) {
        console.error('Failed DB adding flashcard sync', err);
      }
    }
  };

  const handleDeleteFlashcard = async (cardId) => {
    if (!activeExam) return;

    const updatedCards = activeExam.flashcards.filter(c => c.id !== cardId);
    const updatedExam = { ...activeExam, flashcards: updatedCards };

    setExams(prev => prev.map(e => e.id === selectedExamId ? updatedExam : e));
    
    // Reset index safely if deck shrinks
    if (flashcardIndex >= updatedCards.length && updatedCards.length > 0) {
      setFlashcardIndex(updatedCards.length - 1);
    }
    setFlashcardFlipped(false);

    if (dbStatus === 'connected' && token) {
      try {
        await fetch(`/api/exams/${selectedExamId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(updatedExam)
        });
      } catch (err) {
        console.error('Failed DB deleting flashcard sync', err);
      }
    }
  };

  // Navigation functions for study mode
  const nextFlashcard = () => {
    if (!activeExam || !activeExam.flashcards || activeExam.flashcards.length === 0) return;
    setFlashcardFlipped(false);
    setTimeout(() => {
      setFlashcardIndex(prev => (prev + 1) % activeExam.flashcards.length);
    }, 150);
  };

  const prevFlashcard = () => {
    if (!activeExam || !activeExam.flashcards || activeExam.flashcards.length === 0) return;
    setFlashcardFlipped(false);
    setTimeout(() => {
      setFlashcardIndex(prev => (prev - 1 + activeExam.flashcards.length) % activeExam.flashcards.length);
    }, 150);
  };

  // Web Audio Ambient Synthesizer Functions
  const stopAmbience = () => {
    if (noiseSourceRef.current) {
      try {
        noiseSourceRef.current.stop();
      } catch (e) {}
      noiseSourceRef.current.disconnect();
      noiseSourceRef.current = null;
    }
    if (lfoRef.current) {
      try {
        lfoRef.current.stop();
      } catch (e) {}
      lfoRef.current.disconnect();
      lfoRef.current = null;
    }
    setPlayingSound(null);
  };

  const startAmbience = (type) => {
    stopAmbience();

    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }

    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const bufferSize = 2 * ctx.sampleRate;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'white') {
        output[i] = white;
      } else if (type === 'brown' || type === 'ocean' || type === 'rain') {
        output[i] = (lastOut + (0.025 * white)) / 1.025;
        lastOut = output[i];
        output[i] *= 3.5;
        
        if (type === 'rain' && Math.random() < 0.0012) {
          output[i] += (Math.random() * 2 - 1) * 0.45;
        }
      }
    }

    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;

    const gain = ctx.createGain();
    gain.gain.value = volume;

    if (type === 'ocean') {
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.08;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = volume * 0.4;
      
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      lfo.start();
      lfoRef.current = lfo;
    }

    source.connect(gain);
    gain.connect(ctx.destination);
    source.start();

    noiseSourceRef.current = source;
    gainNodeRef.current = gain;
    setPlayingSound(type);
  };

  const handleVolumeChange = (e) => {
    const nextVol = parseFloat(e.target.value);
    setVolume(nextVol);
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.setValueAtTime(nextVol, audioCtxRef.current ? audioCtxRef.current.currentTime : 0);
    }
  };

  const playChime = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc1.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.2);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(261.63, ctx.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(523.25, ctx.currentTime + 0.2);

    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.4, ctx.currentTime + 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc1.start();
    osc2.start();
    osc1.stop(ctx.currentTime + 1.5);
    osc2.stop(ctx.currentTime + 1.5);
  };

  // Countdown calculations
  const calculateTimeRemaining = (targetDateStr) => {
    const diff = new Date(targetDateStr).getTime() - ticker;
    if (diff <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
    }
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((diff % (1000 * 60)) / 1000),
      expired: false
    };
  };

  // Prep progress calculations
  const calculateProgress = (exam) => {
    if (!exam.startDate) return 0;
    const start = new Date(exam.startDate).getTime();
    const end = new Date(exam.date).getTime();
    if (ticker >= end) return 100;
    if (ticker <= start) return 0;
    
    const total = end - start;
    const elapsed = ticker - start;
    return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
  };

  // Keep notes textarea in sync when active exam changes
  const activeExam = exams.find(e => e.id === selectedExamId);
  const featuredCountdown = activeExam ? calculateTimeRemaining(activeExam.date) : null;
  const featuredProgress = activeExam ? calculateProgress(activeExam) : 0;
  
  useEffect(() => {
    if (activeExam) {
      setNotesText(activeExam.notes || '');
      // Reset flashcard navigation index
      setFlashcardIndex(0);
      setFlashcardFlipped(false);
    } else {
      setNotesText('');
    }
  }, [selectedExamId, exams]);

  // Format local live clock for the footer
  const formatLiveClock = (timeMs) => {
    return new Date(timeMs).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'medium'
    });
  };

  // Format Pomodoro Time MM:SS
  const formatPomodoroTime = () => {
    const mins = Math.floor(pomodoro.time / 60);
    const secs = pomodoro.time % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Map achievement icon name to Lucide components
  const renderAchievementIcon = (iconName, color) => {
    const props = { size: 18, style: { color } };
    switch (iconName) {
      case 'Trophy': return <Trophy {...props} />;
      case 'Clock': return <Clock {...props} />;
      case 'Sparkles': return <Sparkles {...props} />;
      case 'BookOpen': return <BookOpen {...props} />;
      case 'Check': return <Check {...props} />;
      default: return <Star {...props} />;
    }
  };

  // Flashcards navigation counts
  const totalCards = activeExam && activeExam.flashcards ? activeExam.flashcards.length : 0;
  const currentCard = totalCards > 0 ? activeExam.flashcards[flashcardIndex] : null;

  return (
    <div className="app-wrapper">
      {/* HEADER NAVBAR */}
      <header>
        <div className="brand-section">
          <div className="brand-logo">
            <Clock size={22} />
          </div>
          <div className="brand-title">
            <h1>Cert7</h1>
            <p>Smart Certification Countdown Dashboard</p>
          </div>
        </div>

        {/* Database Sync Status Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', padding: '0.25rem 0.6rem', borderRadius: '20px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)' }}>
          <Database size={12} color={dbStatus === 'connected' ? 'var(--success)' : '#f59e0b'} />
          <span style={{ color: dbStatus === 'connected' ? 'var(--success)' : '#f59e0b', fontWeight: 'bold' }}>
            {dbStatus === 'checking' && 'Checking connection...'}
            {dbStatus === 'connected' && 'MongoDB Connected (Compass)'}
            {dbStatus === 'offline' && 'Offline LocalStorage Mode'}
          </span>
        </div>

        <div className="header-controls">
          {/* Quote Widget */}
          <div className="quote-widget">
            <Sparkles size={16} className="quote-icon" />
            <div className="quote-content" onClick={() => setQuoteIndex(prev => (prev + 1) % QUOTES.length)} style={{ cursor: 'pointer' }}>
              <p className="quote-text">"{QUOTES[quoteIndex].text}"</p>
              <p className="quote-author">— {QUOTES[quoteIndex].author}</p>
            </div>
          </div>

          {/* Theme Selector */}
          <div className="theme-selector">
            <Moon size={14} />
            <select value={theme} onChange={(e) => setTheme(e.target.value)}>
              <option value="midnight">Midnight Slate</option>
              <option value="cyberpunk">Cyberpunk Gold</option>
              <option value="emerald">Emerald Zen</option>
              <option value="rose">Sunset Rose</option>
            </select>
          </div>

          {/* User Section (Sign In or Profile Button) */}
          <div 
            className="profile-avatar-btn" 
            onClick={() => setIsProfileOpen(true)}
            title={user ? "Open Profile & Achievements" : "Open Guest Profile & Stats"}
            style={{ overflow: 'hidden', padding: 0 }}
          >
            {user && user.avatar ? (
              <img src={user.avatar} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : !user && localAvatar ? (
              <img src={localAvatar} alt="Guest Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span>{user ? user.name.charAt(0).toUpperCase() : 'G'}</span>
            )}
          </div>

          {!user && (
            <button className="btn btn-secondary" onClick={() => { setAuthTab('signin'); setAuthError(''); setIsAuthModalOpen(true); }}>
              <UserIcon size={14} /> Sign In
            </button>
          )}

          <button className="btn btn-primary" onClick={openAddModal}>
            <Plus size={16} /> Add Certification
          </button>
        </div>
      </header>

      {/* NO EXAMS CREATED EMPTY STATE */}
      {exams.length === 0 ? (
        <div className="glass-card empty-state">
          <AlertCircle size={48} className="empty-state-icon" />
          <h4>No Countdown Timers Yet</h4>
          <p>Kickstart your exam preparations by adding your target certifications and dates.</p>
          <button className="btn btn-primary" onClick={openAddModal}>
            Create My First Timer
          </button>
        </div>
      ) : (
        <>
          {/* FEATURED EXAM SECTION */}
          <div className="featured-layout">
            
            {/* Primary Featured Countdown Clock */}
            {activeExam && (
              <div className="glass-card featured-widget">
                <div className="featured-header">
                  <div className="card-info">
                    <div className="cert-badge-large">
                      <CertBadge logoType={activeExam.logoType} logoValue={activeExam.logoValue} />
                    </div>
                    <div className="featured-details">
                      <h2>{activeExam.name}</h2>
                      <div className="target-badge">
                        <Clock size={12} /> Target: {formatDatePretty(activeExam.date)}
                      </div>
                    </div>
                  </div>

                  <div className="featured-actions">
                    <button 
                      className={`action-btn ${activeExam.pinned ? 'active' : ''}`}
                      onClick={() => togglePin(activeExam.id)}
                      title={activeExam.pinned ? "Pinned to Top" : "Pin to Top"}
                    >
                      <Pin size={16} style={{ transform: activeExam.pinned ? 'rotate(45deg)' : 'none' }} />
                    </button>
                    <button className="action-btn" onClick={() => openEditModal(activeExam)} title="Edit Exam">
                      <Edit2 size={16} />
                    </button>
                    <button className="action-btn" onClick={() => handleDeleteExam(activeExam.id)} title="Delete Exam">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* Main Digital Clock */}
                {featuredCountdown && (
                  <div>
                    {featuredCountdown.expired ? (
                      <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--success)' }}>
                        <h3 style={{ fontSize: '2rem', fontWeight: 800 }}>🎉 Exam Date Reached!</h3>
                        <p style={{ color: 'var(--text-muted)' }}>Good luck on your certification exam! You got this.</p>
                      </div>
                    ) : (
                      <div className="countdown-container">
                        <div className="countdown-block">
                          <div className="countdown-val">{featuredCountdown.days.toString().padStart(2, '0')}</div>
                          <div className="countdown-label">Days</div>
                        </div>
                        <div className="countdown-block">
                          <div className="countdown-val">{featuredCountdown.hours.toString().padStart(2, '0')}</div>
                          <div className="countdown-label">Hours</div>
                        </div>
                        <div className="countdown-block">
                          <div className="countdown-val">{featuredCountdown.minutes.toString().padStart(2, '0')}</div>
                          <div className="countdown-label">Mins</div>
                        </div>
                        <div className="countdown-block">
                          <div className="countdown-val">{featuredCountdown.seconds.toString().padStart(2, '0')}</div>
                          <div className="countdown-label">Secs</div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Progress Tracker bar */}
                {activeExam.startDate && !featuredCountdown.expired && (
                  <div className="progress-section">
                    <div className="progress-info">
                      <span>Preparation Progress</span>
                      <span>{featuredProgress}% Elapsed</span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${featuredProgress}%` }} />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* UTILITY PANEL: POMODORO & BACKGROUND AUDIO & TABS */}
            <div className="utility-panel">
              
              {/* Pomodoro Focus Study widget */}
              <div className="glass-card pomodoro-widget">
                <div className="widget-title">
                  <Clock size={16} style={{ color: 'var(--accent)' }} />
                  <span>Pomodoro Study Companion</span>
                </div>
                <div className="pomodoro-status">
                  {pomodoro.mode === 'work' ? '📚 Focus Mode' : '☕ Quick Break'}
                </div>
                <div className="pomodoro-display">
                  {formatPomodoroTime()}
                </div>
                <div className="pomodoro-controls">
                  <button 
                    className="pomodoro-btn" 
                    onClick={() => setPomodoro(prev => ({ ...prev, active: !prev.active }))}
                  >
                    {pomodoro.active ? <Pause size={12} style={{ display: 'inline', marginRight: '4px' }} /> : <Play size={12} style={{ display: 'inline', marginRight: '4px' }} />}
                    {pomodoro.active ? 'Pause' : 'Start'}
                  </button>
                  <button 
                    className="pomodoro-btn" 
                    onClick={() => setPomodoro(prev => ({ ...prev, active: false, time: prev.mode === 'work' ? 1500 : 300 }))}
                  >
                    <RotateCcw size={12} style={{ display: 'inline', marginRight: '4px' }} />
                    Reset
                  </button>
                  {activeExam && (
                    <button 
                      className="pomodoro-btn" 
                      style={{ background: 'rgba(var(--accent-rgb), 0.1)', color: 'var(--text-primary)', border: '1px solid var(--accent)' }}
                      onClick={() => logFocusMinutes(activeExam.name, 25)}
                    >
                      <Sparkles size={12} style={{ display: 'inline', marginRight: '4px' }} />
                      Log 25m Focus
                    </button>
                  )}
                </div>
              </div>

              {/* Study Ambient Audio widget */}
              <div className="glass-card ambience-widget">
                <div className="widget-title">
                  <Volume2 size={16} style={{ color: 'var(--accent)' }} />
                  <span>Ambient Audio Generator</span>
                </div>
                <div className="sound-grid">
                  <button 
                    className={`sound-btn ${playingSound === 'brown' ? 'active' : ''}`}
                    onClick={() => playingSound === 'brown' ? stopAmbience() : startAmbience('brown')}
                  >
                    🤎 Brown Noise
                  </button>
                  <button 
                    className={`sound-btn ${playingSound === 'rain' ? 'active' : ''}`}
                    onClick={() => playingSound === 'rain' ? stopAmbience() : startAmbience('rain')}
                  >
                    🌧️ Rain Noise
                  </button>
                  <button 
                    className={`sound-btn ${playingSound === 'ocean' ? 'active' : ''}`}
                    onClick={() => playingSound === 'ocean' ? stopAmbience() : startAmbience('ocean')}
                  >
                    🌊 Deep Ocean
                  </button>
                  <button 
                    className={`sound-btn ${playingSound === 'white' ? 'active' : ''}`}
                    onClick={() => playingSound === 'white' ? stopAmbience() : startAmbience('white')}
                  >
                    🤍 White Noise
                  </button>
                </div>

                {playingSound && (
                  <div className="volume-slider">
                    <Volume2 size={12} />
                    <input 
                      type="range" 
                      min="0" 
                      max="1" 
                      step="0.05" 
                      value={volume} 
                      onChange={handleVolumeChange} 
                    />
                  </div>
                )}
              </div>

              {/* TABBED CONSOLE WIDGET (Syllabus, Notes, Flashcards) */}
              {activeExam && (
                <div className="glass-card">
                  <div className="utility-tabs">
                    <button 
                      className={`utility-tab-btn ${utilityTab === 'checklist' ? 'active' : ''}`}
                      onClick={() => setUtilityTab('checklist')}
                    >
                      Checklist
                    </button>
                    <button 
                      className={`utility-tab-btn ${utilityTab === 'notes' ? 'active' : ''}`}
                      onClick={() => setUtilityTab('notes')}
                    >
                      Study Notes
                    </button>
                    <button 
                      className={`utility-tab-btn ${utilityTab === 'flashcards' ? 'active' : ''}`}
                      onClick={() => setUtilityTab('flashcards')}
                    >
                      Flashcards
                    </button>
                  </div>

                  {/* 1. Checklist Goals tab */}
                  {utilityTab === 'checklist' && (
                    <div className="checklist-widget">
                      <form onSubmit={handleAddTask} className="task-input-container">
                        <input 
                          type="text" 
                          className="task-input" 
                          placeholder="Add study task..." 
                          value={newTaskText}
                          onChange={(e) => setNewTaskText(e.target.value)}
                        />
                        <button type="submit" className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', borderRadius: '8px' }}>
                          Add
                        </button>
                      </form>

                      <ul className="task-list">
                        {(activeExam.tasks || []).map((task, index) => (
                          <li key={task.id || task._id || index} className={`task-item ${task.completed ? 'completed' : ''}`}>
                            <input 
                              type="checkbox" 
                              className="task-checkbox" 
                              checked={task.completed}
                              onChange={() => toggleTaskCompleted(task.id)}
                            />
                            <span className="task-text">{task.text}</span>
                            <button className="task-delete" onClick={() => handleDeleteTask(task.id)}>
                              <Trash size={12} />
                            </button>
                          </li>
                        ))}
                        {(activeExam.tasks || []).length === 0 && (
                          <li key="empty" style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', padding: '1rem 0' }}>
                            No goals added yet. Define checklist items to track syllabus progress!
                          </li>
                        )}
                      </ul>
                    </div>
                  )}

                  {/* 2. Study Notes tab */}
                  {utilityTab === 'notes' && (
                    <div className="notes-container">
                      <textarea 
                        className="notes-textarea"
                        placeholder="Write down exam specific summaries, commands, cheatsheets, or learnings here..."
                        value={notesText}
                        onChange={(e) => setNotesText(e.target.value)}
                      />
                      <div className="notes-footer">
                        <span>Markdown text supported</span>
                        <button 
                          className="btn btn-primary" 
                          style={{ padding: '0.35rem 0.75rem', borderRadius: '6px', fontSize: '0.75rem' }}
                          onClick={handleSaveNotes}
                          disabled={isSavingNotes}
                        >
                          <Save size={12} /> {isSavingNotes ? 'Saving...' : 'Save Notes'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 3. Flashcards tab */}
                  {utilityTab === 'flashcards' && (
                    <div className="flashcards-container">
                      <div className="flashcards-sub-tabs">
                        <button 
                          className={`flashcards-sub-tab-btn ${flashcardsSubTab === 'review' ? 'active' : ''}`}
                          onClick={() => setFlashcardsSubTab('review')}
                        >
                          Review
                        </button>
                        <button 
                          className={`flashcards-sub-tab-btn ${flashcardsSubTab === 'manage' ? 'active' : ''}`}
                          onClick={() => setFlashcardsSubTab('manage')}
                        >
                          Manage ({totalCards})
                        </button>
                      </div>

                      {/* Review Mode (3D Flipped Card) */}
                      {flashcardsSubTab === 'review' && (
                        <div className="flashcard-wrapper">
                          {totalCards > 0 && currentCard ? (
                            <>
                              <div 
                                className={`flip-card ${flashcardFlipped ? 'flipped' : ''}`}
                                onClick={() => setFlashcardFlipped(!flashcardFlipped)}
                              >
                                <div className="flip-card-inner">
                                  {/* Front Side */}
                                  <div className="flip-card-front">
                                    <div className="flashcard-q">{currentCard.question}</div>
                                    <div className="flashcard-hint">Click to reveal answer</div>
                                  </div>
                                  
                                  {/* Back Side */}
                                  <div className="flip-card-back">
                                    <div className="flashcard-a">{currentCard.answer}</div>
                                    <div className="flashcard-hint">Click to flip back</div>
                                  </div>
                                </div>
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.25rem' }}>
                                <button className="action-btn" onClick={prevFlashcard} title="Previous Card">
                                  <ArrowLeft size={14} />
                                </button>
                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                  Card {flashcardIndex + 1} of {totalCards}
                                </span>
                                <button className="action-btn" onClick={nextFlashcard} title="Next Card">
                                  <ArrowRight size={14} />
                                </button>
                              </div>
                            </>
                          ) : (
                            <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                              No flashcards created for this exam yet. Click 'Manage' to add card decks!
                            </div>
                          )}
                        </div>
                      )}

                      {/* Manage Mode (Add/Delete cards) */}
                      {flashcardsSubTab === 'manage' && (
                        <div>
                          <form onSubmit={handleAddFlashcard} style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '0.75rem' }}>
                            <input 
                              type="text" 
                              className="task-input" 
                              placeholder="Front: Question?" 
                              value={newFlashcardQ}
                              onChange={(e) => setNewFlashcardQ(e.target.value)}
                              required
                            />
                            <textarea 
                              className="task-input" 
                              placeholder="Back: Answer details..." 
                              value={newFlashcardA}
                              onChange={(e) => setNewFlashcardA(e.target.value)}
                              style={{ height: '50px', resize: 'none' }}
                              required
                            />
                            <button type="submit" className="btn btn-primary" style={{ padding: '0.35rem', borderRadius: '6px', fontSize: '0.8rem', width: '100%' }}>
                              Add Flashcard
                            </button>
                          </form>

                          <div className="flashcards-manage-list">
                            {(activeExam.flashcards || []).map((card, idx) => (
                              <div key={card.id || idx} className="flashcard-manage-item">
                                <span className="flashcard-manage-q" title={card.question}>
                                  {idx + 1}. {card.question}
                                </span>
                                <button 
                                  className="task-delete" 
                                  style={{ opacity: 1 }}
                                  onClick={() => handleDeleteFlashcard(card.id)}
                                >
                                  <Trash size={10} />
                                </button>
                              </div>
                            ))}
                            {(activeExam.flashcards || []).length === 0 && (
                              <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.75rem', padding: '0.5rem' }}>
                                No flashcards in deck. Create one above!
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>

          {/* ALL EXAMS LIST SECTIONS */}
          <div className="exams-section">
            <div className="section-header">
              <h3>All Certifications Dashboard</h3>
            </div>
            
            <div className="exams-grid">
              {exams.map(exam => {
                const clock = calculateTimeRemaining(exam.date);
                const isSelected = exam.id === selectedExamId;
                
                return (
                  <div 
                    key={exam.id} 
                    className={`glass-card timer-card ${exam.pinned ? 'featured-card' : ''}`}
                    style={{ 
                      cursor: 'pointer',
                      borderColor: isSelected ? 'var(--accent)' : 'var(--border-color)',
                      boxShadow: isSelected ? '0 0 15px rgba(var(--accent-rgb), 0.15)' : 'var(--shadow-lg)'
                    }}
                    onClick={() => setSelectedExamId(exam.id)}
                  >
                    <div className="card-top">
                      <div className="card-info">
                        <div className="cert-badge-small">
                          <CertBadge logoType={exam.logoType} logoValue={exam.logoValue} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div className="card-title" title={exam.name}>{exam.name}</div>
                          <div className="card-subtitle">{formatDatePretty(exam.date)}</div>
                        </div>
                      </div>
                      
                      <div className="card-actions" onClick={e => e.stopPropagation()}>
                        <button 
                          className="action-btn" 
                          style={{ width: '28px', height: '28px', border: 'none', background: 'transparent' }}
                          onClick={() => togglePin(exam.id)}
                        >
                          <Star 
                            size={14} 
                            fill={exam.pinned ? "var(--accent)" : "none"} 
                            color={exam.pinned ? "var(--accent)" : "var(--text-muted)"} 
                          />
                        </button>
                        <button 
                          className="action-btn" 
                          style={{ width: '28px', height: '28px' }}
                          onClick={() => openEditModal(exam)}
                        >
                          <Edit2 size={12} />
                        </button>
                        <button 
                          className="action-btn" 
                          style={{ width: '28px', height: '28px' }}
                          onClick={() => handleDeleteExam(exam.id)}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>

                    {/* Miniature Countdown for Cards */}
                    <div className="card-countdown">
                      <div className="card-countdown-block">
                        <div className="card-countdown-val">{clock.days.toString().padStart(2, '0')}</div>
                        <div className="card-countdown-label">Days</div>
                      </div>
                      <div className="card-countdown-block">
                        <div className="card-countdown-val">{clock.hours.toString().padStart(2, '0')}</div>
                        <div className="card-countdown-label">Hours</div>
                      </div>
                      <div className="card-countdown-block">
                        <div className="card-countdown-val">{clock.minutes.toString().padStart(2, '0')}</div>
                        <div className="card-countdown-label">Mins</div>
                      </div>
                      <div className="card-countdown-block">
                        <div className="card-countdown-val">{clock.seconds.toString().padStart(2, '0')}</div>
                        <div className="card-countdown-label">Secs</div>
                      </div>
                    </div>

                    <div className="card-bottom">
                      <span>{exam.startDate ? `Prep: ${calculateProgress(exam)}%` : 'No Prep Date'}</span>
                      {isSelected ? (
                        <span style={{ color: 'var(--accent)', fontWeight: 700 }}>Featured</span>
                      ) : (
                        <span>Click to view</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* CREATE & EDIT EXAM MODAL */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingExam ? 'Edit Certification' : 'Add Certification'}</h3>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>✕</button>
            </div>
            
            <form onSubmit={handleSaveExam}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Certification Exam Name</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="e.g. AWS Solutions Architect - Associate"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Exam Date & Time</label>
                  <input 
                    type="datetime-local" 
                    className="form-control" 
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Preparation Start Date (Optional)</label>
                  <input 
                    type="datetime-local" 
                    className="form-control" 
                    value={formStartDate}
                    onChange={(e) => setFormStartDate(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Certification Logo / Badge</label>
                  <div className="badge-picker-grid">
                    <div 
                      type="button" 
                      className={`badge-picker-item ${logoType === 'preset' && logoValue === 'aws' ? 'selected' : ''}`}
                      onClick={() => { setLogoType('preset'); setLogoValue('aws'); }}
                    >
                      <Presets.aws />
                    </div>
                    <div 
                      type="button" 
                      className={`badge-picker-item ${logoType === 'preset' && logoValue === 'claude' ? 'selected' : ''}`}
                      onClick={() => { setLogoType('preset'); setLogoValue('claude'); }}
                    >
                      <Presets.claude />
                    </div>
                    <div 
                      type="button" 
                      className={`badge-picker-item ${logoType === 'preset' && logoValue === 'gcp' ? 'selected' : ''}`}
                      onClick={() => { setLogoType('preset'); setLogoValue('gcp'); }}
                    >
                      <Presets.gcp />
                    </div>
                    <div 
                      type="button" 
                      className={`badge-picker-item ${logoType === 'preset' && logoValue === 'azure' ? 'selected' : ''}`}
                      onClick={() => { setLogoType('preset'); setLogoValue('azure'); }}
                    >
                      <Presets.azure />
                    </div>
                    <div 
                      type="button" 
                      className={`badge-picker-item ${logoType === 'preset' && logoValue === 'kubernetes' ? 'selected' : ''}`}
                      onClick={() => { setLogoType('preset'); setLogoValue('kubernetes'); }}
                    >
                      <Presets.kubernetes />
                    </div>
                    <div 
                      type="button" 
                      className={`badge-picker-item ${logoType === 'preset' && logoValue === 'generic' ? 'selected' : ''}`}
                      onClick={() => { setLogoType('preset'); setLogoValue('generic'); }}
                    >
                      <Presets.generic />
                    </div>
                  </div>
                  
                  <div style={{ marginTop: '0.75rem' }}>
                    <div className="file-upload-container">
                      <input type="file" accept="image/*" onChange={handleLogoUpload} />
                      <div className="file-upload-content">
                        {logoType === 'custom' && logoValue ? (
                          <>
                            <img src={logoValue} className="uploaded-preview-img" alt="Uploaded Preview" />
                            <span>Custom Badge Uploaded!</span>
                            <p>Click or drag to change</p>
                          </>
                        ) : (
                          <>
                            <Plus size={20} />
                            <span>Upload Custom Logo Image</span>
                            <p>PNG, JPG (Resized on Canvas)</p>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingExam ? 'Save Changes' : 'Create Timer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* USER AUTH MODAL */}
      {isAuthModalOpen && (
        <div className="modal-overlay" onClick={() => setIsAuthModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="auth-tabs">
              <button 
                className={`auth-tab-btn ${authTab === 'signin' ? 'active' : ''}`}
                onClick={() => { setAuthTab('signin'); setAuthError(''); }}
              >
                Sign In
              </button>
              <button 
                className={`auth-tab-btn ${authTab === 'signup' ? 'active' : ''}`}
                onClick={() => { setAuthTab('signup'); setAuthError(''); }}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleAuthSubmit}>
              <div className="modal-body" style={{ paddingTop: '0.5rem' }}>
                {authError && (
                  <div className="auth-error">
                    <AlertCircle size={14} />
                    <span>{authError}</span>
                  </div>
                )}

                {authTab === 'signup' && (
                  <div className="form-group">
                    <label>Full Name</label>
                    <input 
                      type="text" 
                      className="form-control" 
                      placeholder="Your Name"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      required
                    />
                  </div>
                )}

                <div className="form-group">
                  <label>Email Address</label>
                  <input 
                    type="email" 
                    className="form-control" 
                    placeholder="you@example.com"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Password</label>
                  <input 
                    type="password" 
                    className="form-control" 
                    placeholder="Min 6 characters"
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsAuthModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">
                  {authTab === 'signin' ? 'Log In & Sync' : 'Sign Up'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* USER PROFILE & ACHIEVEMENTS DRAWER/MODAL */}
      {isProfileOpen && (
        <div className="modal-overlay" onClick={() => setIsProfileOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header" style={{ paddingBottom: '0.75rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <h3>Member Profile</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>{user ? user.email : 'Standalone fallbacks active'}</p>
              </div>
              <button className="close-btn" onClick={() => setIsProfileOpen(false)}>✕</button>
            </div>

            {/* Profile Tab Selector */}
            <div className="profile-tabs">
              <button 
                type="button"
                className={`profile-tab-btn ${profileTab === 'stats' ? 'active' : ''}`}
                onClick={() => setProfileTab('stats')}
              >
                Stats & Badges
              </button>
              <button 
                type="button"
                className={`profile-tab-btn ${profileTab === 'cleared' ? 'active' : ''}`}
                onClick={() => setProfileTab('cleared')}
              >
                Cleared Certs ({achievedCerts.length})
              </button>
            </div>

            <div className="modal-body profile-modal-body">
              <div className="profile-header" style={{ borderBottom: 'none', paddingBottom: 0 }}>
                <div 
                  className="profile-avatar-large" 
                  style={{ position: 'relative', overflow: 'hidden', cursor: 'pointer' }}
                  title="Upload profile photo"
                >
                  {user && user.avatar ? (
                    <img src={user.avatar} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : !user && localAvatar ? (
                    <img src={localAvatar} alt="Guest Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <span>{user ? user.name.charAt(0).toUpperCase() : 'G'}</span>
                  )}
                  
                  {/* Subtle upload text on hover */}
                  <div className="avatar-upload-overlay">
                    <span>Edit</span>
                  </div>

                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleAvatarUpload}
                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer', zIndex: 5 }}
                  />
                </div>
                <div className="profile-meta">
                  <h4>{user ? user.name : 'Guest User'}</h4>
                  <p>{user ? 'Lifetime Sync Active' : 'Offline Guest Mode'}</p>
                </div>
              </div>

              {/* Statistical counters */}
              <div className="profile-stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
                <div className="profile-stat-card">
                  <div className="profile-stat-val">{stats.certCount}</div>
                  <div className="profile-stat-label">Active</div>
                </div>
                <div className="profile-stat-card">
                  <div className="profile-stat-val">{achievedCerts.length}</div>
                  <div className="profile-stat-label">Cleared</div>
                </div>
                <div className="profile-stat-card">
                  <div className="profile-stat-val">
                    {Math.floor(stats.totalMinutes / 60)}h
                  </div>
                  <div className="profile-stat-label">Studied</div>
                </div>
                <div className="profile-stat-card">
                  <div className="profile-stat-val">{stats.completedTasks}</div>
                  <div className="profile-stat-label">Goals</div>
                </div>
              </div>

              {profileTab === 'stats' ? (
                <>
                  {/* Time distribution list */}
                  <div className="profile-section-title">Focus Study Logs</div>
                  <div className="time-spent-list">
                    {user && user.studyTime && Object.entries(user.studyTime).length > 0 ? (
                      Object.entries(user.studyTime).map(([examName, minutes]) => (
                        <div key={examName} className="time-spent-item">
                          <span>{examName}</span>
                          <span className="time-val">{minutes} mins</span>
                        </div>
                      ))
                    ) : !user ? (
                      // Guest local study time logs
                      Object.entries(JSON.parse(localStorage.getItem('cert7_guest_study') || '{}')).map(([examName, minutes]) => (
                        <div key={examName} className="time-spent-item">
                          <span>{examName}</span>
                          <span className="time-val">{minutes} mins</span>
                        </div>
                      ))
                    ) : (
                      <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', padding: '0.5rem 0' }}>
                        No focus sessions logged yet. Run the study timer to build your logs!
                      </div>
                    )}
                    {user && Object.entries(user.studyTime || {}).length === 0 && (
                      <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', padding: '0.5rem 0' }}>
                        No focus sessions logged yet. Run the study timer to build your logs!
                      </div>
                    )}
                  </div>

                  {/* Badges Achievements Gallery */}
                  <div className="profile-section-title">Badges & Achievements</div>
                  <div className="achievements-grid">
                    {stats.achievements && stats.achievements.map(ach => (
                      <div key={ach.id} className="achievement-card">
                        <div className="achievement-icon-container">
                          {renderAchievementIcon(ach.icon, ach.color)}
                        </div>
                        <div className="achievement-info">
                          <div className="achievement-title">{ach.title}</div>
                          <div className="achievement-desc" title={ach.description}>{ach.description}</div>
                        </div>
                      </div>
                    ))}
                    {/* Visual Locked Placeholders if not fully unlocked */}
                    {(!stats.achievements || stats.achievements.length < 5) && (
                      <>
                        <div className="achievement-card locked">
                          <div className="achievement-icon-container"><Trophy size={18} /></div>
                          <div className="achievement-info">
                            <div className="achievement-title">Syllabus Crusher</div>
                            <div className="achievement-desc">Complete 3 checklist goals</div>
                          </div>
                        </div>
                        <div className="achievement-card locked">
                          <div className="achievement-icon-container"><Sparkles size={18} /></div>
                          <div className="achievement-info">
                            <div className="achievement-title">Deep Work Master</div>
                            <div className="achievement-desc">Log 4+ hours study time</div>
                          </div>
                        </div>
                        <div className="achievement-card locked">
                          <div className="achievement-icon-container"><Check size={18} /></div>
                          <div className="achievement-info">
                            <div className="achievement-title">Exam Ready</div>
                            <div className="achievement-desc">Clear checklist on an exam</div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', marginBottom: '0.75rem' }}>
                    <div className="profile-section-title" style={{ margin: 0 }}>Achieved Milestones</div>
                    <button 
                      type="button"
                      className="btn btn-primary" 
                      style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem', borderRadius: '6px' }}
                      onClick={() => setIsAddingCert(!isAddingCert)}
                    >
                      {isAddingCert ? 'Cancel' : '+ Add Cleared'}
                    </button>
                  </div>

                  {isAddingCert && (
                    <form onSubmit={handleAddAchievedCert} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1rem' }}>
                      <div className="form-group">
                        <label style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)' }}>Certification Name</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          placeholder="e.g. AWS Solutions Architect - Professional"
                          value={newCertName}
                          onChange={(e) => setNewCertName(e.target.value)}
                          required
                          style={{ padding: '0.35rem 0.5rem', fontSize: '0.8rem', height: 'auto' }}
                        />
                      </div>
                      
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                        <div className="form-group">
                          <label style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)' }}>Date Achieved</label>
                          <input 
                            type="date" 
                            className="form-control" 
                            value={newCertDate}
                            onChange={(e) => setNewCertDate(e.target.value)}
                            required
                            style={{ padding: '0.35rem 0.5rem', fontSize: '0.8rem', height: 'auto' }}
                          />
                        </div>
                        
                        <div className="form-group">
                          <label style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)' }}>Credential URL (e.g. Credly)</label>
                          <input 
                            type="url" 
                            className="form-control" 
                            placeholder="https://..."
                            value={newCertLink}
                            onChange={(e) => setNewCertLink(e.target.value)}
                            style={{ padding: '0.35rem 0.5rem', fontSize: '0.8rem', height: 'auto' }}
                          />
                        </div>
                      </div>

                      <div className="form-group">
                        <label style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)' }}>Badge Design</label>
                        <div className="badge-picker-grid" style={{ gridTemplateColumns: 'repeat(6, 1fr)', gap: '0.35rem', marginTop: '0.1rem' }}>
                          {Object.keys(Presets).map(presetKey => (
                            <div 
                              key={presetKey}
                              type="button" 
                              className={`badge-picker-item ${newCertLogoType === 'preset' && newCertLogoValue === presetKey ? 'selected' : ''}`}
                              onClick={() => { setNewCertLogoType('preset'); setNewCertLogoValue(presetKey); }}
                              style={{ width: '100%', height: '36px', padding: '2px', borderRadius: '6px' }}
                            >
                              {React.createElement(Presets[presetKey])}
                            </div>
                          ))}
                        </div>
                        
                        <div style={{ marginTop: '0.4rem' }}>
                          <div className="file-upload-container" style={{ padding: '0.4rem' }}>
                            <input type="file" accept="image/*" onChange={handleCertLogoUpload} />
                            <div className="file-upload-content" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: '0.4rem', justifyContent: 'center', height: 'auto', padding: '0.15rem' }}>
                              {newCertLogoType === 'custom' && newCertLogoValue ? (
                                <>
                                  <img src={newCertLogoValue} className="uploaded-preview-img" alt="Uploaded Preview" style={{ width: '20px', height: '20px' }} />
                                  <span style={{ fontSize: '0.7rem' }}>Custom Badge Uploaded!</span>
                                </>
                              ) : (
                                <>
                                  <Plus size={12} />
                                  <span style={{ fontSize: '0.7rem' }}>Upload custom badge image</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end', padding: '0.35rem 0.75rem', fontSize: '0.75rem', borderRadius: '6px', height: 'auto' }}>
                        Save Certification
                      </button>
                    </form>
                  )}

                  {/* Certifications List */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '250px', overflowY: 'auto', paddingRight: '0.15rem' }}>
                    {achievedCerts.map((cert, index) => (
                      <div 
                        key={cert._id || cert.id || index}
                        className="time-spent-item" 
                        style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0.75rem', background: 'rgba(255,255,255,0.01)' }}
                      >
                        <div style={{ width: '32px', height: '32px', flexShrink: 0, borderRadius: '6px', overflow: 'hidden' }}>
                          <CertBadge logoType={cert.logoType} logoValue={cert.logoValue} />
                        </div>
                        
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <h5 style={{ margin: 0, fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {cert.name}
                          </h5>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.1rem', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                            <span>Achieved: {new Date(cert.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                            {cert.link && (
                              <a 
                                href={cert.link} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                style={{ color: 'var(--accent)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '2px', fontWeight: 700 }}
                              >
                                🔗 Credential
                              </a>
                            )}
                          </div>
                        </div>

                        <button 
                          type="button"
                          className="task-delete" 
                          onClick={() => handleDeleteAchievedCert(cert._id || cert.id)}
                          style={{ opacity: 1, position: 'relative', top: 'auto', right: 'auto', padding: '2px' }}
                        >
                          <Trash size={12} />
                        </button>
                      </div>
                    ))}

                    {achievedCerts.length === 0 && (
                      <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}>
                        <Trophy size={24} style={{ color: 'var(--text-muted)', opacity: 0.4 }} />
                        <span style={{ fontSize: '0.8rem' }}>No cleared certifications logged yet.</span>
                        <p style={{ margin: 0, fontSize: '0.7rem' }}>Click "+ Add Cleared" above to record your achievements!</p>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="modal-footer" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {user ? 'Lifetime Sync Active' : 'Offline Guest Mode'}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsProfileOpen(false)}>Close</button>
                {user && (
                  <button type="button" className="btn btn-danger" onClick={handleSignOut}>
                    <LogOut size={12} /> Sign Out
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <footer>
        <p style={{ marginBottom: '0.5rem' }}>
          <strong>Version 1.0.0-release</strong> | Current Time: {formatLiveClock(ticker)}
        </p>
        <p>
          This is a Open Source Project Developed by <a href="https://thanvirassif.com" target="_blank" rel="noopener noreferrer">Thanvir Assif</a>. 
          Supported by <a href="https://ash7hub.in" target="_blank" rel="noopener noreferrer">Ash7 Hub</a> | 
          Keep focused in the background. Designed for Solutions Architects & Engineers.
        </p>
      </footer>
    </div>
  );
}

// Date Formatting prettifier utility helper
function formatDatePretty(dateStr) {
  const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(dateStr).toLocaleDateString(undefined, options);
}
