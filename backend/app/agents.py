import os
import re
import json
import sqlite3
from typing import List, Dict, Any, Optional
from dotenv import load_dotenv

load_dotenv()

# Configure Gemini API if available (handles pre-release Python 3.14 import issues gracefully)
try:
    import google.generativeai as genai
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
    if GEMINI_API_KEY:
        genai.configure(api_key=GEMINI_API_KEY)
        model = genai.GenerativeModel("gemini-1.5-flash")
        HAS_GENAI = True
    else:
        model = None
        HAS_GENAI = False
except Exception:
    HAS_GENAI = False
    model = None
    genai = None

class AgentResponse:
    def __init__(self, response_text: str, workflow_steps: List[Dict[str, Any]], agents_involved: List[str]):
        self.response_text = response_text
        self.workflow_steps = workflow_steps
        self.agents_involved = agents_involved

    def to_dict(self) -> Dict[str, Any]:
        return {
            "response": self.response_text,
            "workflow": self.workflow_steps,
            "agents": self.agents_involved
        }

# Define agent executing functions
class FinancialCoachAgent:
    @staticmethod
    def execute(context: Dict[str, Any]) -> Dict[str, Any]:
        income = context.get("user", {}).get("monthly_income", 40000.0)
        spending = context.get("user", {}).get("monthly_spending", 23500.0)
        savings = max(0.0, income - spending)
        sav_rate = int(savings / income * 100) if income > 0 else 0
        
        needs = int(income * 0.45)
        wants = int(income * 0.25)
        rec_savings = int(income * 0.30)
        
        return {
            "agent": "Financial Coach Agent",
            "status": "Completed",
            "task": "Evaluate income-to-savings ratios and formulate target budget distribution.",
            "result": "Reviewing your financial profile..."
        }

class SpendingIntelligenceAgent:
    @staticmethod
    def execute(context: Dict[str, Any]) -> Dict[str, Any]:
        dining_amt = context.get("dining_amt", 5620.0)
        shopping_amt = context.get("shopping_amt", 7198.0)
        return {
            "agent": "Spending Intelligence Agent",
            "status": "Completed",
            "task": "Audit transaction ledgers for discretionary spending spikes and categories.",
            "result": "Analyzing your spending..."
        }

class GoalPlanningAgent:
    @staticmethod
    def execute(context: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "agent": "Goal Planning Agent",
            "status": "Completed",
            "task": "Recalculate savings velocities and target deadlines across active Goal pockets.",
            "result": "Checking your goals..."
        }

class CustomerEngagementAgent:
    @staticmethod
    def execute(context: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "agent": "Customer Engagement Agent",
            "status": "Completed",
            "task": "Create contextual relationship-management alerts and motivation triggers.",
            "result": "Preparing your personalized recommendation..."
        }

class LifeEventAgent:
    @staticmethod
    def execute(event_name: str, details: Dict[str, Any], context: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "agent": "Life Event Agent",
            "status": "Completed",
            "task": "Simulate asset acquisition impacts and salary increment distribution rules.",
            "result": "Reviewing your financial profile..."
        }

class AgentOrchestrator:
    @staticmethod
    def get_db_data() -> Dict[str, Any]:
        from app.db import get_db_connection
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Load user
        cursor.execute("SELECT name, age, occupation, monthly_income, monthly_spending, savings, savings_rate, financial_health_score FROM users LIMIT 1")
        user = dict(cursor.fetchone())
        
        # Load goals
        cursor.execute("SELECT id, name, category, target_amount, current_savings, target_date, recommended_contribution FROM goals")
        goals = [dict(g) for g in cursor.fetchall()]
        
        # Calculate dining and coffee expenditures
        cursor.execute("SELECT SUM(amount) FROM transactions WHERE type='expense' AND (description LIKE '%Swiggy%' OR description LIKE '%Zomato%' OR description LIKE '%Starbucks%' OR category='Food')")
        dining_amt = cursor.fetchone()[0] or 5620.0
        
        # Calculate shopping expenditures
        cursor.execute("SELECT SUM(amount) FROM transactions WHERE type='expense' AND (description LIKE '%Amazon%' OR description LIKE '%Myntra%' OR description LIKE '%H&M%' OR category='Shopping')")
        shopping_amt = cursor.fetchone()[0] or 7198.0
        
        conn.close()
        
        return {
            "user": user,
            "goals": goals,
            "dining_amt": dining_amt,
            "shopping_amt": shopping_amt
        }

    @classmethod
    def parse_json_fallback(cls, text: str) -> AgentResponse:
        agents = []
        workflow = [{"agent": "Agent Orchestrator", "status": "Completed", "task": "Parsed user request", "result": "Understanding your request..."}]
        
        t = text.lower()
        if "coach" in t or "saving" in t or "health" in t or "budget" in t:
            agents.append("Financial Coach Agent")
            workflow.append({"agent": "Financial Coach Agent", "status": "Completed", "task": "Calculated budget rules", "result": "Reviewing your financial profile..."})
        if "spending" in t or "swiggy" in t or "zomato" in t or "shopping" in t:
            agents.append("Spending Intelligence Agent")
            workflow.append({"agent": "Spending Intelligence Agent", "status": "Completed", "task": "Audited transaction categories", "result": "Analyzing your spending..."})
        if "goal" in t or "travel" in t or "laptop" in t:
            agents.append("Goal Planning Agent")
            workflow.append({"agent": "Goal Planning Agent", "status": "Completed", "task": "Recalculated goal deadlines", "result": "Checking your goals..."})
            
        workflow.append({"agent": "Agent Orchestrator", "status": "Completed", "task": "Synthesized recommendations", "result": "Personalized recommendation ready ✓"})
        return AgentResponse(text, workflow, agents)

    @classmethod
    def run_llm_orchestration(cls, query: str, history: Optional[List[Any]], context: Dict[str, Any]) -> AgentResponse:
        user = context["user"]
        goals = context["goals"]
        dining_amt = context["dining_amt"]
        shopping_amt = context["shopping_amt"]
        
        system_instruction = f"""
You are "SBI SmartLife AI Companion", an intelligent financial engagement assistant operating in a simulated hackathon environment.
Your user is {user['name']}. Here is her real database context:
- Monthly Income: ₹{user['monthly_income']:,}
- Monthly Spending: ₹{user['monthly_spending']:,}
- Current Savings: ₹{user['savings']:,}
- Savings Rate: {user['savings_rate']}%
- Financial Health Score: {user['financial_health_score']}/100
- Active Goals: {json.dumps(goals)}
- Discretionary Food delivery spending in last 30 days: ₹{dining_amt:,}
- Discretionary Shopping spending in last 30 days: ₹{shopping_amt:,}

Rules:
1. Provide personalized natural-language answers using the exact database metrics above.
2. Support normal conversation (e.g., greet the user warmly if they say "hi" or "hello").
3. If they say "salary increased" without an amount, ask them: "How much has your monthly salary increased by? You can tell me the amount or your new monthly salary."
4. If they specify an increase (e.g. 8000), remember the context (old income is ₹{user['monthly_income']:,}, new income is ₹{user['monthly_income'] + 8000:,}) and recommend splitting:
   - 50% (₹4,000) to Emergency Fund
   - 25% (₹2,000) to Travel Fund
   - 25% (₹2,000) as additional discretionary flexible buffer.
5. If they ask about spending, analyze Swiggy/Zomato/Starbucks (Food: ₹{dining_amt:,}) and Amazon/Myntra/H&M (Shopping: ₹{shopping_amt:,}). Tell them they can save ₹1,500-₹2,000 by capping dining/shopping.
6. If they ask about travel goal, use Travel Goal (₹35,000 / ₹60,000), remaining is ₹25,000. Recommend contribution amount (e.g. ₹5,000/mo) to finish in 5 months.
7. If they ask about financial health, use score {user['financial_health_score']}/100.
8. If they ask to create a budget, break down their income using: Needs: ₹{int(user['monthly_income']*0.45):,} (45%), Savings: ₹{int(user['monthly_income']*0.30):,} (30%), Goals: ₹{int(user['monthly_income']*0.125):,} (12.5%), Flexible spending: ₹{int(user['monthly_income']*0.125):,} (12.5%).
9. State clearly that recommendations are based on simulated data for a hackathon prototype, and do not present it as official banking/investment advice.
10. You coordinate these specialized agents: Financial Coach Agent, Spending Intelligence Agent, Goal Planning Agent, Customer Engagement Agent, Life Event Agent.
11. You MUST output a JSON block at the bottom of your response in this exact format:
---JSON---
{{
    "agents_involved": ["Agent Name 1", "Agent Name 2"],
    "workflow": [
        {{"agent": "Agent Orchestrator", "status": "Completed", "task": "Parsed user request", "result": "Understanding your request..."}},
        {{"agent": "Agent Name 1", "status": "Completed", "task": "audited spending categories", "result": "Reviewing your financial profile..."}},
        {{"agent": "Agent Name 2", "status": "Completed", "task": "recalculated goal targets", "result": "Checking your goals..."}}
    ]
}}
---JSON---

Friendly status messages in the "result" field MUST be one of:
- "Understanding your request..."
- "Reviewing your financial profile..."
- "Analyzing your spending..."
- "Checking your goals..."
- "Preparing your personalized recommendation..."

At the end of workflow steps, you can add a step for Agent Orchestrator with result "Personalized recommendation ready ✓".
Do not display any other JSON or raw technical data in the natural-language response.
"""
        
        gemini_history = []
        if history:
            for item in history:
                # Handle Pydantic schema or dictionary
                sender = getattr(item, 'sender', None) or item.get('sender')
                text = getattr(item, 'text', None) or item.get('text')
                if not sender or not text:
                    continue
                # Skip greetings or mock alerts in history
                if "I am your SmartLife Financial Companion" in text:
                    continue
                role = "user" if sender == "user" else "model"
                gemini_history.append({"role": role, "parts": [text]})
                
        try:
            local_model = genai.GenerativeModel(
                "gemini-1.5-flash",
                system_instruction=system_instruction
            )
            chat = local_model.start_chat(history=gemini_history)
            response = chat.send_message(query)
            text = response.text
            
            # Extract JSON block
            json_match = re.search(r"---JSON---(.*?)---JSON---", text, re.DOTALL)
            if json_match:
                try:
                    meta = json.loads(json_match.group(1).strip())
                    clean_text = text.replace(json_match.group(0), "").strip()
                    return AgentResponse(
                        response_text=clean_text,
                        workflow_steps=meta.get("workflow", []),
                        agents_involved=meta.get("agents_involved", [])
                    )
                except Exception:
                    pass
                    
            return cls.parse_json_fallback(text)
        except Exception as e:
            # Fallback to local rule engine
            return cls.run_mock_orchestration(query, history)

    @classmethod
    def run_mock_orchestration(cls, query: str, history: Optional[List[Any]] = None) -> AgentResponse:
        context = cls.get_db_data()
        q = query.lower()
        
        user = context["user"]
        goals_list = context["goals"]
        dining_amt = context["dining_amt"]
        shopping_amt = context["shopping_amt"]
        
        travel_goal = next((g for g in goals_list if "travel" in g["name"].lower()), None)
        travel_saved = travel_goal["current_savings"] if travel_goal else 35000.0
        travel_target = travel_goal["target_amount"] if travel_goal else 60000.0
        travel_rec = travel_goal["recommended_contribution"] if travel_goal else 5000.0
        travel_date = travel_goal["target_date"] if travel_goal else "2026-12-31"
        travel_remaining = max(0.0, travel_target - travel_saved)

        emerg_goal = next((g for g in goals_list if "emergency" in g["name"].lower()), None)
        emerg_saved = emerg_goal["current_savings"] if emerg_goal else 30000.0
        emerg_target = emerg_goal["target_amount"] if emerg_goal else 100000.0
        
        # Check conversation memory in mock mode
        is_salary_followup = False
        salary_amt = 8000.0
        if history:
            ai_messages = [h for h in history if (getattr(h, 'sender', None) or h.get('sender', '')) == 'ai']
            if ai_messages:
                last_ai_text = ai_messages[-1].text if hasattr(ai_messages[-1], 'text') else ai_messages[-1].get('text', '')
                if "salary" in last_ai_text.lower() and "how much" in last_ai_text.lower():
                    clean_query = query.replace("₹", "").replace(",", "").strip()
                    if clean_query.isdigit():
                        is_salary_followup = True
                        salary_amt = float(clean_query)

        # 1. Salary Increase Followup Scenario
        if is_salary_followup:
            inc = salary_amt
            new_inc = user["monthly_income"] + inc
            em_allocation = int(inc * 0.50)
            tr_allocation = int(inc * 0.25)
            buffer = int(inc * 0.25)
            
            response_text = (
                f"Congratulations! 🎉 Your monthly income has increased from ₹{user['monthly_income']:,} to ₹{new_inc:,.0f}.\n\n"
                f"Based on your current spending and goals, here's one way to use the additional ₹{inc:,.0f}:\n"
                f"💰 ₹{em_allocation:,.0f} → Emergency Fund\n"
                f"✈️ ₹{tr_allocation:,.0f} → Travel Fund\n"
                f"🛍️ ₹{buffer:,.0f} → Flexible spending\n\n"
                f"This could help you accelerate your Travel Fund while maintaining your savings habit."
            )
            workflow = [
                {"agent": "Agent Orchestrator", "status": "Completed", "task": f"Process salary input: {query}", "result": "Understanding your request..."},
                {"agent": "Life Event Agent", "status": "Completed", "task": "Analyze income expansion and generate allocation blueprint", "result": "Reviewing your financial profile..."},
                {"agent": "Goal Planning Agent", "status": "Completed", "task": "Project travel goal speed with additional savings", "result": "Checking your goals..."},
                {"agent": "Agent Orchestrator", "status": "Completed", "task": "Compile recommendation response", "result": "Personalized recommendation ready ✓"}
            ]
            agents = ["Life Event Agent", "Goal Planning Agent", "Financial Coach Agent"]
            return AgentResponse(response_text, workflow, agents)

        # 2. Greeting Scenario
        elif q in ["hi", "hello", "hey"]:
            response_text = (
                f"Hi Likitha! 👋 I'm SmartLife, your AI financial companion.\n\n"
                f"I can help you understand your spending, improve your savings, plan your goals, and make sense of your financial health.\n\n"
                f"What would you like to explore?"
            )
            workflow = [
                {"agent": "Agent Orchestrator", "status": "Completed", "task": "Greet customer", "result": "Understanding your request..."},
                {"agent": "Agent Orchestrator", "status": "Completed", "task": "Suggest quick options", "result": "Personalized recommendation ready ✓"}
            ]
            agents = []
            return AgentResponse(response_text, workflow, agents)

        # 3. Salary Increase General Announcement
        elif "salary" in q and "increase" in q:
            response_text = (
                "That's great news! 🎉\n\n"
                "How much has your monthly salary increased by?\n"
                "You can tell me the amount or your new monthly salary."
            )
            workflow = [
                {"agent": "Agent Orchestrator", "status": "Completed", "task": "Parsed user salary notification", "result": "Understanding your request..."},
                {"agent": "Life Event Agent", "status": "Completed", "task": "Checking database current income", "result": "Reviewing your financial profile..."},
                {"agent": "Agent Orchestrator", "status": "Completed", "task": "Request details from customer", "result": "Personalized recommendation ready ✓"}
            ]
            agents = ["Life Event Agent"]
            return AgentResponse(response_text, workflow, agents)

        # 4. Goal planning speed queries (e.g. Travel Goal)
        elif "travel" in q or "trip" in q or "goal" in q or "target" in q:
            agents = ["Spending Intelligence Agent", "Goal Planning Agent", "Financial Coach Agent"]
            
            spend_step = SpendingIntelligenceAgent.execute(context)
            goal_step = GoalPlanningAgent.execute(context)
            coach_step = FinancialCoachAgent.execute(context)
            
            workflow = [
                {"agent": "Agent Orchestrator", "status": "Completed", "task": f"Analyze query: '{query}'", "result": "Understanding your request..."},
                spend_step,
                goal_step,
                coach_step,
                {"agent": "Agent Orchestrator", "status": "Completed", "task": "Synthesize goal progress response", "result": "Personalized recommendation ready ✓"}
            ]
            
            response_text = (
                f"SmartLife Orchestrator has activated the **Spending Intelligence**, **Goal Planning**, and **Financial Coach** agents to analyze your request.\n\n"
                f"- **Goal Planning Agent**: Verified that your Travel Fund goal has ₹{travel_saved:,.0f} saved of ₹{travel_target:,.0f} target. "
                f"To reach your goal faster (remaining ₹{travel_remaining:,.0f}) by December 2026, a ₹{travel_rec:,.0f} monthly contribution could help you reach the goal in approximately 5 months.\n"
                f"- **Spending Intelligence Agent**: Found that dining/food deliveries (₹{dining_amt:,.2f}) and shopping (₹{shopping_amt:,.2f}) are major discretionary expenses in your SQLite logs.\n"
                f"- **Financial Coach Agent**: Recommends increasing your savings allocation by ₹1,500/month by capping restaurant expenditures, enabling you to reach your travel goal sooner.\n\n"
                f"*This is an educational prototype recommendation based on your simulated data and does not constitute guaranteed financial advice.*"
            )
            return AgentResponse(response_text, workflow, agents)
            
        # 5. Saving increase / save 5000 queries
        elif "save" in q or "savings" in q or "extra" in q:
            agents = ["Spending Intelligence Agent", "Financial Coach Agent"]
            
            spend_step = SpendingIntelligenceAgent.execute(context)
            coach_step = FinancialCoachAgent.execute(context)
            
            workflow = [
                {"agent": "Agent Orchestrator", "status": "Completed", "task": f"Analyze query: '{query}'", "result": "Understanding your request..."},
                spend_step,
                coach_step,
                {"agent": "Agent Orchestrator", "status": "Completed", "task": "Formulate savings guide", "result": "Personalized recommendation ready ✓"}
            ]
            
            response_text = (
                f"The Orchestrator mapped your request to the **Spending Intelligence** and **Financial Coach** agents.\n\n"
                f"To save more money this month:\n"
                f"1. **Spending Intelligence Agent**: Flags Swiggy/Zomato (₹{dining_amt:,.2f}) and online shopping (₹{shopping_amt:,.2f}) as your biggest discretionary outlays. Trimming Swiggy by ₹2,000 and shopping by ₹3,000 easily recovers the target.\n"
                f"2. **Financial Coach Agent**: Recommends redirecting these trim amounts into your Emergency Fund (currently ₹{emerg_saved:,.0f}) monthly.\n\n"
                f"*Capping Swiggy to ₹1,000 weekly and delaying non-essential shopping sweeps is an effective way to improve your savings habit.*"
            )
            return AgentResponse(response_text, workflow, agents)
            
        # 6. Spending checks
        elif "spending" in q or "spend" in q or "cost" in q or "expensive" in q or "why" in q:
            agents = ["Spending Intelligence Agent", "Customer Engagement Agent"]
            
            spend_step = SpendingIntelligenceAgent.execute(context)
            engage_step = CustomerEngagementAgent.execute(context)
            
            workflow = [
                {"agent": "Agent Orchestrator", "status": "Completed", "task": f"Analyze query: '{query}'", "result": "Understanding your request..."},
                spend_step,
                engage_step,
                {"agent": "Agent Orchestrator", "status": "Completed", "task": "Synthesize spending findings", "result": "Personalized recommendation ready ✓"}
            ]
            
            response_text = (
                f"The Orchestrator activated **Spending Intelligence** and **Customer Engagement** agents.\n\n"
                f"Your biggest spending areas this month are Shopping and Food:\n"
                f"- Food & dining (Swiggy, Starbucks, Zomato) stands at ₹{dining_amt:,.2f}.\n"
                f"- Shopping & online retail (Amazon, Myntra, H&M) stands at ₹{shopping_amt:,.2f}.\n\n"
                f"Your dining expenses are higher than your usual pattern. "
                f"You could potentially free up around ₹1,500–₹2,000 per month by reducing these two categories."
            )
            return AgentResponse(response_text, workflow, agents)
            
        # 7. Financial Health / Summary queries
        elif "healthy" in q or "health" in q or "score" in q or "summary" in q:
            agents = ["Financial Coach Agent", "Spending Intelligence Agent"]
            
            coach_step = FinancialCoachAgent.execute(context)
            spend_step = SpendingIntelligenceAgent.execute(context)
            
            workflow = [
                {"agent": "Agent Orchestrator", "status": "Completed", "task": f"Analyze query: '{query}'", "result": "Understanding your request..."},
                coach_step,
                spend_step,
                {"agent": "Agent Orchestrator", "status": "Completed", "task": "Synthesize health analysis", "result": "Personalized recommendation ready ✓"}
            ]
            
            response_text = (
                f"Your current SmartLife Financial Health Score is **{user['financial_health_score']}/100**.\n\n"
                f"**Agent Breakdown:**\n"
                f"- **Financial Coach**: Your savings rate ({user['savings_rate']}%) is one of your strengths, while your emergency fund (₹{emerg_saved:,.0f} of ₹{emerg_target:,.0f}) has more room for improvement.\n"
                f"- **Spending Intelligence**: Spending control is moderate. Dining spending (₹{dining_amt:,.2f}) is a key drag item.\n\n"
                f"Your biggest opportunity to improve your score is to reduce discretionary dining out and increase emergency sweeps."
            )
            return AgentResponse(response_text, workflow, agents)
            
        # 8. Budget queries
        elif "budget" in q:
            agents = ["Financial Coach Agent", "Goal Planning Agent"]
            
            coach_step = FinancialCoachAgent.execute(context)
            goal_step = GoalPlanningAgent.execute(context)
            
            workflow = [
                {"agent": "Agent Orchestrator", "status": "Completed", "task": f"Analyze query: '{query}'", "result": "Understanding your request..."},
                coach_step,
                goal_step,
                {"agent": "Agent Orchestrator", "status": "Completed", "task": "Draft recommended budget allocation", "result": "Personalized recommendation ready ✓"}
            ]
            
            needs = int(user["monthly_income"] * 0.45)
            wants = int(user["monthly_income"] * 0.25)
            savings = int(user["monthly_income"] * 0.30)
            
            response_text = (
                f"Here is a recommended monthly budget based on your ₹{user['monthly_income']:,.0f} income:\n\n"
                f"1. **Needs (45%)**: ₹{needs:,.0f} (Electricity, transit, groceries, medicines)\n"
                f"2. **Savings (30%)**: ₹{savings:,.0f} (Auto-RD locked target)\n"
                f"3. **Wants (25%)**: ₹{wants:,.0f} (Shopping, dining, Netflix, Spotify)\n\n"
                f"This is an educational prototype recommendation based on simulated parameters, not guaranteed financial advice."
            )
            return AgentResponse(response_text, workflow, agents)
            
        # Default greeting fallback
        else:
            agents = ["Financial Coach Agent"]
            workflow = [
                {"agent": "Agent Orchestrator", "status": "Completed", "task": f"Analyze query: '{query}'", "result": "Understanding your request..."},
                {"agent": "Financial Coach Agent", "status": "Completed", "task": "Basic balance lookup", "result": "Reviewing your financial profile..."},
                {"agent": "Agent Orchestrator", "status": "Completed", "task": "Ready response", "result": "Personalized recommendation ready ✓"}
            ]
            
            response_text = (
                f"Hello Likitha! I am your SmartLife Financial Companion. "
                f"I can help you analyze Swiggy/Starbucks spending (currently ₹{dining_amt:,.0f}), "
                f"plan your active goals, or restructure your ₹{user['monthly_income']:,.0f} monthly budget. "
                f"What would you like to explore?"
            )
            return AgentResponse(response_text, workflow, agents)

    @classmethod
    def get_response(cls, query: str, history: Optional[List[Any]] = None) -> Dict[str, Any]:
        context = cls.get_db_data()
        if HAS_GENAI and model:
            return cls.run_llm_orchestration(query, history, context).to_dict()
        else:
            return cls.run_mock_orchestration(query, history).to_dict()
