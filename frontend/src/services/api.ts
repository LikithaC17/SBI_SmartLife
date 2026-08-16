import { 
  User, Transaction, Goal, Notification, AgentStatus, 
  ChatResponse, LifeEventResult, ReportData, HealthScoreBreakdown 
} from '../types';

// API Base URL - FastAPI default port is 8000
const API_BASE = 'http://localhost:8000/api';

// --- LOCAL MOCK DATABASE STATE ---
// Used when backend server is offline or fails
let mockUser: User = {
  name: "Likitha C.",
  age: 21,
  occupation: "Student / Young Professional",
  monthly_income: 40000,
  monthly_spending: 23500,
  savings: 16500,
  savings_rate: 41,
  financial_health_score: 82
};

let mockHealthScore: HealthScoreBreakdown = {
  overall: 82,
  savings_rate: 85,
  spending_control: 78,
  emergency_fund: 72,
  goal_progress: 88,
  financial_consistency: 86
};

let mockGoals: Goal[] = [
  {
    id: "goal_001",
    name: "Travel Fund",
    category: "Travel",
    target_amount: 60000,
    current_savings: 35000,
    target_date: "2026-12-31",
    recommended_contribution: 5000
  },
  {
    id: "goal_002",
    name: "Emergency Fund",
    category: "Emergency Fund",
    target_amount: 100000,
    current_savings: 30000,
    target_date: "2027-06-30",
    recommended_contribution: 7000
  },
  {
    id: "goal_003",
    name: "New Laptop",
    category: "Laptop",
    target_amount: 70000,
    current_savings: 20000,
    target_date: "2026-11-30",
    recommended_contribution: 16500
  }
];

let mockTransactions: Transaction[] = [
  { id: "tx_001", description: "Salary Credit - SBI Corp", amount: 40000, type: "income", category: "Salary", date: "2026-08-01T10:00:00", merchant: "SBI Corporation" },
  { id: "tx_002", description: "Swiggy - Dinner Order", amount: 450, type: "expense", category: "Food", date: "2026-08-02T20:15:00", merchant: "Swiggy" },
  { id: "tx_003", description: "Amazon - Wireless Mouse", amount: 1299, type: "expense", category: "Shopping", date: "2026-08-03T14:30:00", merchant: "Amazon India" },
  { id: "tx_004", description: "Uber - Commute to Office", amount: 320, type: "expense", category: "Travel", date: "2026-08-04T09:00:00", merchant: "Uber" },
  { id: "tx_005", description: "BESCOM Electricity Bill", amount: 1450, type: "expense", category: "Bills", date: "2026-08-05T11:00:00", merchant: "BESCOM" },
  { id: "tx_006", description: "Netflix Subscription", amount: 649, type: "expense", category: "Entertainment", date: "2026-08-05T08:00:00", merchant: "Netflix India" },
  { id: "tx_007", description: "Reliance Smart - Groceries", amount: 2350, type: "expense", category: "Food", date: "2026-08-06T18:45:00", merchant: "Reliance Retail" },
  { id: "tx_008", description: "Zomato - Weekend Lunch", amount: 850, type: "expense", category: "Food", date: "2026-08-08T13:30:00", merchant: "Zomato" },
  { id: "tx_009", description: "H&M - Clothing Items", amount: 2499, type: "expense", category: "Shopping", date: "2026-08-09T16:00:00", merchant: "H&M Store" },
  { id: "tx_010", description: "Namma Metro Recharge", amount: 500, type: "expense", category: "Travel", date: "2026-08-10T08:30:00", merchant: "BMRCL" },
  { id: "tx_011", description: "Spotify Premium", amount: 119, type: "expense", category: "Entertainment", date: "2026-08-10T12:00:00", merchant: "Spotify" },
  { id: "tx_012", description: "Jio Fiber Internet Bill", amount: 825, type: "expense", category: "Bills", date: "2026-08-11T10:00:00", merchant: "Jio" },
  { id: "tx_013", description: "Starbucks - Coffee & Cake", amount: 520, type: "expense", category: "Food", date: "2026-08-11T16:15:00", merchant: "Starbucks" },
  { id: "tx_014", description: "Uber - Weekend Outing", amount: 280, type: "expense", category: "Travel", date: "2026-08-12T19:30:00", merchant: "Uber" },
  { id: "tx_015", description: "BookMyShow - Movie Tickets", amount: 750, type: "expense", category: "Entertainment", date: "2026-08-12T21:00:00", merchant: "BookMyShow" },
  { id: "tx_016", description: "Apollo Pharmacy - Medicines", amount: 620, type: "expense", category: "Bills", date: "2026-08-13T10:30:00", merchant: "Apollo Pharmacy" },
  { id: "tx_017", description: "Myntra - Shoes Purchase", amount: 3200, type: "expense", category: "Shopping", date: "2026-08-13T15:00:00", merchant: "Myntra" },
  { id: "tx_018", description: "Swiggy Instamart - Snacks", amount: 580, type: "expense", category: "Food", date: "2026-08-14T11:45:00", merchant: "Swiggy Instamart" },
  { id: "tx_019", description: "Ola Cabs - Commute", amount: 310, type: "expense", category: "Travel", date: "2026-08-14T17:30:00", merchant: "Ola" },
  { id: "tx_020", description: "Interest Credit - SBI Savings Account", amount: 850, type: "income", category: "Other", date: "2026-08-14T23:59:00", merchant: "State Bank of India" }
];

let mockNotifications: Notification[] = [
  { id: "notif_001", type: "alert", title: "Spending Alert", message: "Dining expenses are 18% higher than your monthly average.", timestamp: "2026-08-14T10:00:00", read: false },
  { id: "notif_002", type: "reminder", title: "Goal Reminder", message: "You're ₹25,000 away from your travel goal.", timestamp: "2026-08-13T12:00:00", read: false },
  { id: "notif_003", type: "savings", title: "Savings Opportunity", message: "You could save approximately ₹1,800 this month by reducing discretionary spending on dining.", timestamp: "2026-08-12T09:30:00", read: false },
  { id: "notif_004", type: "positive", title: "Great Progress!", message: "You saved ₹3,200 more than last month. Keep going!", timestamp: "2026-08-10T15:00:00", read: true }
];

let isMockMode = false;

// Helper to check if API is reachable
const checkAPIReachable = async (): Promise<boolean> => {
  try {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 1500); // 1.5s timeout
    const res = await fetch(`${API_BASE.replace('/api', '')}`, { 
      method: 'GET',
      signal: controller.signal
    });
    clearTimeout(id);
    isMockMode = !res.ok;
    return res.ok;
  } catch (e) {
    isMockMode = true;
    return false;
  }
};

export const apiService = {
  getIsMockMode: () => isMockMode,
  setMockMode: (val: boolean) => { isMockMode = val; },

  getUser: async (): Promise<User> => {
    const isOnline = await checkAPIReachable();
    if (!isOnline) return mockUser;
    
    try {
      const res = await fetch(`${API_BASE}/user`);
      if (!res.ok) throw new Error();
      return await res.json();
    } catch (e) {
      return mockUser;
    }
  },

  getTransactions: async (filters?: { category?: string; type?: string; query?: string }): Promise<Transaction[]> => {
    const isOnline = await checkAPIReachable();
    if (!isOnline) {
      let results = [...mockTransactions];
      if (filters?.category) {
        results = results.filter(t => t.category.toLowerCase() === filters.category!.toLowerCase());
      }
      if (filters?.type) {
        results = results.filter(t => t.type.toLowerCase() === filters.type!.toLowerCase());
      }
      if (filters?.query) {
        const q = filters.query.toLowerCase();
        results = results.filter(t => t.description.toLowerCase().includes(q) || t.merchant.toLowerCase().includes(q));
      }
      return results;
    }

    try {
      const url = new URL(`${API_BASE}/transactions`);
      if (filters?.category) url.searchParams.append('category', filters.category);
      if (filters?.type) url.searchParams.append('type', filters.type);
      if (filters?.query) url.searchParams.append('query', filters.query);
      
      const res = await fetch(url.toString());
      if (!res.ok) throw new Error();
      return await res.json();
    } catch (e) {
      return mockTransactions; // Fallback
    }
  },

  getGoals: async (): Promise<Goal[]> => {
    const isOnline = await checkAPIReachable();
    if (!isOnline) return mockGoals;
    
    try {
      const res = await fetch(`${API_BASE}/goals`);
      if (!res.ok) throw new Error();
      return await res.json();
    } catch (e) {
      return mockGoals;
    }
  },

  createGoal: async (goal: Omit<Goal, 'id' | 'recommended_contribution'>): Promise<Goal> => {
    const isOnline = await checkAPIReachable();
    if (!isOnline) {
      // Calculate recommended contribution locally
      const targetDt = new Date(goal.target_date);
      const nowDt = new Date();
      let monthsRemaining = (targetDt.getFullYear() - nowDt.getFullYear()) * 12 + (targetDt.getMonth() - nowDt.getMonth());
      if (monthsRemaining <= 0) monthsRemaining = 1;
      const rem = goal.target_amount - goal.current_savings;
      const recommended = Math.max(100.0, Math.round(rem / monthsRemaining));

      const newGoal: Goal = {
        id: "goal_" + String(mockGoals.length + 1).padStart(3, '0'),
        ...goal,
        recommended_contribution: recommended
      };
      mockGoals.push(newGoal);

      // Add a notification locally
      mockNotifications.unshift({
        id: "notif_" + String(mockNotifications.length + 1).padStart(3, '0'),
        type: "reminder",
        title: "Goal Created Successfully",
        message: `You started your target '${goal.name}'. SmartLife recommends saving ₹${recommended.toLocaleString('en-IN')}/month.`,
        timestamp: new Date().toISOString(),
        read: false
      });

      return newGoal;
    }

    try {
      const res = await fetch(`${API_BASE}/goals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(goal)
      });
      if (!res.ok) throw new Error();
      return await res.json();
    } catch (e) {
      // Return mocked new goal as fail-safe
      return mockGoals[mockGoals.length - 1];
    }
  },

  getHealthScore: async (): Promise<HealthScoreBreakdown> => {
    const isOnline = await checkAPIReachable();
    if (!isOnline) {
      const totalSaved = mockGoals.reduce((acc, g) => acc + g.current_savings, 0);
      const totalTarget = mockGoals.reduce((acc, g) => acc + g.target_amount, 0);
      const goalProgScore = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 88;
      
      const newScoreObj = { ...mockHealthScore, goal_progress: goalProgScore };
      newScoreObj.overall = Math.round(
        newScoreObj.savings_rate * 0.25 +
        newScoreObj.spending_control * 0.20 +
        newScoreObj.emergency_fund * 0.20 +
        newScoreObj.goal_progress * 0.20 +
        newScoreObj.financial_consistency * 0.15
      );
      mockHealthScore = newScoreObj;
      return mockHealthScore;
    }
    
    try {
      const res = await fetch(`${API_BASE}/health-score`);
      if (!res.ok) throw new Error();
      return await res.json();
    } catch (e) {
      return mockHealthScore;
    }
  },

  postChat: async (message: string, history?: any[]): Promise<ChatResponse> => {
    const isOnline = await checkAPIReachable();
    if (!isOnline) {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const q = message.toLowerCase();

      // Check conversation memory in mock mode
      let isSalaryFollowup = false;
      let salaryAmt = 8000;
      if (history) {
        const aiMsgs = history.filter(h => h.sender === 'ai');
        if (aiMsgs.length > 0) {
          const lastAiText = aiMsgs[aiMsgs.length - 1].text.toLowerCase();
          if (lastAiText.includes('salary') && lastAiText.includes('how much')) {
            const cleanQ = message.replace(/[₹,]/g, '').trim();
            if (!isNaN(Number(cleanQ)) && cleanQ !== '') {
              isSalaryFollowup = true;
              salaryAmt = Number(cleanQ);
            }
          }
        }
      }

      // Dynamically calculate from mock data
      const diningAmt = mockTransactions
        .filter(t => t.type === 'expense' && (t.category.toLowerCase() === 'food' || t.description.toLowerCase().includes('swiggy') || t.description.toLowerCase().includes('zomato') || t.description.toLowerCase().includes('starbucks')))
        .reduce((sum, t) => sum + t.amount, 0);

      const shoppingAmt = mockTransactions
        .filter(t => t.type === 'expense' && (t.category.toLowerCase() === 'shopping' || t.description.toLowerCase().includes('amazon') || t.description.toLowerCase().includes('myntra') || t.description.toLowerCase().includes('h&m')))
        .reduce((sum, t) => sum + t.amount, 0);

      const travelGoal = mockGoals.find(g => g.name.toLowerCase().includes('travel'));
      const travelTarget = travelGoal ? travelGoal.target_amount : 60000;
      const travelSaved = travelGoal ? travelGoal.current_savings : 35000;
      const travelRemaining = Math.max(0, travelTarget - travelSaved);
      const travelRecContrib = travelGoal ? travelGoal.recommended_contribution : 5000;

      const emergGoal = mockGoals.find(g => g.name.toLowerCase().includes('emergency'));
      const emergTarget = emergGoal ? emergGoal.target_amount : 100000;
      const emergSaved = emergGoal ? emergGoal.current_savings : 30000;
      
      if (isSalaryFollowup) {
        const newInc = mockUser.monthly_income + salaryAmt;
        const emAllocation = Math.round(salaryAmt * 0.50);
        const trAllocation = Math.round(salaryAmt * 0.25);
        const buffer = Math.round(salaryAmt * 0.25);
        return {
          response: `Congratulations! 🎉 Your monthly income has increased from ₹${mockUser.monthly_income.toLocaleString('en-IN')} to ₹${newInc.toLocaleString('en-IN')}.\n\nBased on your current spending and goals, here's one way to use the additional ₹${salaryAmt.toLocaleString('en-IN')}:\n💰 ₹${emAllocation.toLocaleString('en-IN')} → Emergency Fund\n✈️ ₹${trAllocation.toLocaleString('en-IN')} → Travel Fund\n🛍️ ₹${buffer.toLocaleString('en-IN')} → Flexible spending\n\nThis could help you accelerate your Travel Fund while maintaining your savings habit.`,
          workflow: [
            { agent: "Agent Orchestrator", status: "Completed", task: `Process salary input: ${message}`, result: "Understanding your request..." },
            { agent: "Life Event Agent", status: "Completed", task: "Analyze income expansion and generate allocation blueprint", result: "Reviewing your financial profile..." },
            { agent: "Goal Planning Agent", status: "Completed", task: "Project travel goal speed with additional savings", result: "Checking your goals..." },
            { agent: "Agent Orchestrator", status: "Completed", task: "Compile recommendation response", result: "Personalized recommendation ready ✓" }
          ],
          agents: ["Life Event Agent", "Goal Planning Agent", "Financial Coach Agent"]
        };
      }

      if (q === "hi" || q === "hello" || q === "hey") {
        return {
          response: `Hi Likitha! 👋 I'm SmartLife, your AI financial companion.\n\nI can help you understand your spending, improve your savings, plan your goals, and make sense of your financial health.\n\nWhat would you like to explore?`,
          workflow: [
            { agent: "Agent Orchestrator", status: "Completed", task: "Greet customer", result: "Understanding your request..." },
            { agent: "Agent Orchestrator", status: "Completed", task: "Suggest quick options", result: "Personalized recommendation ready ✓" }
          ],
          agents: []
        };
      }

      if (q.includes("salary") && q.includes("increase")) {
        return {
          response: `That's great news! 🎉\n\nHow much has your monthly salary increased by?\nYou can tell me the amount or your new monthly salary.`,
          workflow: [
            { agent: "Agent Orchestrator", status: "Completed", task: "Parsed user salary notification", result: "Understanding your request..." },
            { agent: "Life Event Agent", status: "Completed", task: "Checking database current income", result: "Reviewing your financial profile..." },
            { agent: "Agent Orchestrator", status: "Completed", task: "Request details from customer", result: "Personalized recommendation ready ✓" }
          ],
          agents: ["Life Event Agent"]
        };
      }

      if (q.includes("save") && (q.includes("5000") || q.includes("5,000") || q.includes("extra") || q.includes("more"))) {
        return {
          response: `To save more money this month, the Spending Intelligence Agent analyzed your transactions. We found that your dining outlays (₹${diningAmt.toLocaleString('en-IN')}) and shopping (₹${shoppingAmt.toLocaleString('en-IN')}) are the largest discretionary expenditures. By trimming food delivery by ₹1,500 and delaying online shopping retail purchases, you can achieve this target. The Financial Coach Agent recommends sweeping this surplus to your Travel Fund (currently at ₹${travelSaved.toLocaleString('en-IN')}) today.`,
          workflow: [
            { agent: "Agent Orchestrator", status: "Completed", task: "Parsed user request to improve savings", result: "Identified savings targets" },
            { agent: "Spending Intelligence Agent", status: "Completed", task: `Audited Food (₹${diningAmt.toLocaleString('en-IN')}) & Shopping (₹${shoppingAmt.toLocaleString('en-IN')})`, result: "Found discretionary surplus" },
            { agent: "Financial Coach Agent", status: "Completed", task: "Formulated savings pocket allocation plan", result: "Recommended auto-savings sweep" }
          ],
          agents: ["Spending Intelligence Agent", "Financial Coach Agent"]
        };
      }
      
      if (q.includes("spending") || q.includes("spend") || q.includes("cost") || q.includes("why")) {
        return {
          response: `Your monthly spending stands at ₹${mockUser.monthly_spending.toLocaleString('en-IN')}. Primary components are:\n1. Shopping (Amazon, Myntra, H&M) totaling ₹${shoppingAmt.toLocaleString('en-IN')}.\n2. Food delivery (Swiggy, Zomato, Starbucks) totaling ₹${diningAmt.toLocaleString('en-IN')}.\n\nYour dining expenses are higher than your usual pattern. You could potentially free up around ₹1,500–₹2,000 per month by reducing these two categories.`,
          workflow: [
            { agent: "Agent Orchestrator", status: "Completed", task: "Parsed query on spending changes", result: "Identified spending inquiry" },
            { agent: "Spending Intelligence Agent", status: "Completed", task: `Calculated monthly categories: Food (₹${diningAmt.toLocaleString('en-IN')}) & Shopping (₹${shoppingAmt.toLocaleString('en-IN')})`, result: "Flagged food and retail as primary drivers" },
            { agent: "Customer Engagement Agent", status: "Completed", task: "Prepared context-specific spending alert notifications", result: "Alert created for dashboard" }
          ],
          agents: ["Spending Intelligence Agent", "Customer Engagement Agent"]
        };
      }

      if (q.includes("travel") || q.includes("trip") || q.includes("goal")) {
        return {
          response: `Based on your profile, you have saved ₹${travelSaved.toLocaleString('en-IN')} out of your ₹${travelTarget.toLocaleString('en-IN')} Travel Fund goal. At your current settings, you save ₹${travelRecContrib.toLocaleString('en-IN')}/month and are on track for December 2026.\n\nTo accelerate this and hit your target 2 months earlier, a ₹5,000 monthly contribution could help you reach the goal in approximately 5 months. We suggest saving this by capping discretionary coffee and Swiggy runs.`,
          workflow: [
            { agent: "Agent Orchestrator", status: "Completed", task: "Parsed search intent for Goal: Travel Fund", result: "Targeting travel goal acceleration" },
            { agent: "Spending Intelligence Agent", status: "Completed", task: "Identified monthly budget trim capacity from discretionary outlays", result: "Suggested trimming Swiggy & Starbucks" },
            { agent: "Goal Planning Agent", status: "Completed", task: `Recalculated speed: remaining ₹${travelRemaining.toLocaleString('en-IN')} with increased monthly RD`, result: `Recommended contribution: ₹${travelRecContrib.toLocaleString('en-IN')}/mo` },
            { agent: "Financial Coach Agent", status: "Completed", task: "Proposed a locked SIP sweep transfer rule", result: "Auto-sweep rule prepared" }
          ],
          agents: ["Spending Intelligence Agent", "Goal Planning Agent", "Financial Coach Agent"]
        };
      }

      if (q.includes("healthy") || q.includes("health")) {
        return {
          response: `Your current Financial Health Score is ${mockUser.financial_health_score}/100, which is classified as 'Healthy'.\n\nHere is the breakdown from our agents:\n- Savings Consistency: Strong (Rate: ${mockUser.savings_rate}%)\n- Spending Discipline: Moderate (Food: ₹${diningAmt.toLocaleString('en-IN')}, Shopping: ₹${shoppingAmt.toLocaleString('en-IN')})\n- Emergency Fund: Needs increase (Target: ₹${emergTarget.toLocaleString('en-IN')}, Saved: ₹${emergSaved.toLocaleString('en-IN')})\n\nYour biggest opportunity is to reduce discretionary spending and increase your emergency fund contribution.`,
          workflow: [
            { agent: "Agent Orchestrator", status: "Completed", task: "Parsed request for general financial health evaluation", result: "Assessing health breakdown" },
            { agent: "Financial Coach Agent", status: "Completed", task: "Retrieved health subscores and formulated improvement rules", result: `Overall score: ${mockUser.financial_health_score}/100` },
            { agent: "Spending Intelligence Agent", status: "Completed", task: `Pinpointed Food (₹${diningAmt.toLocaleString('en-IN')}) as the key score drag item`, result: "Dining out is higher than average" }
          ],
          agents: ["Financial Coach Agent", "Spending Intelligence Agent"]
        };
      }

      if (q.includes("budget")) {
        const needs = Math.round(mockUser.monthly_income * 0.45);
        const wants = Math.round(mockUser.monthly_income * 0.25);
        const savings = Math.round(mockUser.monthly_income * 0.30);
        return {
          response: `Here is a recommended monthly budget based on your ₹${mockUser.monthly_income.toLocaleString('en-IN')} monthly income:\n\n1. Needs (45%): ₹${needs.toLocaleString('en-IN')} (Electricity, transit, groceries, medicines)\n2. Wants (25%): ₹${wants.toLocaleString('en-IN')} (Shopping, dining, Netflix, Spotify)\n3. Savings (30%): ₹${savings.toLocaleString('en-IN')} (Auto-save RD locked target)\n\nThis is an educational prototype recommendation based on simulated parameters, not guaranteed financial advice.`,
          workflow: [
            { agent: "Agent Orchestrator", status: "Completed", task: "Parsed intent to generate monthly budget", result: "Calculated budget proportions" },
            { agent: "Financial Coach Agent", status: "Completed", task: `Calculated allocation rules for ₹${mockUser.monthly_income.toLocaleString('en-IN')} income`, result: `Needs: ₹${needs.toLocaleString('en-IN')}, Wants: ₹${wants.toLocaleString('en-IN')}, Savings: ₹${savings.toLocaleString('en-IN')}` },
            { agent: "Goal Planning Agent", status: "Completed", task: "Mapped savings surplus to active goals list", result: "Proposed allocation across goals" }
          ],
          agents: ["Financial Coach Agent", "Goal Planning Agent"]
        };
      }

      // Default response
      return {
        response: `Hello Likitha! I am your SmartLife Financial Companion. I can help you analyze Swiggy/Starbucks spending (currently ₹${diningAmt.toLocaleString('en-IN')}), plan your active goals, or restructure your ₹${mockUser.monthly_income.toLocaleString('en-IN')} monthly budget. What details would you like to explore?`,
        workflow: [
          { agent: "Agent Orchestrator", status: "Completed", task: "Parsed user request", result: "Routing complete" },
          { agent: "Financial Coach Agent", status: "Completed", task: "Analyzed account cash flows and budget status", result: `Income: ₹${mockUser.monthly_income.toLocaleString('en-IN')}, Spending: ₹${mockUser.monthly_spending.toLocaleString('en-IN')}` }
        ],
        agents: ["Financial Coach Agent"]
      };
    }

    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history })
      });
      if (!res.ok) throw new Error();
      return await res.json();
    } catch (e) {
      isMockMode = true;
      return apiService.postChat(message, history);
    }
  },

  postLifeEvent: async (eventType: string, amount: number = 8000): Promise<LifeEventResult> => {
    const isOnline = await checkAPIReachable();
    if (!isOnline) {
      // Simulate local changes
      if (eventType === "salary_increase") {
        mockUser.monthly_income = 40000 + amount;
        mockUser.savings = mockUser.monthly_income - mockUser.monthly_spending;
        mockUser.savings_rate = Math.round((mockUser.savings / mockUser.monthly_income) * 100);
        
        mockNotifications.unshift({
          id: "notif_" + String(mockNotifications.length + 1).padStart(3, '0'),
          type: "life_event",
          title: "Income Updated",
          message: `Your simulated salary has increased to ₹${mockUser.monthly_income.toLocaleString('en-IN')}. Let's optimize savings!`,
          timestamp: new Date().toISOString(),
          read: false
        });

        return {
          recommendation: `Congratulations on your salary increase of ₹${amount.toLocaleString('en-IN')}! Based on your profile, the Life Event Agent recommends allocating ₹${(amount*0.5).toLocaleString('en-IN')} (50%) to your Emergency Fund, ₹${(amount*0.25).toLocaleString('en-IN')} (25%) towards your Travel Fund to reach it 2 months earlier, and keeping ₹${(amount*0.25).toLocaleString('en-IN')} (25%) as additional discretionary buffer.`,
          workflow: [
            { agent: "Agent Orchestrator", task: `Receive life event: Salary Increase (+₹${amount})` },
            { agent: "Life Event Agent", task: "Analyze income expansion and generate allocation blueprint" },
            { agent: "Goal Planning Agent", task: "Project travel goal speed with additional savings" },
            { agent: "Financial Coach Agent", task: "Formulate new recommended monthly savings rate (now 49%)" }
          ],
          agents: ["Life Event Agent", "Goal Planning Agent", "Financial Coach Agent"]
        };
      }
      
      if (eventType === "new_job") {
        return {
          recommendation: "Exciting news on starting a new job! SmartLife recommends: 1. Retain your current spending thresholds for 3 months to prevent lifestyle creep. 2. Keep ₹15,000 as a transitional liquid buffer in your savings pocket. 3. Update your employer tax registration parameters in SBI NetBanking.",
          workflow: [
            { agent: "Agent Orchestrator", task: "Parse life event: New Job" },
            { agent: "Life Event Agent", task: "Identify tax and lifestyle change risks" },
            { agent: "Financial Coach Agent", task: "Create transitional budget strategy" }
          ],
          agents: ["Life Event Agent", "Financial Coach Agent"]
        };
      }

      if (eventType === "marriage_planning") {
        return {
          recommendation: "Planning your marriage is a major milestone. SmartLife recommends: 1. Establish a joint goal with a target of ₹5,00,000. 2. Start a recurring deposit of ₹15,000/month. 3. Review SBI personal loan interest rates or fixed-deposit options for wedding expenses.",
          workflow: [
            { agent: "Agent Orchestrator", task: "Parse life event: Marriage Planning" },
            { agent: "Life Event Agent", task: "Model joint savings targets and timeline forecasts" },
            { agent: "Goal Planning Agent", task: "Establish new high-yield joint Goal Pocket" }
          ],
          agents: ["Life Event Agent", "Goal Planning Agent"]
        };
      }

      if (eventType === "higher_education") {
        return {
          recommendation: "Investing in higher education has high long-term yields. SmartLife suggests: 1. Check eligibility for SBI Education Loans (low-interest rates starting at 8.5%). 2. Allocate ₹8,000/month towards fees. 3. Maintain 3 months of basic expenses in emergency savings.",
          workflow: [
            { agent: "Agent Orchestrator", task: "Parse event: Higher Education" },
            { agent: "Life Event Agent", task: "Analyze education loan parameters & tax savings (Sec 80E)" },
            { agent: "Financial Coach Agent", task: "Restructure liquidity requirements" }
          ],
          agents: ["Life Event Agent", "Financial Coach Agent"]
        };
      }

      if (eventType === "buying_vehicle") {
        return {
          recommendation: "Planning to buy a vehicle? SmartLife recommends: 1. Aim for a 20% downpayment (₹40,000 on a ₹2,00,000 vehicle). 2. Compare SBI Auto Loan interest rates. 3. Keep monthly EMI payments below 15% of your net salary (limit: ₹6,000/month).",
          workflow: [
            { agent: "Agent Orchestrator", task: "Parse event: Vehicle Purchase" },
            { agent: "Life Event Agent", task: "Evaluate EMI capacity and loan downpayment scenarios" },
            { agent: "Goal Planning Agent", task: "Calculate impact of the vehicle downpayment goal" }
          ],
          agents: ["Life Event Agent", "Goal Planning Agent"]
        };
      }

      if (eventType === "buying_home") {
        return {
          recommendation: "Buying a home is a lifetime investment. SmartLife advises: 1. Save at least 20% downpayment to avoid high loan margins. 2. Leverage SBI Home Loan pre-approvals for early bargaining. 3. Your current monthly savings (₹16,500) can support an EMI up to ₹12,000/month once you accumulate downpayment.",
          workflow: [
            { agent: "Agent Orchestrator", task: "Parse event: Home Purchase" },
            { agent: "Life Event Agent", task: "Assess home equity pathways & SBI home loan eligibility" },
            { agent: "Goal Planning Agent", task: "Determine timelines for downpayment targets" }
          ],
          agents: ["Life Event Agent", "Goal Planning Agent"]
        };
      }

      return {
        recommendation: "SmartLife is ready to analyze this event. What are the specific costs and timelines you are aiming for?",
        workflow: [
          { agent: "Agent Orchestrator", task: "Parse unknown life event" },
          { agent: "Life Event Agent", task: "Analyze standard contingency guidelines" }
        ],
        agents: ["Life Event Agent"]
      };
    }

    try {
      const res = await fetch(`${API_BASE}/life-event`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event_type: eventType, amount })
      });
      if (!res.ok) throw new Error();
      return await res.json();
    } catch (e) {
      isMockMode = true;
      return apiService.postLifeEvent(eventType, amount);
    }
  },

  getNotifications: async (): Promise<Notification[]> => {
    const isOnline = await checkAPIReachable();
    if (!isOnline) return mockNotifications;

    try {
      const res = await fetch(`${API_BASE}/notifications`);
      if (!res.ok) throw new Error();
      return await res.json();
    } catch (e) {
      return mockNotifications;
    }
  },

  readNotification: async (notifId: string): Promise<boolean> => {
    const isOnline = await checkAPIReachable();
    if (!isOnline) {
      mockNotifications = mockNotifications.map(n => n.id === notifId ? { ...n, read: true } : n);
      return true;
    }

    try {
      const res = await fetch(`${API_BASE}/notifications/read/${notifId}`, {
        method: 'POST'
      });
      return res.ok;
    } catch (e) {
      mockNotifications = mockNotifications.map(n => n.id === notifId ? { ...n, read: true } : n);
      return true;
    }
  },

  getAgentsStatus: async (): Promise<AgentStatus[]> => {
    const isOnline = await checkAPIReachable();
    if (!isOnline) {
      return [
        { name: "Financial Coach Agent", status: "Active", last_activity: "Just now", task: "Evaluating client savings-to-income ratios and general financial health score.", result: "Identified high potential in increasing monthly recurring deposit to ₹5,000." },
        { name: "Spending Intelligence Agent", status: "Active", last_activity: "2 mins ago", task: "Reviewing transaction categories and flagging deviations from historical averages.", result: "Flagged Swiggy and Starbucks spending (Food category) rising by 18%." },
        { name: "Goal Planning Agent", status: "Active", last_activity: "5 mins ago", task: "Re-calculating estimated completion dates for active goals based on savings speed.", result: "Calculated that Travel Fund goal is 58% complete, on-track for Dec 2026." },
        { name: "Customer Engagement Agent", status: "Active", last_activity: "Just now", task: "Formulating push notification triggers and contextual home-screen insights.", result: "Generated a micro-budget alert for high food delivery frequency." },
        { name: "Life Event Agent", status: "Active", last_activity: "10 mins ago", task: "Simulating asset acquisition impacts and salary increment distribution rules.", result: "Constructed optimal budget restructuring plan for salary increases." }
      ];
    }

    try {
      const res = await fetch(`${API_BASE}/agents/status`);
      if (!res.ok) throw new Error();
      return await res.json();
    } catch (e) {
      isMockMode = true;
      return apiService.getAgentsStatus();
    }
  },

  getReport: async (): Promise<ReportData> => {
    const isOnline = await checkAPIReachable();
    if (!isOnline) {
      const hs = await apiService.getHealthScore();
      return {
        user: mockUser,
        health: hs,
        goals: mockGoals,
        monthly_summary: {
          income: mockUser.monthly_income,
          spending: mockUser.monthly_spending,
          savings: mockUser.savings,
          savings_rate: mockUser.savings_rate
        },
        top_categories: [
          { category: "Shopping", amount: 6998, percentage: 30 },
          { category: "Food", amount: 5620, percentage: 24 },
          { category: "Bills", amount: 3145, percentage: 13 },
          { category: "Travel", amount: 1720, percentage: 7 },
          { category: "Entertainment", amount: 1518, percentage: 6 },
          { category: "Other", amount: 4500, percentage: 20 }
        ],
        ai_insight: "Your dining expenses increased by 18% this month. Reducing dining expenses by approximately ₹1,500 could help you reach your travel goal earlier.",
        recommendations: [
          "Reduce Swiggy and Starbucks transactions by setting a weekly food budget of ₹1,000.",
          "Transfer an additional ₹2,000 monthly to your Travel Fund goal to complete it by October 2026.",
          "Review your auto-renewals for streaming subscriptions (Netflix, Spotify).",
          "Allocate 50% of any upcoming income increase directly to your Emergency Fund."
        ]
      };
    }

    try {
      const res = await fetch(`${API_BASE}/report`);
      if (!res.ok) throw new Error();
      return await res.json();
    } catch (e) {
      isMockMode = true;
      return apiService.getReport();
    }
  },

  login: async (email: string, password: string): Promise<any> => {
    const isOnline = await checkAPIReachable();
    if (!isOnline) {
      if (email === "demo@ai" && password === "demo@ai") {
        return { status: "success", token: "sbi_token_mvp_2026", user: { email: "demo@ai", name: "Likitha C." } };
      }
      throw new Error("Invalid credentials. Try demo@ai / demo@ai");
    }

    const res = await fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || "Authentication failed");
    }
    return await res.json();
  },

  createTransaction: async (tx: Omit<Transaction, 'id' | 'date'>): Promise<Transaction> => {
    const isOnline = await checkAPIReachable();
    const txId = "tx_" + Math.random().toString(36).substring(2, 8);
    const newTx: Transaction = {
      id: txId,
      date: new Date().toISOString(),
      ...tx
    };
    
    if (!isOnline) {
      mockTransactions.unshift(newTx);
      if (tx.type === 'expense') {
        mockUser.monthly_spending += tx.amount;
      } else {
        mockUser.monthly_income += tx.amount;
      }
      mockUser.savings = mockUser.monthly_income - mockUser.monthly_spending;
      mockUser.savings_rate = Math.round((mockUser.savings / mockUser.monthly_income) * 100);
      return newTx;
    }

    const res = await fetch(`${API_BASE}/transactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tx)
    });
    if (!res.ok) throw new Error();
    return newTx;
  },

  deleteTransaction: async (id: string): Promise<boolean> => {
    const isOnline = await checkAPIReachable();
    if (!isOnline) {
      const idx = mockTransactions.findIndex(t => t.id === id);
      if (idx !== -1) {
        const tx = mockTransactions[idx];
        if (tx.type === 'expense') {
          mockUser.monthly_spending -= tx.amount;
        } else {
          mockUser.monthly_income -= tx.amount;
        }
        mockUser.savings = mockUser.monthly_income - mockUser.monthly_spending;
        mockUser.savings_rate = Math.round((mockUser.savings / mockUser.monthly_income) * 100);
        mockTransactions.splice(idx, 1);
        return true;
      }
      return false;
    }

    const res = await fetch(`${API_BASE}/transactions/${id}`, {
      method: 'DELETE'
    });
    return res.ok;
  },

  contributeToGoal: async (id: string, amount: number): Promise<boolean> => {
    const isOnline = await checkAPIReachable();
    if (!isOnline) {
      const goal = mockGoals.find(g => g.id === id);
      if (goal) {
        goal.current_savings += amount;
        mockTransactions.unshift({
          id: "tx_" + Math.random().toString(36).substring(2, 8),
          description: `Save Sweep to ${goal.name}`,
          amount: amount,
          type: 'expense',
          category: 'Other',
          date: new Date().toISOString(),
          merchant: 'SBI Goal Savings'
        });
        mockUser.monthly_spending += amount;
        mockUser.savings = mockUser.monthly_income - mockUser.monthly_spending;
        mockUser.savings_rate = Math.round((mockUser.savings / mockUser.monthly_income) * 100);
        return true;
      }
      return false;
    }

    const res = await fetch(`${API_BASE}/goals/${id}/contribute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount })
    });
    return res.ok;
  },

  deleteGoal: async (id: string): Promise<boolean> => {
    const isOnline = await checkAPIReachable();
    if (!isOnline) {
      const idx = mockGoals.findIndex(g => g.id === id);
      if (idx !== -1) {
        mockGoals.splice(idx, 1);
        return true;
      }
      return false;
    }

    const res = await fetch(`${API_BASE}/goals/${id}`, {
      method: 'DELETE'
    });
    return res.ok;
  },

  updateProfile: async (profile: { name: string; age: number; occupation: string; monthly_income: number }): Promise<boolean> => {
    const isOnline = await checkAPIReachable();
    if (!isOnline) {
      mockUser.name = profile.name;
      mockUser.age = profile.age;
      mockUser.occupation = profile.occupation;
      mockUser.monthly_income = profile.monthly_income;
      mockUser.savings = mockUser.monthly_income - mockUser.monthly_spending;
      mockUser.savings_rate = Math.round((mockUser.savings / mockUser.monthly_income) * 100);
      return true;
    }

    const res = await fetch(`${API_BASE}/user/update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile)
    });
    return res.ok;
  }
};
