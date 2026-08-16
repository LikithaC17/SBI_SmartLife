import { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, MessageSquare, Receipt, PieChart, Target, 
  HeartPulse, Cpu, Bell, FileText, Briefcase, Settings, LogOut, 
  ShieldAlert, ChevronRight, Menu, X, Plus, Search, Filter, 
  ArrowUpRight, ArrowDownRight, Sparkles, Printer, User, Info, 
  Check, RefreshCw, HelpCircle, Lightbulb, UserCheck, Calculator,
  Trash2
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  CartesianGrid, Tooltip, PieChart as ReChartsPie, Pie, Cell, 
  LineChart, Line, BarChart, Bar 
} from 'recharts';
import { apiService } from './services/api';
import { AgentWorkflowVisualizer } from './components/AgentWorkflowVisualizer';
import { 
  User as UserType, Transaction, Goal, Notification, 
  AgentStatus, ChatResponse, HealthScoreBreakdown, ReportData 
} from './types';

// Constants for Donut Chart colors
const DONUT_COLORS = ['#3b82f6', '#10b981', '#6366f1', '#ec4899', '#f97316', '#64748b'];

function App() {
  // Navigation & Layout State
  const [currentPage, setCurrentPage] = useState<'landing' | 'login' | 'dashboard' | 'chat' | 'transactions' | 'spending' | 'goals' | 'health' | 'agents' | 'notifications' | 'reports' | 'life-events' | 'settings'>('landing');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isMockMode, setIsMockMode] = useState(false);

  // Authentication credentials
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Core Data State
  const [user, setUser] = useState<UserType | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [healthScore, setHealthScore] = useState<HealthScoreBreakdown | null>(null);
  const [agentsStatus, setAgentsStatus] = useState<AgentStatus[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Form/Action States
  const [newTxDesc, setNewTxDesc] = useState('');
  const [newTxAmount, setNewTxAmount] = useState('');
  const [newTxType, setNewTxType] = useState<'income' | 'expense'>('expense');
  const [newTxCategory, setNewTxCategory] = useState('Food');
  const [newTxMerchant, setNewTxMerchant] = useState('');
  const [isAddTxOpen, setIsAddTxOpen] = useState(false);
  const [goalContributionAmounts, setGoalContributionAmounts] = useState<Record<string, string>>({});
  
  // Profile edit state
  const [profileName, setProfileName] = useState('');
  const [profileAge, setProfileAge] = useState('');
  const [profileOccupation, setProfileOccupation] = useState('');
  const [profileIncome, setProfileIncome] = useState('');

  // Search/Filters for Transactions
  const [txSearch, setTxSearch] = useState('');
  const [txCategoryFilter, setTxCategoryFilter] = useState('');
  const [txTypeFilter, setTxTypeFilter] = useState('');

  // Chat Interface State
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string; workflow?: any[]; agents?: string[]; dismissed?: boolean }>>([
    { 
      sender: 'ai', 
      text: 'Good evening, Likitha! I am your SmartLife Financial Companion. Ask me about your spending, emergency funds, or savings strategies. Let\'s make your financial journey proactive.' 
    }
  ]);
  const [chatWorkflow, setChatWorkflow] = useState<any[]>([]);
  const [chatActiveAgents, setChatActiveAgents] = useState<string[]>([]);
  const [chatIsTyping, setChatIsTyping] = useState(false);
  const [chatTypingStep, setChatTypingStep] = useState(0);

  // Goals Form State
  const [newGoalName, setNewGoalName] = useState('');
  const [newGoalCategory, setNewGoalCategory] = useState('Travel');
  const [newGoalTarget, setNewGoalTarget] = useState('');
  const [newGoalCurrent, setNewGoalCurrent] = useState('');
  const [newGoalDate, setNewGoalDate] = useState('');
  const [goalError, setGoalError] = useState('');
  const [goalSuccess, setGoalSuccess] = useState('');

  // Life Event Simulator State
  const [selectedLifeEvent, setSelectedLifeEvent] = useState<string>('salary_increase');
  const [lifeEventSalaryAmount, setLifeEventSalaryAmount] = useState<string>('8000');
  const [lifeEventResult, setLifeEventResult] = useState<any | null>(null);
  const [lifeEventLoading, setLifeEventLoading] = useState(false);

  // Detailed Report State
  const [reportData, setReportData] = useState<ReportData | null>(null);

  // Spending Optimization Animation State
  const [isOptimizingBudget, setIsOptimizingBudget] = useState(false);
  const [optimizationWorkflow, setOptimizationWorkflow] = useState<any[]>([]);

  // Refresh data from API
  const refreshAllData = async () => {
    setIsLoading(true);
    try {
      const fetchedUser = await apiService.getUser();
      const fetchedTxs = await apiService.getTransactions();
      const fetchedGoals = await apiService.getGoals();
      const fetchedNotifs = await apiService.getNotifications();
      const fetchedScore = await apiService.getHealthScore();
      const fetchedAgents = await apiService.getAgentsStatus();
      
      setUser(fetchedUser);
      setProfileName(fetchedUser.name);
      setProfileAge(String(fetchedUser.age));
      setProfileOccupation(fetchedUser.occupation);
      setProfileIncome(String(fetchedUser.monthly_income));
      setTransactions(fetchedTxs);
      setGoals(fetchedGoals);
      setNotifications(fetchedNotifs);
      setHealthScore(fetchedScore);
      setAgentsStatus(fetchedAgents);
      setIsMockMode(apiService.getIsMockMode());
    } catch (e) {
      console.error("Error fetching bank data", e);
    } finally {
      setIsLoading(false);
    }
  };

  // Load session from localStorage on startup
  useEffect(() => {
    const token = localStorage.getItem('sbi_session_token');
    if (token) {
      setIsAuthenticated(true);
      setCurrentPage('dashboard');
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      refreshAllData();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    let intervalId: any;
    if (chatIsTyping) {
      setChatTypingStep(1);
      intervalId = setInterval(() => {
        setChatTypingStep(prev => (prev < 5 ? prev + 1 : prev));
      }, 500);
    } else {
      setChatTypingStep(0);
    }
    return () => clearInterval(intervalId);
  }, [chatIsTyping]);

  // Handle Demo login
  const handleDemoLogin = async () => {
    try {
      const res = await apiService.login('demo@ai', 'demo@ai');
      localStorage.setItem('sbi_session_token', res.token);
      setIsAuthenticated(true);
      setLoginError('');
      setCurrentPage('dashboard');
    } catch (err: any) {
      setLoginError(err.message || 'Login failed');
    }
  };

  // Handle credentials login
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiService.login(loginEmail, loginPassword);
      localStorage.setItem('sbi_session_token', res.token);
      setIsAuthenticated(true);
      setLoginError('');
      setCurrentPage('dashboard');
    } catch (err: any) {
      setLoginError(err.message || 'Invalid credentials. Use demo@ai / demo@ai');
    }
  };

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTxDesc.trim() || !newTxAmount || !newTxMerchant.trim()) {
      alert("Please fill in all transaction fields");
      return;
    }
    try {
      await apiService.createTransaction({
        description: newTxDesc,
        amount: parseFloat(newTxAmount),
        type: newTxType,
        category: newTxCategory,
        merchant: newTxMerchant
      });
      setNewTxDesc('');
      setNewTxAmount('');
      setNewTxMerchant('');
      setIsAddTxOpen(false);
      refreshAllData();
    } catch (e) {
      alert("Failed to add transaction");
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    try {
      await apiService.deleteTransaction(id);
      refreshAllData();
    } catch (e) {
      alert("Failed to delete transaction");
    }
  };

  const handleContribute = async (goalId: string) => {
    const amt = goalContributionAmounts[goalId];
    if (!amt || isNaN(parseFloat(amt)) || parseFloat(amt) <= 0) {
      alert("Please enter a valid contribution amount");
      return;
    }
    try {
      await apiService.contributeToGoal(goalId, parseFloat(amt));
      setGoalContributionAmounts(prev => ({ ...prev, [goalId]: '' }));
      refreshAllData();
    } catch (e) {
      alert("Failed to contribute savings");
    }
  };

  const handleDeleteGoal = async (id: string) => {
    try {
      await apiService.deleteGoal(id);
      refreshAllData();
    } catch (e) {
      alert("Failed to delete goal");
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim() || !profileAge || !profileOccupation.trim() || !profileIncome) {
      alert("Please fill in all profile fields");
      return;
    }
    try {
      await apiService.updateProfile({
        name: profileName,
        age: parseInt(profileAge),
        occupation: profileOccupation,
        monthly_income: parseFloat(profileIncome)
      });
      refreshAllData();
      alert("Profile updated successfully!");
    } catch (e) {
      alert("Failed to update profile");
    }
  };

  // Handle action button clicks in AI responses
  const handleActionClick = (action: string, msgIdx: number) => {
    if (action === 'create_saving_plan') {
      handleOptimizeBudget();
    } else if (action === 'update_goal') {
      setCurrentPage('goals');
    } else if (action === 'view_spending') {
      setCurrentPage('transactions');
    } else if (action === 'dismiss') {
      setChatMessages(prev => prev.map((m, i) => i === msgIdx ? { ...m, dismissed: true } : m));
    }
  };

  // Trigger chatbot question
  const handleChatSubmit = async (e?: React.FormEvent, customMsg?: string) => {
    if (e) e.preventDefault();
    const query = customMsg || chatInput;
    if (!query.trim()) return;

    // Add user message
    const updatedHistory = [...chatMessages, { sender: 'user' as 'user' | 'ai', text: query }];
    setChatMessages(updatedHistory);
    setChatInput('');
    setChatIsTyping(true);
    setChatWorkflow([]);
    setChatActiveAgents([]);

    try {
      const response: ChatResponse = await apiService.postChat(query, updatedHistory);
      
      setChatMessages(prev => [...prev, { 
        sender: 'ai', 
        text: response.response,
        workflow: response.workflow,
        agents: response.agents
      }]);
      setChatWorkflow(response.workflow || []);
      setChatActiveAgents(response.agents || []);
    } catch (err) {
      setChatMessages(prev => [...prev, { sender: 'ai', text: 'Sorry, I hit a brief communication lag. Please try again.' }]);
    } finally {
      setChatIsTyping(false);
    }
  };

  // Trigger Goal Creation
  const handleGoalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGoalError('');
    setGoalSuccess('');

    if (!newGoalName.trim() || !newGoalTarget || !newGoalDate) {
      setGoalError('Please fill out all fields.');
      return;
    }

    try {
      const targetAmt = parseFloat(newGoalTarget);
      const currentAmt = newGoalCurrent ? parseFloat(newGoalCurrent) : 0;
      
      if (targetAmt <= currentAmt) {
        setGoalError('Target amount must be greater than current savings.');
        return;
      }

      await apiService.createGoal({
        name: newGoalName,
        category: newGoalCategory,
        target_amount: targetAmt,
        current_savings: currentAmt,
        target_date: newGoalDate
      });

      setGoalSuccess('Goal created successfully! The Goal Planning Agent calculated your required savings.');
      setNewGoalName('');
      setNewGoalTarget('');
      setNewGoalCurrent('');
      setNewGoalDate('');
      
      // Refresh state
      refreshAllData();
    } catch (err) {
      setGoalError('Failed to create goal. Please check input formats.');
    }
  };

  // Trigger Life Event Simulation
  const handleTriggerLifeEvent = async () => {
    setLifeEventLoading(true);
    setLifeEventResult(null);
    try {
      const amount = selectedLifeEvent === 'salary_increase' ? parseFloat(lifeEventSalaryAmount) : 0;
      const res = await apiService.postLifeEvent(selectedLifeEvent, amount);
      setLifeEventResult(res);
      // Refresh user income and goals locally
      refreshAllData();
    } catch (err) {
      console.error(err);
    } finally {
      setLifeEventLoading(false);
    }
  };

  // Trigger budget optimization animation
  const handleOptimizeBudget = async () => {
    setIsOptimizingBudget(true);
    setOptimizationWorkflow([
      { agent: "Agent Orchestrator", task: "Query: Optimize Likitha's discretionary budgets" },
      { agent: "Spending Intelligence Agent", task: "Scanning Swiggy, Uber, Netflix bills from last 30 days" }
    ]);

    setTimeout(() => {
      setOptimizationWorkflow(prev => [
        ...prev,
        { agent: "Financial Coach Agent", task: "Calculating debt capacity, auto-RD ratios, and emergency reserves" }
      ]);
    }, 1200);

    setTimeout(() => {
      setOptimizationWorkflow(prev => [
        ...prev,
        { agent: "Goal Planning Agent", task: "Re-allocating ₹2,300 surplus savings directly to Travel Fund pocket" }
      ]);
    }, 2400);

    setTimeout(async () => {
      setIsOptimizingBudget(false);
      // Add notification of successful optimization
      await refreshAllData();
      alert("SmartLife Agent Orchestration Completed!\nRecommended Actions updated. Weekly caps applied to food delivery.");
    }, 3600);
  };

  // Toggle notification read status
  const handleMarkNotifRead = async (id: string) => {
    await apiService.readNotification(id);
    refreshAllData();
  };

  // Load detailed financial report
  useEffect(() => {
    if (currentPage === 'reports' && isAuthenticated) {
      apiService.getReport().then(res => setReportData(res));
    }
  }, [currentPage, isAuthenticated]);

  // Filtering transactions locally for immediate response
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      const matchesSearch = txSearch ? (t.description.toLowerCase().includes(txSearch.toLowerCase()) || t.merchant.toLowerCase().includes(txSearch.toLowerCase())) : true;
      const matchesCategory = txCategoryFilter ? t.category === txCategoryFilter : true;
      const matchesType = txTypeFilter ? t.type === txTypeFilter : true;
      return matchesSearch && matchesCategory && matchesType;
    });
  }, [transactions, txSearch, txCategoryFilter, txTypeFilter]);

  // Compute stats for spending categories
  const spendingCategoryData = useMemo(() => {
    const categories: Record<string, number> = {};
    let totalSpending = 0;
    
    transactions.forEach(t => {
      if (t.type === 'expense') {
        categories[t.category] = (categories[t.category] || 0) + t.amount;
        totalSpending += t.amount;
      }
    });

    return Object.keys(categories).map((cat, idx) => ({
      name: cat,
      value: categories[cat],
      percentage: Math.round((categories[cat] / (totalSpending || 1)) * 100)
    })).sort((a,b) => b.value - a.value);
  }, [transactions]);

  // Hardcoded 6 Months Savings Data for Line Chart
  const savingsTrendData = [
    { month: 'Mar', Income: 38000, Spending: 24000, Savings: 14000 },
    { month: 'Apr', Income: 38000, Spending: 25500, Savings: 12500 },
    { month: 'May', Income: 38000, Spending: 23100, Savings: 14900 },
    { month: 'Jun', Income: 40000, Spending: 22800, Savings: 17200 },
    { month: 'Jul', Income: 40000, Spending: 24200, Savings: 15800 },
    { month: 'Aug', Income: user?.monthly_income || 40000, Spending: user?.monthly_spending || 23500, Savings: user?.savings || 16500 },
  ];

  // Helper for status styling
  const getNotifTypeColor = (type: string) => {
    switch (type) {
      case 'alert': return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'reminder': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'savings': return 'bg-teal-100 text-teal-800 border-teal-200';
      case 'positive': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'life_event': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  // Nav categories definition
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'chat', label: 'AI Companion', icon: <MessageSquare className="w-5 h-5" /> },
    { id: 'transactions', label: 'Transactions', icon: <Receipt className="w-5 h-5" /> },
    { id: 'spending', label: 'Spending Insights', icon: <PieChart className="w-5 h-5" /> },
    { id: 'goals', label: 'Goals', icon: <Target className="w-5 h-5" /> },
    { id: 'health', label: 'Financial Health', icon: <HeartPulse className="w-5 h-5" /> },
    { id: 'agents', label: 'AI Agents', icon: <Cpu className="w-5 h-5" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-5 h-5" /> },
    { id: 'reports', label: 'Reports', icon: <FileText className="w-5 h-5" /> },
    { id: 'life-events', label: 'Life Events', icon: <Briefcase className="w-5 h-5" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
  ];

  // Render navigation links
  const renderNavLinks = () => {
    return menuItems.map(item => (
      <button
        key={item.id}
        onClick={() => {
          setCurrentPage(item.id as any);
          setIsMobileMenuOpen(false);
        }}
        className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-left text-sm font-medium transition-all duration-200 ${
          currentPage === item.id 
            ? 'bg-sbi text-white shadow-md' 
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
        }`}
      >
        {item.icon}
        <span>{item.label}</span>
        {item.id === 'notifications' && notifications.filter(n => !n.read).length > 0 && (
          <span className="ml-auto w-5 h-5 flex items-center justify-center bg-rose-500 text-white text-[10px] font-bold rounded-full">
            {notifications.filter(n => !n.read).length}
          </span>
        )}
      </button>
    ));
  };

  // Render View Components based on page state
  return (
    <div className="min-h-screen flex flex-col font-sans">
      
      {/* ----------------- LANDING PAGE ----------------- */}
      {currentPage === 'landing' && (
        <div className="bg-slate-900 text-slate-100 flex-1 flex flex-col justify-between relative overflow-hidden">
          {/* Backdrop Blur Blobs */}
          <div className="absolute top-0 right-0 w-[45rem] h-[45rem] rounded-full bg-sbi/10 blur-[120px] pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 w-[30rem] h-[30rem] rounded-full bg-teal-500/5 blur-[100px] pointer-events-none"></div>

          {/* Nav Header */}
          <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-sbi flex items-center justify-center text-white shadow-lg shadow-sbi/20">
                  <Cpu className="w-5 h-5" />
                </div>
                <span className="text-xl font-bold tracking-tight text-white font-sans">
                  SBI <span className="text-sbi-light font-light">SmartLife</span>
                </span>
              </div>
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setCurrentPage('login')} 
                  className="bg-sbi hover:bg-sbi-dark text-white font-medium text-sm px-6 py-2.5 rounded-xl transition-all duration-200 shadow-md shadow-sbi/10 border border-sbi-light/10"
                >
                  Access Companion
                </button>
              </div>
            </div>
          </header>

          {/* Hero Section */}
          <main className="flex-1 flex flex-col justify-center max-w-7xl mx-auto px-6 py-16 relative z-10 w-full">
            <div className="grid lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 flex flex-col gap-6 text-left">
                <div className="inline-flex items-center gap-2 bg-sbi/10 border border-sbi/30 px-3 py-1.5 rounded-full w-max text-sbi-light text-xs font-semibold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" /> GFF SBI Hackathon 2026 Submission
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight font-sans">
                  SBI SmartLife
                  <span className="block text-transparent bg-clip-text bg-gradient-to-r from-sbi-light via-indigo-300 to-teal-200 mt-2">
                    Your AI Financial Companion
                  </span>
                </h1>
                <p className="text-slate-400 text-lg md:text-xl font-light leading-relaxed max-w-2xl">
                  From reactive banking to proactive financial engagement. SmartLife observes your spending behavior, understands goals, designs rules, and guides your financial journey.
                </p>
                <div className="flex flex-wrap gap-4 mt-4">
                  <button 
                    onClick={() => setCurrentPage('login')} 
                    className="bg-sbi hover:bg-sbi-dark text-white font-semibold text-base px-8 py-4 rounded-2xl shadow-lg shadow-sbi/25 transition-all duration-200 transform hover:-translate-y-0.5 border border-white/10"
                  >
                    Explore SmartLife
                  </button>
                  <button 
                    onClick={() => {
                      setIsAuthenticated(true);
                      setCurrentPage('chat');
                    }}
                    className="bg-slate-800/80 hover:bg-slate-700/80 text-white font-semibold text-base px-8 py-4 rounded-2xl border border-slate-700 shadow-md transition-all duration-200 transform hover:-translate-y-0.5"
                  >
                    Try AI Companion
                  </button>
                </div>
                
                {/* Visualizer Concept */}
                <div className="mt-8 flex items-center gap-6 text-sm text-slate-400 font-mono">
                  <span className="font-semibold text-slate-300">Strategy Engine:</span>
                  <span>Observe</span>
                  <ChevronRight className="w-4 h-4 text-sbi-light" />
                  <span>Understand</span>
                  <ChevronRight className="w-4 h-4 text-sbi-light" />
                  <span>Decide</span>
                  <ChevronRight className="w-4 h-4 text-sbi-light" />
                  <span>Act</span>
                </div>
              </div>

              {/* Interactive Demo Preview Cards */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                <div className="glass-card bg-slate-950/70 border-slate-800 p-6 shadow-2xl relative">
                  <span className="text-xs uppercase tracking-widest text-indigo-400 font-semibold mb-2 block">Specialized AI Agents</span>
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3 p-3 bg-slate-900/60 rounded-xl border border-slate-800/50">
                      <div className="w-8 h-8 rounded-lg bg-teal-600/20 text-teal-400 flex items-center justify-center"><UserCheck className="w-4.5 h-4.5" /></div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-200">Financial Coach</h4>
                        <p className="text-[10px] text-slate-400">Budgeting structure & savings rates advisor</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-slate-900/60 rounded-xl border border-slate-800/50">
                      <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center"><Search className="w-4.5 h-4.5" /></div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-200">Spending Intelligence</h4>
                        <p className="text-[10px] text-slate-400">Transaction categorization & category drifts</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-slate-900/60 rounded-xl border border-slate-800/50">
                      <div className="w-8 h-8 rounded-lg bg-purple-600/20 text-purple-400 flex items-center justify-center"><Calculator className="w-4.5 h-4.5" /></div>
                      <div>
                        <h4 className="text-xs font-bold text-slate-200">Goal Planner</h4>
                        <p className="text-[10px] text-slate-400">Calculates deadlines and savings targets</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Disclaimer */}
                <p className="text-center text-slate-500 text-xs italic">
                  "Prototype using simulated financial data. Not an official SBI banking application."
                </p>
              </div>
            </div>
          </main>

          {/* Footer Info */}
          <footer className="border-t border-slate-800 bg-slate-950/50 py-6 text-center text-sm text-slate-500">
            SBI SmartLife • GFF Hackathon GFF 2026 Digital Engagement Concept
          </footer>
        </div>
      )}

      {/* ----------------- LOGIN PAGE ----------------- */}
      {currentPage === 'login' && (
        <div className="bg-slate-900 text-slate-100 flex-1 flex items-center justify-center px-4 relative overflow-hidden py-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[35rem] h-[35rem] rounded-full bg-sbi/10 blur-[100px] pointer-events-none"></div>

          <div className="w-full max-w-md bg-slate-950/80 border border-slate-800 rounded-3xl p-8 shadow-2xl relative z-10">
            <div className="flex flex-col items-center gap-3 mb-6 text-center">
              <div className="w-12 h-12 rounded-2xl bg-sbi flex items-center justify-center text-white shadow-lg">
                <Cpu className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-white font-sans">Access SBI SmartLife</h2>
              <p className="text-slate-400 text-sm">Enter demo credentials to explore the companion</p>
            </div>

            {loginError && (
              <div className="mb-4 p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-xs flex gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Demo Email</label>
                <input 
                  type="email" 
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="demo@ai"
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-sm focus:outline-none focus:border-sbi text-white placeholder-slate-600 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Password</label>
                <input 
                  type="password" 
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="demo@ai"
                  className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-sm focus:outline-none focus:border-sbi text-white placeholder-slate-600 transition-colors"
                />
              </div>
              <button 
                type="submit" 
                className="w-full bg-sbi hover:bg-sbi-dark text-white font-semibold py-3.5 rounded-xl transition-all duration-200 shadow-lg shadow-sbi/15 mt-2"
              >
                Sign In
              </button>
            </form>

            <div className="relative flex py-5 items-center">
              <div className="flex-grow border-t border-slate-800"></div>
              <span className="flex-shrink mx-4 text-slate-600 text-xs font-semibold uppercase tracking-wider">or</span>
              <div className="flex-grow border-t border-slate-800"></div>
            </div>

            <button 
              onClick={handleDemoLogin} 
              className="w-full bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold py-3.5 rounded-xl transition-all duration-200 border border-slate-700 flex items-center justify-center gap-2"
            >
              <User className="w-4 h-4" /> Try Demo Account
            </button>

            <div className="mt-6 text-center">
              <button onClick={() => setCurrentPage('landing')} className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
                &larr; Back to Landing Page
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- AUTHENTICATED WEB PORTAL ----------------- */}
      {isAuthenticated && (
        <div className="flex-1 flex flex-col md:flex-row min-h-screen bg-slate-50">
          
          {/* Mobile Navigation Header */}
          <header className="md:hidden bg-slate-900 border-b border-slate-800 text-slate-100 h-16 px-4 flex items-center justify-between sticky top-0 z-40">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-sbi-light" />
              <span className="font-bold tracking-tight text-white text-sm">SBI SmartLife</span>
            </div>
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
              className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-300"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </header>

          {/* Sidebar Navigation */}
          <aside className={`fixed inset-y-0 left-0 z-30 transform ${
            isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          } md:translate-x-0 md:relative md:flex flex-col w-64 bg-white border-r border-slate-200 transition-transform duration-300 ease-in-out shrink-0 h-screen overflow-y-auto`}>
            {/* Logo area */}
            <div className="h-16 flex items-center gap-2.5 px-6 border-b border-slate-100">
              <div className="w-8 h-8 rounded-lg bg-sbi flex items-center justify-center text-white shadow shadow-sbi/30">
                <Cpu className="w-4.5 h-4.5" />
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-800">
                SBI <span className="text-sbi font-light">SmartLife</span>
              </span>
            </div>

            {/* Nav list */}
            <nav className="flex-1 px-4 py-4 space-y-1">
              {renderNavLinks()}
            </nav>

            {/* User Account summary at bottom */}
            <div className="p-4 border-t border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-sbi-light text-sbi font-bold flex items-center justify-center border border-sbi/10">
                  {user?.name.charAt(0) || 'L'}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-slate-800 truncate">{user?.name || 'Likitha C.'}</h4>
                  <p className="text-xs text-slate-500 truncate">{user?.occupation || 'User Profile'}</p>
                </div>
                <button 
                  onClick={() => {
                    localStorage.removeItem('sbi_session_token');
                    setIsAuthenticated(false);
                    setCurrentPage('landing');
                  }} 
                  className="p-1.5 hover:bg-slate-200 text-slate-500 hover:text-slate-800 rounded-lg"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          </aside>

          {/* Main Content Area */}
          <main className="flex-1 flex flex-col min-w-0 overflow-y-auto h-screen relative bg-slate-50 pb-12">
            
            {/* Desktop header */}
            <header className="hidden md:flex h-16 items-center justify-between px-8 bg-white border-b border-slate-200 sticky top-0 z-20 shadow-sm">
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-slate-800 uppercase tracking-wide">
                  {currentPage.replace('-', ' ')}
                </h1>
                <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-full border border-indigo-200 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
                  Agentic AI • Demo Environment
                </span>
              </div>
              <div className="flex items-center gap-4">
                {/* Quick Profile Snapshot */}
                <div className="text-xs text-slate-500 font-mono text-right">
                  SBI Savings Pocket | <span className="font-semibold text-slate-700">₹{user?.savings.toLocaleString('en-IN')}</span>
                </div>
                
                {/* Active Notification Bell */}
                <button 
                  onClick={() => setCurrentPage('notifications')} 
                  className="relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-full"
                >
                  <Bell className="w-5 h-5" />
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border border-white animate-pulse"></span>
                  )}
                </button>
              </div>
            </header>

            {/* Actual Dashboard and Subviews */}
            <div className="p-6 md:p-8 max-w-7xl mx-auto w-full flex-1">
              
              {/* Proactive Disclaimer across all pages */}
              <div className="mb-6 px-4 py-2.5 bg-sky-50 text-sky-800 border border-sky-200 rounded-xl text-xs flex items-center justify-between no-print">
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 shrink-0" />
                  <span>Prototype using simulated financial data. Not an official SBI banking application.</span>
                </div>
                <button 
                  onClick={() => refreshAllData()} 
                  className="p-1 hover:bg-sky-100 rounded text-sky-900 transition-colors"
                  title="Force Refresh Data"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* ----------------- SUBVIEW: DASHBOARD ----------------- */}
              {currentPage === 'dashboard' && (
                <div className="flex flex-col gap-6">
                  
                  {/* Hello Header */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-2xl md:text-3xl font-extrabold text-slate-800 font-sans flex items-center gap-2">
                        Good evening, Likitha 👋
                      </h2>
                      <p className="text-sm text-slate-500">Here's your financial snapshot and AI insights for today.</p>
                    </div>
                    {isMockMode && (
                      <button 
                        onClick={() => {
                          apiService.setMockMode(false);
                          refreshAllData();
                        }}
                        className="text-xs bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-3 py-1.5 rounded-xl border border-indigo-200 flex items-center gap-1.5 transition-colors"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Test Live FastAPI Server
                      </button>
                    )}
                  </div>

                  {/* Financial Health Score & Primary Cards Row */}
                  <div className="grid lg:grid-cols-12 gap-6 items-stretch">
                    
                    {/* Radial Score Indicator */}
                    <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center">
                      <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Financial Health Score</h3>
                      
                      <div className="relative w-40 h-40 flex items-center justify-center circle-progress mb-4">
                        {/* Circular track */}
                        <svg className="w-full h-full">
                          <circle cx="80" cy="80" r="70" className="stroke-slate-100 fill-none" strokeWidth="12" />
                          <circle cx="80" cy="80" r="70" className="stroke-sbi fill-none" strokeWidth="12" 
                            strokeDasharray={2 * Math.PI * 70} 
                            strokeDashoffset={2 * Math.PI * 70 * (1 - (healthScore?.overall || 82)/100)}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute flex flex-col items-center justify-center circle-progress" style={{ transform: 'rotate(90deg)' }}>
                          <span className="text-4xl font-extrabold text-slate-800 tracking-tight">{healthScore?.overall || 82}</span>
                          <span className="text-xs font-bold text-slate-400 mt-0.5">/ 100</span>
                        </div>
                      </div>

                      <div className="bg-emerald-50 text-emerald-800 px-4 py-1.5 rounded-full text-sm font-bold border border-emerald-200">
                        Status: Healthy
                      </div>
                      
                      <button 
                        onClick={() => setCurrentPage('health')}
                        className="text-xs text-sbi font-semibold hover:underline mt-4 flex items-center gap-1"
                      >
                        Detailed Score Breakdown <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Financial Overview Metrics Cards */}
                    <div className="lg:col-span-8 grid sm:grid-cols-2 gap-4">
                      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                        <div>
                          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Monthly Income</span>
                          <h4 className="text-2xl font-extrabold text-slate-800 mt-2">₹{user?.monthly_income.toLocaleString('en-IN')}</h4>
                        </div>
                        <div className="text-xs text-slate-400 mt-3 pt-3 border-t border-slate-100 flex items-center gap-1.5">
                          <span className="text-emerald-600 font-bold bg-emerald-50 px-1 rounded flex items-center gap-0.5"><ArrowUpRight className="w-3 h-3" /> SBI Direct</span> Credited on 1st
                        </div>
                      </div>

                      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                        <div>
                          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Monthly Spending</span>
                          <h4 className="text-2xl font-extrabold text-slate-800 mt-2">₹{user?.monthly_spending.toLocaleString('en-IN')}</h4>
                        </div>
                        <div className="text-xs text-slate-400 mt-3 pt-3 border-t border-slate-100 flex items-center gap-1.5">
                          <span className="text-rose-600 font-bold bg-rose-50 px-1 rounded flex items-center gap-0.5"><ArrowDownRight className="w-3 h-3" /> +18% Dining</span> swiggy active bills
                        </div>
                      </div>

                      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                        <div>
                          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Current Savings</span>
                          <h4 className="text-2xl font-extrabold text-slate-800 mt-2">₹{user?.savings.toLocaleString('en-IN')}</h4>
                        </div>
                        <div className="text-xs text-slate-400 mt-3 pt-3 border-t border-slate-100">
                          Accumulating across {goals.length} active goals
                        </div>
                      </div>

                      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
                        <div>
                          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Savings Rate</span>
                          <h4 className="text-2xl font-extrabold text-slate-800 mt-2">{user?.savings_rate}%</h4>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
                          <div className="bg-teal-500 h-full rounded-full" style={{ width: `${user?.savings_rate}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Prominent SmartLife AI Insight Box */}
                  <div className="bg-gradient-to-r from-sbi/95 to-sbi-dark/95 text-white p-6 rounded-3xl border border-sbi-light/20 shadow-lg relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="absolute right-0 top-0 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>
                    <div className="flex gap-4">
                      <div className="w-12 h-12 bg-white/10 rounded-2xl border border-white/20 flex items-center justify-center shrink-0">
                        <Sparkles className="w-6 h-6 text-saffron text-amber-300" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-lg flex items-center gap-2">
                          SmartLife AI Insight <span className="text-[10px] bg-teal-500 text-white font-bold px-2 py-0.5 rounded-full">ACTIVE</span>
                        </h4>
                        <p className="text-slate-200 text-sm max-w-3xl mt-1 leading-relaxed font-light">
                          "Your dining expenses increased by 18% this month. Reducing dining expenses by approximately ₹1,500 could help you reach your travel goal earlier."
                        </p>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleOptimizeBudget()}
                      className="bg-white hover:bg-slate-100 text-sbi font-bold text-sm px-6 py-3 rounded-xl shadow-md transition-all shrink-0 hover:scale-102 flex items-center gap-2"
                    >
                      <RefreshCw className={`w-4 h-4 ${isOptimizingBudget ? 'animate-spin' : ''}`} />
                      Create Saving Plan
                    </button>
                  </div>

                  {/* Visualizer Area when Optimize Budget runs */}
                  {isOptimizingBudget && (
                    <div className="fade-in">
                      <AgentWorkflowVisualizer 
                        workflow={optimizationWorkflow} 
                        activeAgents={["Spending Intelligence Agent", "Financial Coach Agent", "Goal Planning Agent"]} 
                      />
                    </div>
                  )}

                  {/* Charts row */}
                  <div className="grid lg:grid-cols-2 gap-6">
                    {/* Spending Overview */}
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col h-[320px]">
                      <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Spending by Category</h3>
                      <div className="flex-1 min-h-0 flex items-center justify-center">
                        {spendingCategoryData.length > 0 ? (
                          <div className="grid grid-cols-2 items-center gap-6 w-full h-full">
                            <div className="w-full h-40">
                              <ResponsiveContainer width="100%" height="100%">
                                <ReChartsPie>
                                  <Pie
                                    data={spendingCategoryData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={50}
                                    outerRadius={75}
                                    paddingAngle={3}
                                    dataKey="value"
                                  >
                                    {spendingCategoryData.map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={DONUT_COLORS[index % DONUT_COLORS.length]} />
                                    ))}
                                  </Pie>
                                  <Tooltip formatter={(value) => `₹${value ? Number(value).toLocaleString('en-IN') : '0'}`} />
                                </ReChartsPie>
                              </ResponsiveContainer>
                            </div>
                            <div className="flex flex-col gap-2.5 max-h-48 overflow-y-auto pr-2">
                              {spendingCategoryData.map((d, i) => (
                                <div key={d.name} className="flex items-center justify-between text-xs text-slate-600">
                                  <div className="flex items-center gap-2">
                                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: DONUT_COLORS[i % DONUT_COLORS.length] }}></div>
                                    <span className="font-semibold text-slate-700">{d.name}</span>
                                  </div>
                                  <span className="font-mono text-slate-500">₹{d.value.toLocaleString()} ({d.percentage}%)</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="text-slate-400 text-sm italic">No expense data found</div>
                        )}
                      </div>
                    </div>

                    {/* Savings Trend Line Chart */}
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col h-[320px]">
                      <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Savings Trend (Last 6 Months)</h3>
                      <div className="flex-1 min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={savingsTrendData}>
                            <defs>
                              <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#0d9488" stopOpacity={0.2}/>
                                <stop offset="95%" stopColor="#0d9488" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                            <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                            <Tooltip formatter={(value) => `₹${value ? Number(value).toLocaleString('en-IN') : '0'}`} />
                            <Area type="monotone" dataKey="Savings" stroke="#0d9488" strokeWidth={2} fillOpacity={1} fill="url(#colorSavings)" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>

                  {/* Goals & Recommended Actions Row */}
                  <div className="grid lg:grid-cols-2 gap-6">
                    {/* Goals progress */}
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col gap-4">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Goal Tracker</h3>
                        <button onClick={() => setCurrentPage('goals')} className="text-xs text-sbi hover:underline">Manage Goals</button>
                      </div>
                      <div className="flex flex-col gap-4 flex-1 justify-center">
                        {goals.slice(0, 3).map(goal => {
                          const progress = Math.round((goal.current_savings / goal.target_amount) * 100);
                          return (
                            <div key={goal.id} className="flex flex-col gap-1.5">
                              <div className="flex justify-between text-xs font-semibold text-slate-700">
                                <span>{goal.name}</span>
                                <span>₹{goal.current_savings.toLocaleString()} / ₹{goal.target_amount.toLocaleString()}</span>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="flex-1 bg-slate-100 h-2 rounded-full overflow-hidden">
                                  <div className="bg-sbi h-full rounded-full" style={{ width: `${progress}%` }}></div>
                                </div>
                                <span className="text-[11px] font-bold text-slate-500 font-mono w-8 text-right">{progress}%</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Recommended Actions */}
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col gap-4">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Recommended Actions</h3>
                        <span className="text-[10px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full border border-teal-200 font-semibold">Ready</span>
                      </div>
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-3 text-xs text-slate-700 p-2 hover:bg-slate-50 rounded-lg transition-colors">
                          <div className="w-5 h-5 rounded bg-amber-50 text-amber-600 flex items-center justify-center font-bold"><Check className="w-3 h-3" /></div>
                          <span className="flex-1">Reduce dining out expenses to cap food bills under ₹4,000 this month.</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-700 p-2 hover:bg-slate-50 rounded-lg transition-colors">
                          <div className="w-5 h-5 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold"><Check className="w-3 h-3" /></div>
                          <span className="flex-1">Add an additional ₹2,000 to Travel Fund to speed up timeline.</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-700 p-2 hover:bg-slate-50 rounded-lg transition-colors">
                          <div className="w-5 h-5 rounded bg-teal-50 text-teal-600 flex items-center justify-center font-bold"><Check className="w-3 h-3" /></div>
                          <span className="flex-1">Increase auto-sweep fixed deposit targets for Emergency Fund.</span>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* ----------------- SUBVIEW: AI CHAT COMPANION ----------------- */}
              {currentPage === 'chat' && (
                <div className="grid lg:grid-cols-12 gap-6 items-stretch min-h-[580px]">
                  
                  {/* Chat Panel */}
                  <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col overflow-hidden h-[600px]">
                    <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-sbi flex items-center justify-center text-white"><Cpu className="w-4.5 h-4.5" /></div>
                        <div>
                          <h3 className="text-sm font-bold">SmartLife AI Companion</h3>
                          <p className="text-[10px] text-slate-400 font-light">Online • Powered by Agent Orchestrator</p>
                        </div>
                      </div>
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
                    </div>

                    {/* Messages Body */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
                      {chatMessages.map((msg, idx) => (
                        <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} fade-in`}>
                          <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed ${
                            msg.sender === 'user' 
                              ? 'bg-sbi text-white rounded-tr-none shadow-sm' 
                              : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none shadow-sm'
                          }`}>
                            <p className="whitespace-pre-line">{msg.text}</p>
                            
                            {/* In-message Agent indicator */}
                            {msg.sender === 'ai' && msg.agents && msg.agents.length > 0 && (
                              <div className="mt-3.5 pt-2 border-t border-slate-100 flex flex-wrap gap-1.5 items-center">
                                <span className="text-[10px] uppercase font-bold text-slate-400 mr-1">Agents:</span>
                                {msg.agents.map((ag: string) => (
                                  <span key={ag} className="text-[9px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200">
                                    {ag.replace(' Agent', '')}
                                  </span>
                                ))}
                              </div>
                            )}
                            {msg.sender === 'ai' && !msg.dismissed && (
                              <div className="mt-3.5 pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                                {/* Case A: Generic Orchestration Completed */}
                                {msg.text.includes('SmartLife Agent Orchestration Completed') && (
                                  <>
                                    <button 
                                      onClick={() => handleActionClick('create_saving_plan', idx)} 
                                      className="text-[10px] font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-150 px-2.5 py-1.5 rounded-lg border border-emerald-200 transition-colors cursor-pointer"
                                    >
                                      Create Saving Plan
                                    </button>
                                    <button 
                                      onClick={() => handleActionClick('update_goal', idx)} 
                                      className="text-[10px] font-bold bg-purple-50 text-purple-700 hover:bg-purple-150 px-2.5 py-1.5 rounded-lg border border-purple-200 transition-colors cursor-pointer"
                                    >
                                      Update Goal
                                    </button>
                                    <button 
                                      onClick={() => handleActionClick('view_spending', idx)} 
                                      className="text-[10px] font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-150 px-2.5 py-1.5 rounded-lg border border-indigo-200 transition-colors cursor-pointer"
                                    >
                                      View Spending
                                    </button>
                                  </>
                                )}

                                {/* Case B: Travel Goal Acceleration Queries */}
                                {(msg.text.toLowerCase().includes('travel fund') || msg.text.toLowerCase().includes('travel goal') || msg.text.toLowerCase().includes('travel')) && !msg.text.toLowerCase().includes('income has increased') && !msg.text.toLowerCase().includes('congratulations') && (
                                  <>
                                    <button 
                                      onClick={() => handleActionClick('create_saving_plan', idx)} 
                                      className="text-[10px] font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-150 px-2.5 py-1.5 rounded-lg border border-emerald-200 transition-colors cursor-pointer"
                                    >
                                      Create Saving Plan
                                    </button>
                                    <button 
                                      onClick={() => {
                                        setCurrentPage('goals');
                                        handleActionClick('dismiss', idx);
                                      }} 
                                      className="text-[10px] font-bold bg-purple-50 text-purple-700 hover:bg-purple-150 px-2.5 py-1.5 rounded-lg border border-purple-200 transition-colors cursor-pointer"
                                    >
                                      Add Contribution
                                    </button>
                                    <button 
                                      onClick={() => {
                                        setCurrentPage('spending');
                                        handleActionClick('dismiss', idx);
                                      }} 
                                      className="text-[10px] font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-150 px-2.5 py-1.5 rounded-lg border border-indigo-200 transition-colors cursor-pointer"
                                    >
                                      View Spending
                                    </button>
                                  </>
                                )}

                                {/* Case C: Salary Increase Amount follow-up (₹5k, ₹8k, ₹10k) */}
                                {(msg.text.toLowerCase().includes('how much has your monthly salary increased') || msg.text.toLowerCase().includes('how much did your monthly salary increase') || msg.text.toLowerCase().includes('how much has your monthly salary')) && (
                                  <>
                                    <button 
                                      onClick={() => handleChatSubmit(undefined, "5000")} 
                                      className="text-[10px] font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-150 px-3 py-1.5 rounded-lg border border-emerald-200 transition-colors cursor-pointer"
                                    >
                                      ₹5,000
                                    </button>
                                    <button 
                                      onClick={() => handleChatSubmit(undefined, "8000")} 
                                      className="text-[10px] font-bold bg-purple-50 text-purple-700 hover:bg-purple-150 px-3 py-1.5 rounded-lg border border-purple-200 transition-colors cursor-pointer"
                                    >
                                      ₹8,000
                                    </button>
                                    <button 
                                      onClick={() => handleChatSubmit(undefined, "10000")} 
                                      className="text-[10px] font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-150 px-3 py-1.5 rounded-lg border border-indigo-200 transition-colors cursor-pointer"
                                    >
                                      ₹10,000
                                    </button>
                                    <button 
                                      onClick={() => {
                                        setChatInput('');
                                        const inputField = document.querySelector('input[placeholder*="Ask SmartLife"]');
                                        if (inputField) (inputField as HTMLInputElement).focus();
                                      }} 
                                      className="text-[10px] font-bold bg-slate-100 text-slate-600 hover:bg-slate-200 px-3 py-1.5 rounded-lg border border-slate-300 transition-colors cursor-pointer"
                                    >
                                      Enter Amount
                                    </button>
                                  </>
                                )}

                                {/* Case D: Salary Increase Allocation recommendations */}
                                {(msg.text.toLowerCase().includes('income has increased') || msg.text.toLowerCase().includes('congratulations')) && (
                                  <>
                                    <button 
                                      onClick={() => handleActionClick('create_saving_plan', idx)} 
                                      className="text-[10px] font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-150 px-2.5 py-1.5 rounded-lg border border-emerald-200 transition-colors cursor-pointer"
                                    >
                                      Create Saving Plan
                                    </button>
                                    <button 
                                      onClick={() => {
                                        setCurrentPage('goals');
                                        handleActionClick('dismiss', idx);
                                      }} 
                                      className="text-[10px] font-bold bg-purple-50 text-purple-700 hover:bg-purple-150 px-2.5 py-1.5 rounded-lg border border-purple-200 transition-colors cursor-pointer"
                                    >
                                      Update Travel Goal
                                    </button>
                                    <button 
                                      onClick={() => {
                                        setCurrentPage('health');
                                        handleActionClick('dismiss', idx);
                                      }} 
                                      className="text-[10px] font-bold bg-indigo-50 text-indigo-700 hover:bg-indigo-150 px-2.5 py-1.5 rounded-lg border border-indigo-200 transition-colors cursor-pointer"
                                    >
                                      View Financial Impact
                                    </button>
                                  </>
                                )}

                                <button 
                                  onClick={() => handleActionClick('dismiss', idx)} 
                                  className="text-[10px] font-bold bg-slate-100 text-slate-500 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg border border-slate-200 transition-colors cursor-pointer"
                                >
                                  Dismiss
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                      
                      {chatIsTyping && (
                        <div className="flex justify-start">
                          <div className="bg-white text-slate-800 border border-slate-200 p-4 rounded-2xl rounded-tl-none shadow-sm text-xs flex items-center gap-2 text-slate-500">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin text-sbi" />
                            {chatTypingStep <= 2 ? (
                              <span>SmartLife is thinking...</span>
                            ) : chatTypingStep <= 4 ? (
                              <span>Analyzing your financial profile...</span>
                            ) : (
                              <span>Preparing your personalized insight...</span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Quick Suggestion Chips */}
                    <div className="px-6 py-2 bg-white border-t border-slate-100 flex gap-2 overflow-x-auto whitespace-nowrap">
                      <button onClick={() => handleChatSubmit(undefined, "Why am I spending so much?")} className="text-[11px] bg-slate-100 text-slate-600 hover:bg-sbi/10 hover:text-sbi border border-slate-200 hover:border-sbi/30 px-3 py-1.5 rounded-full transition-all shrink-0 cursor-pointer">
                        Analyze My Spending
                      </button>
                      <button onClick={() => handleChatSubmit(undefined, "How can I save more?")} className="text-[11px] bg-slate-100 text-slate-600 hover:bg-sbi/10 hover:text-sbi border border-slate-200 hover:border-sbi/30 px-3 py-1.5 rounded-full transition-all shrink-0 cursor-pointer">
                        Improve My Savings
                      </button>
                      <button onClick={() => handleChatSubmit(undefined, "How can I reach my travel goal?")} className="text-[11px] bg-slate-100 text-slate-600 hover:bg-sbi/10 hover:text-sbi border border-slate-200 hover:border-sbi/30 px-3 py-1.5 rounded-full transition-all shrink-0 cursor-pointer">
                        Travel Goal
                      </button>
                      <button onClick={() => handleChatSubmit(undefined, "Am I financially healthy?")} className="text-[11px] bg-slate-100 text-slate-600 hover:bg-sbi/10 hover:text-sbi border border-slate-200 hover:border-sbi/30 px-3 py-1.5 rounded-full transition-all shrink-0 cursor-pointer">
                        Financial Health
                      </button>
                      <button onClick={() => handleChatSubmit(undefined, "Create a budget")} className="text-[11px] bg-slate-100 text-slate-600 hover:bg-sbi/10 hover:text-sbi border border-slate-200 hover:border-sbi/30 px-3 py-1.5 rounded-full transition-all shrink-0 cursor-pointer">
                        Create Budget
                      </button>
                      <button onClick={() => handleChatSubmit(undefined, "salary increased")} className="text-[11px] bg-slate-100 text-slate-600 hover:bg-sbi/10 hover:text-sbi border border-slate-200 hover:border-sbi/30 px-3 py-1.5 rounded-full transition-all shrink-0 cursor-pointer">
                        Salary Change
                      </button>
                    </div>

                    {/* Chat Input form */}
                    <form onSubmit={handleChatSubmit} className="p-4 bg-white border-t border-slate-100 flex gap-3">
                      <input 
                        type="text" 
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Ask SmartLife AI about your spending or goals..."
                        className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-sbi focus:bg-white transition-all text-slate-800"
                        disabled={chatIsTyping}
                      />
                      <button 
                        type="submit" 
                        className="bg-sbi hover:bg-sbi-dark text-white font-semibold px-6 py-3 rounded-xl shadow-md transition-colors"
                        disabled={chatIsTyping}
                      >
                        Send
                      </button>
                    </form>
                  </div>

                  {/* Agent Workflow Execution Sidebar panel */}
                  <div className="lg:col-span-5 flex flex-col gap-6">
                    <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wide border-b border-slate-100 pb-3 mb-4">
                          Agentic Collaboration Visualizer
                        </h4>
                        {chatIsTyping ? (
                          <div className="space-y-5 py-4">
                            <p className="text-xs text-slate-500 leading-relaxed">
                              The Orchestrator is executing the multi-agent decision cycle:
                            </p>
                            <div className="flex flex-col gap-4">
                              {[
                                { step: 1, label: "UNDERSTANDING REQUEST" },
                                { step: 2, label: "AGENT ORCHESTRATOR" },
                                { step: 3, label: "SELECTING AGENTS" },
                                { step: 4, label: "ANALYZING FINANCIAL DATA" },
                                { step: 5, label: "GENERATING RECOMMENDATION" }
                              ].map((item) => {
                                const isCurrent = chatTypingStep === item.step;
                                const isDone = chatTypingStep > item.step;
                                return (
                                  <div key={item.step} className="flex items-center gap-3.5">
                                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                                      isDone 
                                        ? 'bg-emerald-500 text-white' 
                                        : isCurrent 
                                          ? 'bg-sbi text-white ring-4 ring-sbi/20 animate-pulse' 
                                          : 'bg-slate-100 text-slate-400 border border-slate-200'
                                    }`}>
                                      {isDone ? '✓' : item.step}
                                    </div>
                                    <span className={`text-xs font-bold tracking-wide uppercase transition-colors ${
                                      isCurrent 
                                        ? 'text-sbi' 
                                        : isDone 
                                          ? 'text-emerald-600' 
                                          : 'text-slate-400'
                                    }`}>
                                      {item.label}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        ) : chatWorkflow.length > 0 ? (
                          <div className="space-y-4">
                            <p className="text-xs text-slate-500 leading-relaxed">
                              SmartLife parsed your message and activated the following workflow to calculate your response.
                            </p>
                            <AgentWorkflowVisualizer workflow={chatWorkflow} activeAgents={chatActiveAgents} />
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center py-20 text-center text-slate-400 gap-3">
                            <Cpu className="w-12 h-12 text-slate-300 animate-pulse" />
                            <p className="text-xs max-w-xs leading-normal">
                              Ask a question on the left panel. The orchestrator will dynamically generate the multi-agent pathway map.
                            </p>
                          </div>
                        )}
                      </div>
                      
                      {/* Short cut actions */}
                      <div className="pt-4 border-t border-slate-100 grid grid-cols-2 gap-3">
                        <button 
                          onClick={() => setCurrentPage('goals')}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold py-2.5 rounded-xl border border-slate-200"
                        >
                          Create Goal
                        </button>
                        <button 
                          onClick={() => handleOptimizeBudget()}
                          className="bg-sbi/10 hover:bg-sbi/25 text-sbi text-xs font-semibold py-2.5 rounded-xl border border-sbi/20"
                        >
                          Create Saving Plan
                        </button>
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* ----------------- SUBVIEW: TRANSACTIONS ----------------- */}
              {currentPage === 'transactions' && (
                <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col gap-6">
                  
                  {/* Title and Search filters row */}
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-5">
                    <div className="flex items-center justify-between w-full md:w-auto">
                      <div>
                        <h2 className="text-lg font-bold text-slate-800 uppercase tracking-wide">All Transactions</h2>
                        <p className="text-xs text-slate-500">Live ledger of simulated account expenses and salary credits.</p>
                      </div>
                      <button 
                        onClick={() => setIsAddTxOpen(!isAddTxOpen)}
                        className="md:hidden bg-sbi hover:bg-sbi-dark text-white text-xs font-semibold px-3 py-1.5 rounded-xl shadow-sm flex items-center gap-1 shrink-0 ml-4"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                      {/* Search Bar */}
                      <div className="relative flex-1 md:flex-initial">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input 
                          type="text" 
                          placeholder="Search merchant..."
                          value={txSearch}
                          onChange={(e) => setTxSearch(e.target.value)}
                          className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs w-full focus:outline-none focus:border-sbi text-slate-800"
                        />
                      </div>
                      {/* Category Filter */}
                      <select 
                        value={txCategoryFilter}
                        onChange={(e) => setTxCategoryFilter(e.target.value)}
                        className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 focus:outline-none"
                      >
                        <option value="">All Categories</option>
                        <option value="Food">Food</option>
                        <option value="Shopping">Shopping</option>
                        <option value="Travel">Travel</option>
                        <option value="Bills">Bills</option>
                        <option value="Entertainment">Entertainment</option>
                        <option value="Salary">Salary</option>
                        <option value="Other">Other</option>
                      </select>
                      {/* Type Filter */}
                      <select 
                        value={txTypeFilter}
                        onChange={(e) => setTxTypeFilter(e.target.value)}
                        className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 focus:outline-none"
                      >
                        <option value="">All Types</option>
                        <option value="income">Credits</option>
                        <option value="expense">Debits</option>
                      </select>
                      
                      <button 
                        onClick={() => setIsAddTxOpen(!isAddTxOpen)}
                        className="hidden md:flex bg-sbi hover:bg-sbi-dark text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-sm items-center gap-1 shrink-0"
                      >
                        <Plus className="w-4 h-4" /> Add Transaction
                      </button>
                    </div>
                  </div>

                  {isAddTxOpen && (
                    <form onSubmit={handleAddTransaction} className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col gap-4 max-w-xl fade-in">
                      <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide">Add Simulated Transaction</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 mb-1">Description</label>
                          <input 
                            type="text" 
                            value={newTxDesc}
                            onChange={(e) => setNewTxDesc(e.target.value)}
                            placeholder="e.g. Swiggy - Dinner Order"
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-sbi text-slate-800"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 mb-1">Merchant</label>
                          <input 
                            type="text" 
                            value={newTxMerchant}
                            onChange={(e) => setNewTxMerchant(e.target.value)}
                            placeholder="e.g. Swiggy"
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-sbi text-slate-800"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 mb-1">Amount (₹)</label>
                          <input 
                            type="number" 
                            value={newTxAmount}
                            onChange={(e) => setNewTxAmount(e.target.value)}
                            placeholder="450"
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-sbi text-slate-800 font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 mb-1">Category</label>
                          <select 
                            value={newTxCategory}
                            onChange={(e) => setNewTxCategory(e.target.value)}
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-600 focus:outline-none"
                          >
                            <option value="Food">Food</option>
                            <option value="Shopping">Shopping</option>
                            <option value="Travel">Travel</option>
                            <option value="Bills">Bills</option>
                            <option value="Entertainment">Entertainment</option>
                            <option value="Salary">Salary</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 mb-1">Type</label>
                          <select 
                            value={newTxType}
                            onChange={(e) => setNewTxType(e.target.value as any)}
                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-600 focus:outline-none"
                          >
                            <option value="expense">Debit (Expense)</option>
                            <option value="income">Credit (Income)</option>
                          </select>
                        </div>
                      </div>
                      <div className="flex gap-3 justify-end mt-2">
                        <button 
                          type="button" 
                          onClick={() => setIsAddTxOpen(false)}
                          className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold rounded-xl"
                        >
                          Cancel
                        </button>
                        <button 
                          type="submit" 
                          className="px-4 py-2 bg-sbi hover:bg-sbi-dark text-white text-xs font-semibold rounded-xl shadow"
                        >
                          Add Transaction
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Transactions Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 text-xs font-bold uppercase tracking-wider">
                          <th className="py-3.5 px-4">Merchant</th>
                          <th className="py-3.5 px-4">Category</th>
                          <th className="py-3.5 px-4">Date</th>
                          <th className="py-3.5 px-4 text-right">Amount</th>
                          <th className="py-3.5 px-4 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                        {filteredTransactions.length > 0 ? (
                          filteredTransactions.map((tx) => (
                            <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors">
                              <td className="py-3.5 px-4 font-semibold text-slate-800">
                                {tx.description}
                              </td>
                              <td className="py-3.5 px-4">
                                <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${
                                  tx.category === 'Salary' 
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                                    : 'bg-slate-50 text-slate-600 border-slate-200'
                                }`}>
                                  {tx.category}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-slate-500 font-mono">
                                {new Date(tx.date).toLocaleDateString('en-IN', {
                                  day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                                })}
                              </td>
                              <td className={`py-3.5 px-4 text-right font-bold font-mono ${
                                tx.type === 'income' ? 'text-emerald-600' : 'text-slate-800'
                              }`}>
                                {tx.type === 'income' ? '+' : '-'} ₹{tx.amount.toLocaleString('en-IN')}
                              </td>
                              <td className="py-3.5 px-4 text-right">
                                <button 
                                  onClick={() => handleDeleteTransaction(tx.id)}
                                  className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-1.5 rounded-lg border border-transparent hover:border-rose-100 transition-colors"
                                  title="Delete Transaction"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="py-10 text-center text-slate-400 italic">No transactions match these filter parameters.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                </div>
              )}

              {/* ----------------- SUBVIEW: SPENDING INSIGHTS ----------------- */}
              {currentPage === 'spending' && (
                <div className="flex flex-col gap-6">
                  
                  {/* Top Summary Cards */}
                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Spending</span>
                      <h4 className="text-3xl font-extrabold text-slate-800 mt-2">₹{user?.monthly_spending.toLocaleString('en-IN')}</h4>
                      <p className="text-xs text-slate-500 mt-2">Discretionary outlay for the current calendar cycle</p>
                    </div>

                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Primary Category</span>
                      <h4 className="text-3xl font-extrabold text-slate-800 mt-2">Shopping</h4>
                      <p className="text-xs text-rose-500 mt-2 font-bold">+12% increase from monthly average</p>
                    </div>

                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                      <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Potential Savings</span>
                      <h4 className="text-3xl font-extrabold text-teal-600 mt-2">₹2,300</h4>
                      <p className="text-xs text-slate-500 mt-2">Estimated by trimmimg dining & coffee outlays</p>
                    </div>
                  </div>

                  {/* Core Insights content */}
                  <div className="grid lg:grid-cols-2 gap-6">
                    
                    {/* Recharts Bar chart of categories */}
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col h-[380px]">
                      <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Category Outlays (₹)</h3>
                      <div className="flex-1 min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={spendingCategoryData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                            <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                            <Tooltip formatter={(value) => `₹${value ? Number(value).toLocaleString('en-IN') : '0'}`} />
                            <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* AI Insights & Optimization triggers */}
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 border-b border-slate-100 pb-3">AI Agent Insights</h3>
                        <div className="space-y-4">
                          <div className="flex gap-3 text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-150">
                            <Lightbulb className="w-5 h-5 text-amber-500 shrink-0" />
                            <div>
                              <h4 className="font-bold text-slate-800">Shopping drift detected</h4>
                              <p className="text-slate-500 mt-1 leading-relaxed">
                                Amazon & Myntra purchases have reached ₹6,998. Delaying your next non-essential retail purchase by 10 days recovers approximately ₹1,500.
                              </p>
                            </div>
                          </div>

                          <div className="flex gap-3 text-xs text-slate-700 bg-slate-50 p-3.5 rounded-xl border border-slate-150">
                            <Lightbulb className="w-5 h-5 text-indigo-500 shrink-0" />
                            <div>
                              <h4 className="font-bold text-slate-800">Dining delivery inflation</h4>
                              <p className="text-slate-500 mt-1 leading-relaxed">
                                Swiggy transactions account for ₹4,220 this month. A weekly target limit of ₹1,000 stabilizes this back to target levels.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-col gap-4">
                        <button 
                          onClick={() => handleOptimizeBudget()}
                          className="bg-sbi hover:bg-sbi-dark text-white font-bold text-sm px-6 py-4 rounded-xl shadow-md w-full flex items-center justify-center gap-2 cursor-pointer"
                          disabled={isOptimizingBudget}
                        >
                          <Sparkles className={`w-4 h-4 ${isOptimizingBudget ? 'animate-spin' : ''}`} /> 
                          {isOptimizingBudget ? 'Optimizing Budget...' : 'Optimize My Budget'}
                        </button>
                        
                        {isOptimizingBudget && (
                          <div className="fade-in mt-2">
                            <AgentWorkflowVisualizer 
                              workflow={optimizationWorkflow} 
                              activeAgents={["Spending Intelligence Agent", "Financial Coach Agent", "Goal Planning Agent"]} 
                            />
                          </div>
                        )}
                      </div>
                    </div>

                  </div>

                </div>
              )}

              {/* ----------------- SUBVIEW: GOALS ----------------- */}
              {currentPage === 'goals' && (
                <div className="grid lg:grid-cols-12 gap-6 items-stretch">
                  
                  {/* Goals listing and calculations */}
                  <div className="lg:col-span-8 flex flex-col gap-6">
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col gap-5">
                      <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-3">Active Financial Goals</h3>
                      <div className="flex flex-col gap-6">
                        {goals.map(goal => {
                          const progress = Math.round((goal.current_savings / goal.target_amount) * 100);
                          const remaining = goal.target_amount - goal.current_savings;
                          return (
                            <div key={goal.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-150 hover:border-slate-200 transition-all flex flex-col gap-3">
                              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                                <div>
                                  <h4 className="font-bold text-slate-800 text-sm">{goal.name}</h4>
                                  <p className="text-xs text-slate-500">Target Date: {new Date(goal.target_date).toLocaleDateString('en-IN', {month: 'long', year: 'numeric'})}</p>
                                </div>
                                <div className="text-right">
                                  <span className="text-xs text-slate-400">Target Remaining:</span>
                                  <h5 className="font-bold text-slate-700 text-sm">₹{remaining.toLocaleString('en-IN')}</h5>
                                </div>
                              </div>

                              <div className="flex items-center gap-3">
                                <div className="flex-1 bg-slate-200 h-2.5 rounded-full overflow-hidden">
                                  <div className="bg-sbi h-full rounded-full" style={{ width: `${progress}%` }}></div>
                                </div>
                                <span className="text-xs font-bold text-slate-500 font-mono w-10 text-right">{progress}%</span>
                              </div>

                              <div className="flex flex-col sm:flex-row justify-between gap-2 pt-2 border-t border-slate-200/50 text-[11px] text-slate-500">
                                <span>Current Savings: <span className="font-bold text-slate-700">₹{goal.current_savings.toLocaleString()}</span> / ₹{goal.target_amount.toLocaleString()}</span>
                                <span className="bg-sbi/10 text-sbi px-2 py-0.5 rounded font-bold">
                                  Rec. monthly contribution: ₹{goal.recommended_contribution.toLocaleString()}/mo
                                </span>
                              </div>

                              <div className="flex items-center gap-2 pt-2 border-t border-slate-200/50 mt-1">
                                <div className="relative flex-1">
                                  <input 
                                    type="number" 
                                    placeholder="Add savings contribution (₹)..." 
                                    value={goalContributionAmounts[goal.id] || ''}
                                    onChange={(e) => setGoalContributionAmounts(prev => ({ ...prev, [goal.id]: e.target.value }))}
                                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-[11px] focus:outline-none focus:border-sbi text-slate-800"
                                  />
                                </div>
                                <button 
                                  onClick={() => handleContribute(goal.id)}
                                  className="bg-sbi hover:bg-sbi-dark text-white text-[10px] font-bold px-3 py-1.5 rounded-xl border border-sbi/10 shadow-sm transition-all"
                                >
                                  Contribute
                                </button>
                                <button 
                                  onClick={() => handleDeleteGoal(goal.id)}
                                  className="text-rose-500 hover:text-rose-750 hover:bg-rose-50 p-1.5 rounded-xl border border-rose-100/50 transition-colors"
                                  title="Delete Goal"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Create Goal Form */}
                  <div className="lg:col-span-4 flex flex-col gap-6">
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-3 mb-4">Create Financial Goal</h3>
                        
                        {goalError && (
                          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-600 text-xs flex gap-2">
                            <ShieldAlert className="w-4 h-4 shrink-0" />
                            <span>{goalError}</span>
                          </div>
                        )}
                        {goalSuccess && (
                          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-600 text-xs flex gap-2">
                            <Check className="w-4 h-4 shrink-0" />
                            <span>{goalSuccess}</span>
                          </div>
                        )}

                        <form onSubmit={handleGoalSubmit} className="flex flex-col gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-slate-500 mb-1">Goal Name</label>
                            <input 
                              type="text" 
                              value={newGoalName}
                              onChange={(e) => setNewGoalName(e.target.value)}
                              placeholder="e.g. Travel, Emergency, Laptop"
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-sbi text-slate-800"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-500 mb-1">Category</label>
                            <select 
                              value={newGoalCategory}
                              onChange={(e) => setNewGoalCategory(e.target.value)}
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 focus:outline-none"
                            >
                              <option value="Travel">Travel</option>
                              <option value="Emergency Fund">Emergency Fund</option>
                              <option value="Laptop">Laptop</option>
                              <option value="Education">Education</option>
                              <option value="Vehicle">Vehicle</option>
                              <option value="Home">Home</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-500 mb-1">Target Amount (₹)</label>
                            <input 
                              type="number" 
                              value={newGoalTarget}
                              onChange={(e) => setNewGoalTarget(e.target.value)}
                              placeholder="60000"
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-sbi text-slate-800 font-mono"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-500 mb-1">Current Savings (₹)</label>
                            <input 
                              type="number" 
                              value={newGoalCurrent}
                              onChange={(e) => setNewGoalCurrent(e.target.value)}
                              placeholder="10000"
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-sbi text-slate-800 font-mono"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-slate-500 mb-1">Target Date</label>
                            <input 
                              type="date" 
                              value={newGoalDate}
                              onChange={(e) => setNewGoalDate(e.target.value)}
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-sbi text-slate-800"
                            />
                          </div>

                          <button 
                            type="submit" 
                            className="bg-sbi hover:bg-sbi-dark text-white font-bold text-xs py-3.5 rounded-xl shadow-md w-full mt-2"
                          >
                            Calculate & Save Goal
                          </button>
                        </form>
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* ----------------- SUBVIEW: FINANCIAL HEALTH ----------------- */}
              {currentPage === 'health' && (
                <div className="flex flex-col gap-6">
                  
                  {/* Headline metrics */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center gap-8">
                    {/* Big score indicator */}
                    <div className="relative w-36 h-36 flex items-center justify-center circle-progress shrink-0">
                      <svg className="w-full h-full">
                        <circle cx="72" cy="72" r="62" className="stroke-slate-100 fill-none" strokeWidth="10" />
                        <circle cx="72" cy="72" r="62" className="stroke-sbi fill-none" strokeWidth="10" 
                          strokeDasharray={2 * Math.PI * 62} 
                          strokeDashoffset={2 * Math.PI * 62 * (1 - (healthScore?.overall || 82)/100)}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute flex flex-col items-center justify-center circle-progress" style={{ transform: 'rotate(90deg)' }}>
                        <span className="text-3xl font-extrabold text-slate-800">{healthScore?.overall || 82}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Overall</span>
                      </div>
                    </div>

                    <div>
                      <h2 className="text-xl font-bold text-slate-800">Your Financial Health Score is Healthy</h2>
                      <p className="text-sm text-slate-500 mt-1 max-w-xl leading-relaxed">
                        SBI SmartLife calculates your financial fitness index based on saving consistency, debt-to-income limits, emergency buffers, and investment ratios.
                      </p>
                    </div>
                  </div>

                  {/* Subscore breakdowns */}
                  <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-center">
                      <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Savings Rate</span>
                      <h4 className="text-2xl font-extrabold text-slate-700 mt-2">{healthScore?.savings_rate || 85} / 100</h4>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
                        <div className="bg-teal-500 h-full rounded-full" style={{ width: `${healthScore?.savings_rate || 85}%` }}></div>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-center">
                      <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Spending Control</span>
                      <h4 className="text-2xl font-extrabold text-slate-700 mt-2">{healthScore?.spending_control || 78} / 100</h4>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
                        <div className="bg-indigo-500 h-full rounded-full" style={{ width: `${healthScore?.spending_control || 78}%` }}></div>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-center">
                      <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Emergency Fund</span>
                      <h4 className="text-2xl font-extrabold text-slate-700 mt-2">{healthScore?.emergency_fund || 72} / 100</h4>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
                        <div className="bg-rose-500 h-full rounded-full" style={{ width: `${healthScore?.emergency_fund || 72}%` }}></div>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-center">
                      <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Goal Speed</span>
                      <h4 className="text-2xl font-extrabold text-slate-700 mt-2">{healthScore?.goal_progress || 88} / 100</h4>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
                        <div className="bg-purple-500 h-full rounded-full" style={{ width: `${healthScore?.goal_progress || 88}%` }}></div>
                      </div>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-center">
                      <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block font-sans">Consistency</span>
                      <h4 className="text-2xl font-extrabold text-slate-700 mt-2">{healthScore?.financial_consistency || 86} / 100</h4>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
                        <div className="bg-amber-500 h-full rounded-full" style={{ width: `${healthScore?.financial_consistency || 86}%` }}></div>
                      </div>
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                    <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-3 mb-4">Improvement Recommendations</h3>
                    <div className="flex flex-col gap-4">
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-150 flex gap-3 text-xs leading-relaxed text-slate-600">
                        <div className="w-5 h-5 rounded bg-emerald-50 text-emerald-600 font-bold shrink-0 flex items-center justify-center">1</div>
                        <div>
                          <h4 className="font-bold text-slate-800">Increase Emergency Fund reserves</h4>
                          <p className="mt-1">
                            Your emergency fund stands at ₹30,000, which is below the optimal threshold of 3 months expenses (₹70,500). Transferring ₹5,000 monthly straight to this goal will increase your health index by +8 points.
                          </p>
                        </div>
                      </div>

                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-150 flex gap-3 text-xs leading-relaxed text-slate-600">
                        <div className="w-5 h-5 rounded bg-emerald-50 text-emerald-600 font-bold shrink-0 flex items-center justify-center">2</div>
                        <div>
                          <h4 className="font-bold text-slate-800">Review shopping outlays</h4>
                          <p className="mt-1">
                            Discretionary retail outlays (Shopping) accounts for 30% of your expenses. Setting an automated warning trigger inside Settings when shopping exceeds ₹4,000 helps enforce budget controls.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* ----------------- SUBVIEW: AI AGENTS STATUS MONITOR ----------------- */}
              {currentPage === 'agents' && (
                <div className="flex flex-col gap-6">
                  
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800">AI Agent Activity Center</h2>
                    <p className="text-sm text-slate-500 mt-1">SmartLife coordinate specialized agents through the orchestrator to continuously process and engage customer behaviors.</p>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {agentsStatus.map((ag) => (
                      <div key={ag.name} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between min-h-[220px]">
                        <div>
                          <div className="flex justify-between items-start mb-3">
                            <h3 className="font-bold text-slate-800 text-sm">{ag.name}</h3>
                            <span className="text-[9px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200 font-bold uppercase tracking-wider">
                              {ag.status}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 font-mono mb-3">
                            Last Active: {ag.last_activity}
                          </div>
                          <div className="text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-slate-600 leading-normal font-light">
                            <span className="font-bold text-slate-700">Task:</span> {ag.task}
                          </div>
                        </div>

                        <div className="text-[11px] text-indigo-700 bg-indigo-50 border border-indigo-100 p-2 rounded-lg mt-3 flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span><span className="font-bold">Result:</span> {ag.result}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              )}

              {/* ----------------- SUBVIEW: NOTIFICATIONS ----------------- */}
              {currentPage === 'notifications' && (
                <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col gap-6">
                  
                  <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                    <div>
                      <h2 className="text-lg font-bold text-slate-800 uppercase tracking-wide">Proactive Engagement Notifications</h2>
                      <p className="text-xs text-slate-500">Autonomous notifications generated by Customer Engagement Agent.</p>
                    </div>
                    <span className="text-xs font-mono text-slate-400">
                      Unread: {notifications.filter(n => !n.read).length}
                    </span>
                  </div>

                  <div className="flex flex-col gap-4">
                    {notifications.length > 0 ? (
                      notifications.map(notif => (
                        <div key={notif.id} className={`p-4 rounded-2xl border flex gap-4 transition-all ${
                          notif.read ? 'bg-slate-50/50 border-slate-150 opacity-70' : 'bg-white border-slate-200 shadow-sm'
                        }`}>
                          <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${getNotifTypeColor(notif.type)}`}>
                            <Bell className="w-4.5 h-4.5" />
                          </div>
                          <div className="flex-1 flex flex-col sm:flex-row justify-between items-start gap-2">
                            <div>
                              <h4 className="text-xs font-extrabold text-slate-800 flex items-center gap-2">
                                {notif.title}
                                {!notif.read && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                                )}
                              </h4>
                              <p className="text-xs text-slate-500 mt-1 leading-normal font-light">{notif.message}</p>
                              <span className="text-[10px] text-slate-400 mt-2 block font-mono">
                                {new Date(notif.timestamp).toLocaleString('en-IN', {
                                  day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                                })}
                              </span>
                            </div>

                            {!notif.read && (
                              <button 
                                onClick={() => handleMarkNotifRead(notif.id)}
                                className="text-[10px] text-sbi hover:underline font-semibold shrink-0"
                              >
                                Mark as Read
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-10 text-slate-400 italic">No notifications found</div>
                    )}
                  </div>

                </div>
              )}

              {/* ----------------- SUBVIEW: LIFE EVENTS SIMULATOR ----------------- */}
              {currentPage === 'life-events' && (
                <div className="grid lg:grid-cols-12 gap-6 items-stretch">
                  
                  {/* Simulation selection card */}
                  <div className="lg:col-span-4 flex flex-col gap-6">
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                      <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-3 mb-4">Life Event Simulator</h3>
                      <p className="text-xs text-slate-500 leading-normal mb-5">
                        Trigger a simulated life event. The Life Event Agent will calculate optimal capital distribution and budget alterations.
                      </p>

                      <div className="flex flex-col gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 mb-1.5">Select Event Scenario</label>
                          <select 
                            value={selectedLifeEvent}
                            onChange={(e) => setSelectedLifeEvent(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none"
                          >
                            <option value="salary_increase">Salary Increase</option>
                            <option value="new_job">New Job Transition</option>
                            <option value="marriage_planning">Marriage Planning</option>
                            <option value="higher_education">Higher Education Planning</option>
                            <option value="buying_vehicle">Buying a Vehicle</option>
                            <option value="buying_home">Buying a Home</option>
                          </select>
                        </div>

                        {selectedLifeEvent === 'salary_increase' && (
                          <div>
                            <label className="block text-xs font-semibold text-slate-500 mb-1">Increase Amount (₹/mo)</label>
                            <input 
                              type="number" 
                              value={lifeEventSalaryAmount}
                              onChange={(e) => setLifeEventSalaryAmount(e.target.value)}
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-sbi text-slate-800 font-mono"
                            />
                          </div>
                        )}

                        <button 
                          onClick={handleTriggerLifeEvent}
                          className="bg-sbi hover:bg-sbi-dark text-white font-bold text-xs py-3.5 rounded-xl shadow-md w-full mt-2 flex items-center justify-center gap-1.5"
                          disabled={lifeEventLoading}
                        >
                          {lifeEventLoading ? 'Processing Event...' : 'Trigger Simulation'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Simulator Results visualizer */}
                  <div className="lg:col-span-8 flex flex-col gap-6">
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-3 mb-4">Simulation Recommendations</h3>
                        
                        {lifeEventLoading && (
                          <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-400">
                            <RefreshCw className="w-10 h-10 animate-spin text-sbi" />
                            <p className="text-xs">Life Event Agent calculating financial structural adjustments...</p>
                          </div>
                        )}

                        {!lifeEventLoading && lifeEventResult && (
                          <div className="space-y-6 fade-in">
                            <div className="p-4 bg-indigo-50 border border-indigo-150 rounded-2xl text-xs leading-relaxed text-indigo-900">
                              <h4 className="font-extrabold text-sm mb-2 flex items-center gap-1.5 text-indigo-950">
                                <Sparkles className="w-4 h-4 text-amber-500" /> Life Event Agent Recommendation:
                              </h4>
                              <p className="whitespace-pre-line leading-relaxed font-light">{lifeEventResult.recommendation}</p>
                            </div>

                            <div>
                              <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3">Activated Agent Orchestration:</h4>
                              <AgentWorkflowVisualizer 
                                workflow={lifeEventResult.workflow} 
                                activeAgents={lifeEventResult.agents} 
                              />
                            </div>
                          </div>
                        )}

                        {!lifeEventLoading && !lifeEventResult && (
                          <div className="flex flex-col items-center justify-center py-24 text-slate-400 text-center gap-3">
                            <Briefcase className="w-12 h-12 text-slate-300" />
                            <p className="text-xs max-w-sm leading-normal">
                              Trigger a simulation to observe how the Life Event Agent restructures budgets, savings targets, and provides customized bank advisory workflows.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* ----------------- SUBVIEW: REPORTS ----------------- */}
              {currentPage === 'reports' && (
                <div className="flex flex-col gap-6">
                  
                  {/* Download and print controls row */}
                  <div className="flex justify-between items-center border-b border-slate-200 pb-4 no-print">
                    <div>
                      <h2 className="text-lg font-bold text-slate-800 uppercase tracking-wide">SBI SmartLife Financial Statement Report</h2>
                      <p className="text-xs text-slate-500">Summary compiled for evaluation. Ready for printing or export.</p>
                    </div>
                    <button 
                      onClick={() => window.print()}
                      className="bg-sbi hover:bg-sbi-dark text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md flex items-center gap-2 transition-all"
                    >
                      <Printer className="w-4 h-4" /> Print / Save as PDF
                    </button>
                  </div>

                  {/* Report Body */}
                  {reportData ? (
                    <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col gap-6 print-card">
                      
                      {/* Brand Header */}
                      <div className="flex justify-between items-center border-b border-slate-200 pb-5">
                        <div className="flex items-center gap-2">
                          <div className="w-9 h-9 rounded-lg bg-sbi flex items-center justify-center text-white"><Cpu className="w-5 h-5" /></div>
                          <div>
                            <h2 className="text-md font-bold text-slate-900">SBI SmartLife Report</h2>
                            <p className="text-[10px] text-slate-400">Agentic AI Financial companion statement</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <h4 className="text-xs font-bold text-slate-800">Date: {new Date().toLocaleDateString('en-IN', {day: 'numeric', month: 'long', year: 'numeric'})}</h4>
                          <p className="text-[10px] text-slate-400">Client Account: {reportData.user.name}</p>
                        </div>
                      </div>

                      {/* Primary Data Table */}
                      <div className="grid md:grid-cols-4 gap-4">
                        <div className="border border-slate-100 p-4 rounded-xl text-center">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Financial Health Score</span>
                          <span className="text-3xl font-extrabold text-slate-800 mt-2 block">{reportData.health.overall} / 100</span>
                        </div>
                        <div className="border border-slate-100 p-4 rounded-xl text-center">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Monthly Income</span>
                          <span className="text-2xl font-extrabold text-slate-800 mt-2 block">₹{reportData.monthly_summary.income.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="border border-slate-100 p-4 rounded-xl text-center">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Monthly Spending</span>
                          <span className="text-2xl font-extrabold text-slate-800 mt-2 block">₹{reportData.monthly_summary.spending.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="border border-slate-100 p-4 rounded-xl text-center">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-sans">Current Savings</span>
                          <span className="text-2xl font-extrabold text-slate-800 mt-2 block">₹{reportData.monthly_summary.savings.toLocaleString('en-IN')}</span>
                        </div>
                      </div>

                      {/* Goals table summary */}
                      <div>
                        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">Goal Progress Summary</h4>
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase">
                              <th className="py-2">Goal Target Name</th>
                              <th className="py-2 text-right">Target Amount</th>
                              <th className="py-2 text-right">Current Savings</th>
                              <th className="py-2 text-right">Monthly Rec. Deposit</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-slate-700">
                            {reportData.goals.map(g => (
                              <tr key={g.id}>
                                <td className="py-2.5 font-semibold text-slate-800">{g.name}</td>
                                <td className="py-2.5 text-right font-mono">₹{g.target_amount.toLocaleString()}</td>
                                <td className="py-2.5 text-right font-mono">₹{g.current_savings.toLocaleString()}</td>
                                <td className="py-2.5 text-right font-mono text-sbi font-bold">₹{g.recommended_contribution.toLocaleString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* AI Recommendations */}
                      <div className="border-t border-slate-200 pt-5 flex flex-col gap-3">
                        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">AI Coach Action Directives</h4>
                        <ul className="list-disc pl-5 text-xs text-slate-600 space-y-2 leading-relaxed font-light">
                          {reportData.recommendations.map((rec, idx) => (
                            <li key={idx}>{rec}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Small disclaimer at bottom */}
                      <div className="text-[10px] text-slate-400 italic text-center mt-6 pt-4 border-t border-slate-100">
                        "Prototype using simulated financial data. Generated for evaluation under GFF SBI Hackathon 2026. This is not legal or regulatory financial advice."
                      </div>

                    </div>
                  ) : (
                    <div className="text-center py-20 text-slate-400">Loading Report data from server...</div>
                  )}

                </div>
              )}

              {/* ----------------- SUBVIEW: SETTINGS ----------------- */}
              {currentPage === 'settings' && (
                <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col gap-8">
                  
                  <div>
                    <h2 className="text-lg font-bold text-slate-800 uppercase tracking-wide">Settings & Customization</h2>
                    <p className="text-xs text-slate-500">Configure SBI SmartLife brand themes, notifications, and profile details.</p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    
                    {/* Left: Profile Form */}
                    <div className="flex flex-col gap-5 border-r border-slate-100 pr-0 lg:pr-8">
                      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2">Edit Customer Profile</h3>
                      <form onSubmit={handleUpdateProfile} className="flex flex-col gap-4">
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 mb-1 uppercase">Full Name</label>
                          <input 
                            type="text" 
                            value={profileName}
                            onChange={(e) => setProfileName(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-sbi text-slate-800 font-semibold"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 mb-1 uppercase">Age</label>
                            <input 
                              type="number" 
                              value={profileAge}
                              onChange={(e) => setProfileAge(e.target.value)}
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-sbi text-slate-800"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold text-slate-500 mb-1 uppercase">Occupation</label>
                            <input 
                              type="text" 
                              value={profileOccupation}
                              onChange={(e) => setProfileOccupation(e.target.value)}
                              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-sbi text-slate-800"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-500 mb-1 uppercase">Monthly Income (₹)</label>
                          <input 
                            type="number" 
                            value={profileIncome}
                            onChange={(e) => setProfileIncome(e.target.value)}
                            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-sbi text-slate-800 font-mono font-bold"
                          />
                        </div>
                        <button 
                          type="submit" 
                          className="bg-sbi hover:bg-sbi-dark text-white text-xs font-semibold py-2.5 rounded-xl border border-sbi/10 shadow-sm mt-2 transition-all"
                        >
                          Save Changes
                        </button>
                      </form>
                    </div>

                    {/* Right: Customization Preferences */}
                    <div className="flex flex-col gap-5 text-xs text-slate-700">
                      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2">Prototype Customizations</h3>
                      
                      <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-150">
                        <div>
                          <h4 className="font-bold text-slate-800">Connection Mode</h4>
                          <p className="text-[10px] text-slate-400 mt-0.5">Toggle live connection to the FastAPI local server.</p>
                        </div>
                        <button 
                          onClick={() => {
                            apiService.setMockMode(!isMockMode);
                            setIsMockMode(!isMockMode);
                            refreshAllData();
                          }}
                          className={`px-3 py-1.5 rounded-xl font-bold border transition-colors ${
                            isMockMode 
                              ? 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100' 
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                          }`}
                        >
                          {isMockMode ? 'Self-Contained Mock' : 'FastAPI Connected'}
                        </button>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-150">
                        <div>
                          <h4 className="font-bold text-slate-800">Theme Engine</h4>
                          <p className="text-[10px] text-slate-400 mt-0.5">Switch brand styling between classic SBI and GFF.</p>
                        </div>
                        <div className="flex gap-2">
                          <button className="px-2 py-1 bg-sbi text-white text-[10px] font-bold rounded-lg border border-sbi/10 shadow-sm">SBI Blue</button>
                          <button className="px-2 py-1 bg-amber-500/10 text-amber-700 text-[10px] font-bold rounded-lg border border-amber-200 hover:bg-amber-500 hover:text-white transition-all">GFF Saffron</button>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 p-3 bg-slate-50 rounded-xl border border-slate-150">
                        <h4 className="font-bold text-slate-800">Proactive Notifications</h4>
                        <div className="flex flex-col gap-1.5 mt-1">
                          <label className="flex items-center gap-2">
                            <input type="checkbox" defaultChecked className="rounded text-sbi focus:ring-sbi" />
                            <span>Transactional anomaly triggers</span>
                          </label>
                          <label className="flex items-center gap-2">
                            <input type="checkbox" defaultChecked className="rounded text-sbi focus:ring-sbi" />
                            <span>Proactive goal deadline reminders</span>
                          </label>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 p-3 bg-slate-50 rounded-xl border border-slate-150">
                        <h4 className="font-bold text-slate-800">AI Personalization Agent</h4>
                        <label className="flex items-center gap-2">
                          <input type="checkbox" defaultChecked className="rounded text-sbi focus:ring-sbi" />
                          <span>Deep scanning budget outlays</span>
                        </label>
                      </div>

                      <div className="flex items-center justify-between gap-4 mt-2">
                        <button 
                          onClick={() => {
                            localStorage.clear();
                            alert("Demo session cache reset successfully!");
                            window.location.reload();
                          }}
                          className="flex-1 bg-rose-50 text-rose-700 hover:bg-rose-100 py-2.5 rounded-xl font-bold border border-rose-200 text-center transition-all"
                        >
                          Reset Session
                        </button>
                        <button 
                          onClick={() => {
                            localStorage.removeItem('sbi_session_token');
                            setIsAuthenticated(false);
                            setCurrentPage('landing');
                          }}
                          className="flex-1 bg-slate-800 hover:bg-slate-900 text-white py-2.5 rounded-xl font-bold border border-slate-800 text-center transition-all"
                        >
                          Log Out
                        </button>
                      </div>

                    </div>
                  </div>

                </div>
              )}

            </div>
          </main>
        </div>
      )}

    </div>
  );
}

export default App;
