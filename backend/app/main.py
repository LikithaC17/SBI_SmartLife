import os
import uuid
import json
import sqlite3
from fastapi import FastAPI, HTTPException, Body, Query, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from datetime import datetime

# Import database connection helper
from app.db import get_db_connection

app = FastAPI(title="SBI SmartLife API", description="FastAPI SQLite-backed backend for GFF 2026 Hackathon MVP")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- PYDANTIC SCHEMAS ---

class LoginRequest(BaseModel):
    email: str
    password: str

class ProfileUpdateRequest(BaseModel):
    name: str
    age: int
    occupation: str
    monthly_income: float

class TransactionCreateRequest(BaseModel):
    description: str
    amount: float
    type: str # 'income' or 'expense'
    category: str
    merchant: str
    date: Optional[str] = None

class GoalCreateRequest(BaseModel):
    name: str
    category: str
    target_amount: float
    current_savings: float
    target_date: str

class GoalContributionRequest(BaseModel):
    amount: float

class LifeEventRequest(BaseModel):
    event_type: str
    amount: Optional[float] = 8000.0

class ChatMessageItem(BaseModel):
    sender: str
    text: str

class ChatRequest(BaseModel):
    message: str
    history: Optional[List[ChatMessageItem]] = None

# --- HELPER FUNCTIONS ---

def calculate_health_score(conn) -> Dict[str, Any]:
    # Calculate deterministic financial health score from database state
    cursor = conn.cursor()
    
    # 1. Fetch User details
    cursor.execute("SELECT monthly_income, monthly_spending, savings_rate FROM users LIMIT 1")
    user_row = cursor.fetchone()
    if not user_row:
        return {"overall": 80, "savings_rate": 80, "spending_control": 80, "emergency_fund": 70, "goal_progress": 80, "financial_consistency": 85}
    
    income = user_row["monthly_income"]
    spending = user_row["monthly_spending"]
    
    # Savings Rate score (savings_rate is calculated dynamically in user retrieval)
    savings = max(0.0, income - spending)
    sav_rate = (savings / income * 100) if income > 0 else 0
    savings_score = min(100, int(sav_rate / 40.0 * 100)) # 40% savings rate gives 100/100

    # Spending Control score (based on discretionary spending)
    # Get total shopping & food outlays
    cursor.execute("SELECT SUM(amount) FROM transactions WHERE type='expense' AND category IN ('Food', 'Shopping', 'Entertainment')")
    discretionary = cursor.fetchone()[0] or 0.0
    disc_ratio = (discretionary / income) if income > 0 else 0
    spending_score = max(0, min(100, int(100 - (disc_ratio * 150)))) # Capped scoring

    # Emergency Fund score
    # Look for goal containing emergency
    cursor.execute("SELECT target_amount, current_savings FROM goals WHERE name LIKE '%Emergency%'")
    emerg_row = cursor.fetchone()
    if emerg_row:
        em_target = emerg_row["target_amount"]
        em_saved = emerg_row["current_savings"]
        emerg_score = min(100, int(em_saved / em_target * 100)) if em_target > 0 else 72
    else:
        emerg_score = 72

    # Goal Progress score
    cursor.execute("SELECT SUM(current_savings), SUM(target_amount) FROM goals")
    goals_sum = cursor.fetchone()
    if goals_sum and goals_sum[1] and goals_sum[1] > 0:
        goal_score = min(100, int(goals_sum[0] / goals_sum[1] * 100))
    else:
        goal_score = 88

    # Consistency score
    cursor.execute("SELECT COUNT(*) FROM transactions")
    tx_count = cursor.fetchone()[0]
    consistency_score = min(100, 70 + min(30, tx_count)) # 30+ transactions gives 100/100

    # Overall calculation
    overall = int(
        savings_score * 0.25 +
        spending_score * 0.20 +
        emerg_score * 0.20 +
        goal_score * 0.20 +
        consistency_score * 0.15
    )

    return {
        "overall": overall,
        "savings_rate": savings_score,
        "spending_control": spending_score,
        "emergency_fund": emerg_score,
        "goal_progress": goal_score,
        "financial_consistency": consistency_score
    }

def update_user_aggregates(conn):
    # Recalculates total spending and savings rate inside users table
    cursor = conn.cursor()
    
    # Get total spending in last 30 days
    cursor.execute("SELECT SUM(amount) FROM transactions WHERE type='expense'")
    total_spending = cursor.fetchone()[0] or 0.0
    
    # Update monthly_spending
    cursor.execute("UPDATE users SET monthly_spending = ?", (total_spending,))
    
    # Calculate savings rate
    cursor.execute("SELECT monthly_income, monthly_spending FROM users LIMIT 1")
    user_row = cursor.fetchone()
    if user_row:
        inc = user_row["monthly_income"]
        spd = user_row["monthly_spending"]
        sav = max(0.0, inc - spd)
        rate = int(sav / inc * 100) if inc > 0 else 0
        
        # Calculate new health score
        health = calculate_health_score(conn)
        
        cursor.execute("""
        UPDATE users 
        SET monthly_spending = ?, savings = ?, savings_rate = ?, financial_health_score = ?
        WHERE id = 1
        """, (spd, sav, rate, health["overall"]))
        
        # Log health score audit history
        cursor.execute("""
        INSERT INTO financial_scores (date, overall, savings_rate, spending_control, emergency_fund, goal_progress, financial_consistency)
        VALUES (?, ?, ?, ?, ?, ?, ?);
        """, (datetime.now().strftime("%Y-%m-%d"), health["overall"], health["savings_rate"], health["spending_control"], health["emergency_fund"], health["goal_progress"], health["financial_consistency"]))
        
    conn.commit()

# --- ROUTES ---

@app.get("/")
def read_root():
    return {"status": "success", "message": "SBI SmartLife Backend API is online"}

@app.post("/api/login")
def login(payload: LoginRequest):
    if payload.email == "demo@ai" and payload.password == "demo@ai":
        return {
            "status": "success",
            "token": "sbi_token_mvp_2026",
            "user": {"email": "demo@ai", "name": "Likitha C."}
        }
    raise HTTPException(status_code=401, detail="Invalid email or password credentials. Use demo@ai / demo@ai")

@app.get("/api/user")
def get_user():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT name, age, occupation, monthly_income, monthly_spending, savings, savings_rate, financial_health_score FROM users LIMIT 1")
    user_row = cursor.fetchone()
    conn.close()
    if not user_row:
        raise HTTPException(status_code=404, detail="User profile not found")
    return dict(user_row)

@app.post("/api/user/update")
def update_user(payload: ProfileUpdateRequest):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Calculate savings rate
    cursor.execute("SELECT monthly_spending FROM users LIMIT 1")
    spending_row = cursor.fetchone()
    spd = spending_row["monthly_spending"] if spending_row else 0.0
    
    sav = max(0.0, payload.monthly_income - spd)
    rate = int(sav / payload.monthly_income * 100) if payload.monthly_income > 0 else 0
    
    cursor.execute("""
    UPDATE users 
    SET name = ?, age = ?, occupation = ?, monthly_income = ?, savings = ?, savings_rate = ?
    WHERE id = 1
    """, (payload.name, payload.age, payload.occupation, payload.monthly_income, sav, rate))
    conn.commit()
    
    update_user_aggregates(conn)
    conn.close()
    
    return {"status": "success", "message": "Profile updated successfully"}

@app.get("/api/transactions")
def get_transactions(
    category: Optional[str] = None, 
    type: Optional[str] = None, 
    query: Optional[str] = None
):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    sql = "SELECT id, description, amount, type, category, date, merchant FROM transactions WHERE 1=1"
    params = []
    
    if category:
        sql += " AND category = ?"
        params.append(category)
    if type:
        sql += " AND type = ?"
        params.append(type)
    if query:
        sql += " AND (description LIKE ? OR merchant LIKE ?)"
        params.append(f"%{query}%")
        params.append(f"%{query}%")
        
    sql += " ORDER BY date DESC"
    
    cursor.execute(sql, params)
    rows = cursor.fetchall()
    conn.close()
    
    return [dict(r) for r in rows]

@app.post("/api/transactions")
def create_transaction(tx: TransactionCreateRequest):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    tx_id = f"tx_{uuid.uuid4().hex[:6]}"
    tx_date = tx.date if tx.date else datetime.now().isoformat()
    
    cursor.execute("""
    INSERT INTO transactions (id, description, amount, type, category, date, merchant)
    VALUES (?, ?, ?, ?, ?, ?, ?);
    """, (tx_id, tx.description, tx.amount, tx.type, tx.category, tx_date, tx.merchant))
    
    # Log agent audit activity
    cursor.execute("""
    INSERT INTO agent_activities (timestamp, name, status, task, result)
    VALUES (?, 'Spending Intelligence Agent', 'Completed', ?, ?);
    """, (datetime.now().isoformat(), f"Audited transaction: {tx.description}", f"Classified under {tx.category} (₹{tx.amount})"))
    
    # Recalculate balances and health scores
    conn.commit()
    update_user_aggregates(conn)
    
    # Check for budget thresholds (Proactive Engagement Trigger)
    if tx.type == "expense":
        # Calculate dynamic Food/Dining threshold alert
        cursor.execute("SELECT SUM(amount) FROM transactions WHERE type='expense' AND (category='Food' OR description LIKE '%Swiggy%' OR description LIKE '%Zomato%' OR description LIKE '%Starbucks%')")
        dining_sum = cursor.fetchone()[0] or 0.0
        
        if dining_sum > 5000.0:
            # Check if this alert was already triggered to avoid duplication
            cursor.execute("SELECT COUNT(*) FROM notifications WHERE type='alert' AND title='Dining Alert'")
            if cursor.fetchone()[0] == 0:
                notif_id = f"notif_{uuid.uuid4().hex[:6]}"
                cursor.execute("""
                INSERT INTO notifications (id, type, title, message, timestamp, read)
                VALUES (?, 'alert', 'Dining Alert', ?, ?, 0)
                """, (notif_id, "Your dining expenses are 18% above your average. SmartLife identified an estimated ₹1,500 monthly saving opportunity.", datetime.now().isoformat()))
                
                # Log Customer Engagement activity
                cursor.execute("""
                INSERT INTO agent_activities (timestamp, name, status, task, result)
                VALUES (?, 'Customer Engagement Agent', 'Completed', 'Proactive Dining Budget Alert', ?);
                """, (datetime.now().isoformat(), f"Dining spend (₹{dining_sum:,.2f}) exceeded threshold. Generated saving opportunity alert."))
                conn.commit()
        
        # General large expense alert fallback
        if tx.amount > 1000:
            notif_id_large = f"notif_{uuid.uuid4().hex[:6]}"
            cursor.execute("""
            INSERT INTO notifications (id, type, title, message, timestamp, read)
            VALUES (?, 'alert', 'Large Expense Flagged', ?, ?, 0)
            """, (notif_id_large, f"A large debit of ₹{tx.amount:,} was processed at {tx.merchant}.", datetime.now().isoformat()))
            conn.commit()
        
    conn.close()
    return {"status": "success", "id": tx_id}

@app.delete("/api/transactions/{id}")
def delete_transaction(id: str):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT id FROM transactions WHERE id = ?", (id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Transaction not found")
        
    cursor.execute("DELETE FROM transactions WHERE id = ?", (id,))
    conn.commit()
    update_user_aggregates(conn)
    conn.close()
    return {"status": "success", "message": "Transaction deleted"}

@app.get("/api/goals")
def get_goals():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id, name, category, target_amount, current_savings, target_date, recommended_contribution FROM goals")
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]

@app.post("/api/goals")
def create_goal(goal: GoalCreateRequest):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    goal_id = f"goal_{uuid.uuid4().hex[:6]}"
    
    # Calculate recommended contribution
    try:
        target_dt = datetime.strptime(goal.target_date, "%Y-%m-%d")
        now_dt = datetime.now()
        months_remaining = (target_dt.year - now_dt.year) * 12 + (target_dt.month - now_dt.month)
        if months_remaining <= 0:
            months_remaining = 1
        rem = goal.target_amount - goal.current_savings
        recommended = max(100.0, round(rem / months_remaining, 2))
    except Exception:
        recommended = round((goal.target_amount - goal.current_savings) / 6.0, 2)

    cursor.execute("""
    INSERT INTO goals (id, name, category, target_amount, current_savings, target_date, recommended_contribution)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (goal_id, goal.name, goal.category, goal.target_amount, goal.current_savings, goal.target_date, recommended))
    
    # Create notification
    notif_id = f"notif_{uuid.uuid4().hex[:6]}"
    cursor.execute("""
    INSERT INTO notifications (id, type, title, message, timestamp, read)
    VALUES (?, 'reminder', 'Goal Activated', ?, ?, 0)
    """, (notif_id, f"Goal '{goal.name}' successfully activated. Save ₹{recommended:,}/month to finish on target.", datetime.now().isoformat()))
    
    # Log agent activity
    cursor.execute("""
    INSERT INTO agent_activities (timestamp, name, status, task, result)
    VALUES (?, 'Goal Planning Agent', 'Completed', ?, ?)
    """, (datetime.now().isoformat(), f"Created financial goal: {goal.name}", f"Required monthly contribution ₹{recommended}"))
    
    conn.commit()
    update_user_aggregates(conn) # updates health score goal metrics
    conn.close()
    
    return {"status": "success", "id": goal_id}

@app.post("/api/goals/{id}/contribute")
def contribute_goal(id: str, payload: GoalContributionRequest):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT name, current_savings, target_amount, target_date FROM goals WHERE id = ?", (id,))
    goal = cursor.fetchone()
    if not goal:
        conn.close()
        raise HTTPException(status_code=404, detail="Goal not found")
        
    new_savings = goal["current_savings"] + payload.amount
    
    # Recalculate monthly recommended contribution
    try:
        target_dt = datetime.strptime(goal["target_date"], "%Y-%m-%d")
        now_dt = datetime.now()
        months_remaining = (target_dt.year - now_dt.year) * 12 + (target_dt.month - now_dt.month)
        if months_remaining <= 0:
            months_remaining = 1
        rem = max(0.0, goal["target_amount"] - new_savings)
        recommended = max(100.0, round(rem / months_remaining, 2))
    except Exception:
        recommended = max(100.0, round((goal["target_amount"] - new_savings) / 6.0, 2))
        
    cursor.execute("""
    UPDATE goals 
    SET current_savings = ?, recommended_contribution = ?
    WHERE id = ?
    """, (new_savings, recommended, id))
    
    # Create transaction to match goal contribution (simulated expense sweep)
    tx_id = f"tx_{uuid.uuid4().hex[:6]}"
    cursor.execute("""
    INSERT INTO transactions (id, description, amount, type, category, date, merchant)
    VALUES (?, ?, ?, 'expense', ?, ?, 'SBI Goal Savings')
    """, (tx_id, f"Save Sweep to {goal['name']}", payload.amount, "Other", datetime.now().isoformat()))
    
    # Create notification
    notif_id = f"notif_{uuid.uuid4().hex[:6]}"
    cursor.execute("""
    INSERT INTO notifications (id, type, title, message, timestamp, read)
    VALUES (?, 'positive', 'Goal Contribution Credit', ?, ?, 0)
    """, (notif_id, f"Added ₹{payload.amount:,} to goal: {goal['name']}. Progress is now {int(new_savings/goal['target_amount']*100)}%.", datetime.now().isoformat()))
    
    # Log agent activity
    cursor.execute("""
    INSERT INTO agent_activities (timestamp, name, status, task, result)
    VALUES (?, 'Goal Planning Agent', 'Completed', ?, ?)
    """, (datetime.now().isoformat(), f"Applied savings sweep to {goal['name']}", f"Deposited ₹{payload.amount} towards goal"))

    conn.commit()
    update_user_aggregates(conn)
    conn.close()
    return {"status": "success"}

@app.delete("/api/goals/{id}")
def delete_goal(id: str):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT id FROM goals WHERE id = ?", (id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Goal not found")
        
    cursor.execute("DELETE FROM goals WHERE id = ?", (id,))
    conn.commit()
    update_user_aggregates(conn)
    conn.close()
    return {"status": "success", "message": "Goal deleted successfully"}

@app.get("/api/health-score")
def get_health_score():
    conn = get_db_connection()
    score = calculate_health_score(conn)
    conn.close()
    return score

@app.get("/api/notifications")
def get_notifications():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id, type, title, message, timestamp, read FROM notifications ORDER BY timestamp DESC")
    rows = cursor.fetchall()
    conn.close()
    return [{"id": r["id"], "type": r["type"], "title": r["title"], "message": r["message"], "timestamp": r["timestamp"], "read": bool(r["read"])} for r in rows]

@app.post("/api/notifications/read/{notif_id}")
def read_notification(notif_id: str):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("UPDATE notifications SET read = 1 WHERE id = ?", (notif_id,))
    conn.commit()
    conn.close()
    return {"status": "success"}

@app.delete("/api/notifications/{notif_id}")
def delete_notification(notif_id: str):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM notifications WHERE id = ?", (notif_id,))
    conn.commit()
    conn.close()
    return {"status": "success"}

@app.get("/api/agents/status")
def get_agents_status():
    # Fetch agent activities and construct statuses
    conn = get_db_connection()
    cursor = conn.cursor()
    
    agents = [
        "Financial Coach Agent",
        "Spending Intelligence Agent",
        "Goal Planning Agent",
        "Customer Engagement Agent",
        "Life Event Agent"
    ]
    
    results = []
    for name in agents:
        cursor.execute("SELECT status, task, result, timestamp FROM agent_activities WHERE name = ? ORDER BY timestamp DESC LIMIT 1", (name,))
        row = cursor.fetchone()
        if row:
            # Format time diff
            results.append({
                "name": name,
                "status": row["status"],
                "last_activity": "Just now" if (datetime.now() - datetime.fromisoformat(row["timestamp"].replace("Z", ""))).seconds < 60 else "Recently",
                "task": row["task"],
                "result": row["result"]
            })
        else:
            # Default mock
            results.append({
                "name": name,
                "status": "Active",
                "last_activity": "Idle",
                "task": "Monitoring streams",
                "result": "Awaiting intent triggers"
            })
            
    conn.close()
    return results

@app.post("/api/chat")
def post_chat(payload: ChatRequest):
    # Import agent logic at runtime to avoid circular imports
    from app.agents import AgentOrchestrator
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Calculate response
    res = AgentOrchestrator.get_response(payload.message, payload.history)
    
    # Save conversation
    cursor.execute("""
    INSERT INTO ai_conversations (timestamp, query, response, agents_involved)
    VALUES (?, ?, ?, ?);
    """, (datetime.now().isoformat(), payload.message, res["response"], ",".join(res["agents"])))
    
    # Log agent activities in database
    for step in res["workflow"]:
        if step["agent"] != "Agent Orchestrator":
            cursor.execute("""
            INSERT INTO agent_activities (timestamp, name, status, task, result)
            VALUES (?, ?, ?, ?, ?);
            """, (datetime.now().isoformat(), step["agent"], step.get("status", "Completed"), step["task"], step.get("result", "Generated context response segment")))
            
    conn.commit()
    conn.close()
    return res

@app.post("/api/life-event")
def post_life_event(payload: LifeEventRequest):
    # Import agent logic
    from app.agents import LifeEventAgent, AgentOrchestrator
    
    conn = get_db_connection()
    cursor = conn.cursor()
    
    context = AgentOrchestrator.get_db_data()
    event_details = {"amount": payload.amount}
    res = LifeEventAgent.execute(payload.event_type, event_details, context)
    
    # Apply salary increase dynamically to SQLite database
    if payload.event_type == "salary_increase":
        cursor.execute("SELECT financial_health_score, monthly_income FROM users LIMIT 1")
        old_user = cursor.fetchone()
        old_health = old_user["financial_health_score"]
        curr_income = old_user["monthly_income"]
        new_income = curr_income + payload.amount
        
        em_allocation = payload.amount * 0.50
        tr_allocation = payload.amount * 0.25
        
        # 1. Update user monthly income
        cursor.execute("UPDATE users SET monthly_income = ? WHERE id = 1", (new_income,))
        
        # 2. Update Emergency Fund goal
        cursor.execute("SELECT id, current_savings, target_amount FROM goals WHERE name LIKE '%Emergency%'")
        emerg = cursor.fetchone()
        if emerg:
            cursor.execute("UPDATE goals SET current_savings = ? WHERE id = ?", (emerg["current_savings"] + em_allocation, emerg["id"]))
            # Record saving sweep transaction
            tx_id = f"tx_{uuid.uuid4().hex[:6]}"
            cursor.execute("""
            INSERT INTO transactions (id, description, amount, type, category, date, merchant)
            VALUES (?, 'Auto Sweep - Emergency Allocation', ?, 'expense', 'Other', ?, 'SBI Goal Savings')
            """, (tx_id, em_allocation, datetime.now().isoformat()))
            
        # 3. Update Travel Fund goal
        cursor.execute("SELECT id, current_savings, target_amount FROM goals WHERE name LIKE '%Travel%'")
        travel = cursor.fetchone()
        if travel:
            cursor.execute("UPDATE goals SET current_savings = ? WHERE id = ?", (travel["current_savings"] + tr_allocation, travel["id"]))
            # Record saving sweep transaction
            tx_id2 = f"tx_{uuid.uuid4().hex[:6]}"
            cursor.execute("""
            INSERT INTO transactions (id, description, amount, type, category, date, merchant)
            VALUES (?, 'Auto Sweep - Travel Allocation', ?, 'expense', 'Other', ?, 'SBI Goal Savings')
            """, (tx_id2, tr_allocation, datetime.now().isoformat()))
            
        conn.commit()
        # Recalculate health score immediately
        update_user_aggregates(conn)
        
        # Fetch new health score & compute difference
        cursor.execute("SELECT financial_health_score FROM users LIMIT 1")
        new_health = cursor.fetchone()["financial_health_score"]
        health_diff = new_health - old_health
        health_impact_msg = f"Your Financial Health Score updated from {old_health} to {new_health} (Impact: {'+' if health_diff >= 0 else ''}{health_diff} points)."
        
        res["recommendation"] = res["recommendation"] + f"\n\n**Financial Health Impact:**\n{health_impact_msg}"
        
        # Add a notification
        notif_id = f"notif_{uuid.uuid4().hex[:6]}"
        cursor.execute("""
        INSERT INTO notifications (id, type, title, message, timestamp, read)
        VALUES (?, 'life_event', 'Income Multiplier & Goal Allocations Applied', ?, ?, 0)
        """, (notif_id, f"Income increased to ₹{new_income:,.0f}. Allocated ₹{em_allocation:,.0f} to Emergency Fund and ₹{tr_allocation:,.0f} to Travel Fund. Health Score: {new_health}/100.", datetime.now().isoformat()))

    # Save life event log
    cursor.execute("""
    INSERT INTO life_events (timestamp, event_type, amount, recommendation)
    VALUES (?, ?, ?, ?);
    """, (datetime.now().isoformat(), payload.event_type, payload.amount, res["recommendation"]))
    
    # Log agent activities in database
    for step in res["workflow"]:
        if step["agent"] != "Agent Orchestrator":
            cursor.execute("""
            INSERT INTO agent_activities (timestamp, name, status, task, result)
            VALUES (?, ?, ?, ?, ?);
            """, (datetime.now().isoformat(), step["agent"], step.get("status", "Completed"), step["task"], step.get("result", "Restructured budget model rules")))
            
    conn.commit()
    conn.close()
    return res

@app.get("/api/report")
def get_report():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Fetch user details
    cursor.execute("SELECT name, age, occupation, monthly_income, monthly_spending, savings, savings_rate, financial_health_score FROM users LIMIT 1")
    user = dict(cursor.fetchone())
    
    # Fetch goals
    cursor.execute("SELECT name, target_amount, current_savings, target_date, recommended_contribution FROM goals")
    goals = [dict(g) for g in cursor.fetchall()]
    
    # Fetch category totals for top categories
    cursor.execute("SELECT category, SUM(amount) FROM transactions WHERE type='expense' GROUP BY category")
    spending_categories = cursor.fetchall()
    total_spending = sum(c[1] for c in spending_categories) or 1
    
    top_categories = []
    for cat, val in spending_categories:
        top_categories.append({
            "category": cat,
            "amount": val,
            "percentage": int(val / total_spending * 100)
        })
    top_categories.sort(key=lambda x: x["amount"], reverse=True)
    
    health = calculate_health_score(conn)
    conn.close()
    
    return {
        "user": user,
        "health": health,
        "goals": goals,
        "monthly_summary": {
            "income": user["monthly_income"],
            "spending": user["monthly_spending"],
            "savings": user["savings"],
            "savings_rate": user["savings_rate"]
        },
        "top_categories": top_categories,
        "ai_insight": "Your dining expenses increased by 18% this month. Reducing dining expenses by approximately ₹1,500 could help you reach your travel goal earlier.",
        "recommendations": [
            "Reduce Swiggy and Starbucks transactions by setting a weekly food budget of ₹1,000.",
            "Transfer an additional ₹2,000 monthly to your Travel Fund goal to complete it by October 2026.",
            "Review your auto-renewals for streaming subscriptions (Netflix, Spotify).",
            "Allocate 50% of any upcoming income increase directly to your Emergency Fund."
        ]
    }
