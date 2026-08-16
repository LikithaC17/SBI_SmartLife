import sqlite3
import os
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "smartlife.db")

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    # 1. users table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        age INTEGER,
        occupation TEXT,
        monthly_income REAL,
        monthly_spending REAL,
        savings REAL,
        savings_rate REAL,
        financial_health_score INTEGER
    );
    """)

    # 2. transactions table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        description TEXT NOT NULL,
        amount REAL NOT NULL,
        type TEXT NOT NULL, -- 'income' or 'expense'
        category TEXT NOT NULL,
        date TEXT NOT NULL,
        merchant TEXT NOT NULL
    );
    """)

    # 3. goals table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS goals (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        target_amount REAL NOT NULL,
        current_savings REAL NOT NULL,
        target_date TEXT NOT NULL,
        recommended_contribution REAL NOT NULL
    );
    """)

    # 4. notifications table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS notifications (
        id TEXT PRIMARY KEY,
        type TEXT NOT NULL, -- 'alert', 'reminder', 'savings', 'positive', 'life_event'
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        read INTEGER DEFAULT 0 -- 0=false, 1=true
    );
    """)

    # 5. financial_scores table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS financial_scores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        overall INTEGER NOT NULL,
        savings_rate INTEGER NOT NULL,
        spending_control INTEGER NOT NULL,
        emergency_fund INTEGER NOT NULL,
        goal_progress INTEGER NOT NULL,
        financial_consistency INTEGER NOT NULL
    );
    """)

    # 6. ai_conversations table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS ai_conversations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT NOT NULL,
        query TEXT NOT NULL,
        response TEXT NOT NULL,
        agents_involved TEXT NOT NULL -- JSON or comma-separated string
    );
    """)

    # 7. agent_activities table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS agent_activities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT NOT NULL,
        name TEXT NOT NULL,
        status TEXT NOT NULL,
        task TEXT NOT NULL,
        result TEXT NOT NULL
    );
    """)

    # 8. life_events table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS life_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT NOT NULL,
        event_type TEXT NOT NULL,
        amount REAL,
        recommendation TEXT NOT NULL
    );
    """)

    # Check if database is already seeded by checking if user exists
    cursor.execute("SELECT COUNT(*) FROM users")
    if cursor.fetchone()[0] == 0:
        # Seed user
        cursor.execute("""
        INSERT INTO users (name, age, occupation, monthly_income, monthly_spending, savings, savings_rate, financial_health_score)
        VALUES ('Likitha C.', 21, 'Student / Young Professional', 40000.0, 23500.0, 16500.0, 41.0, 82);
        """)

        # Seed goals
        goals = [
            ("goal_001", "Travel Fund", "Travel", 60000.0, 35000.0, "2026-12-31", 5000.0),
            ("goal_002", "Emergency Fund", "Emergency Fund", 100000.0, 42000.0, "2027-06-30", 7000.0),
            ("goal_003", "New Laptop", "Laptop", 70000.0, 30000.0, "2026-11-30", 16500.0)
        ]
        cursor.executemany("""
        INSERT INTO goals (id, name, category, target_amount, current_savings, target_date, recommended_contribution)
        VALUES (?, ?, ?, ?, ?, ?, ?);
        """, goals)

        # Seed transactions (20 realistic transactions)
        txs = [
            ("tx_001", "Salary Credit - SBI Corp", 40000.0, "income", "Salary", "2026-08-01T10:00:00", "SBI Corporation"),
            ("tx_002", "Swiggy - Dinner Order", 450.0, "expense", "Food", "2026-08-02T20:15:00", "Swiggy"),
            ("tx_003", "Amazon - Wireless Mouse", 1299.0, "expense", "Shopping", "2026-08-03T14:30:00", "Amazon India"),
            ("tx_004", "Uber - Commute to Office", 320.0, "expense", "Travel", "2026-08-04T09:00:00", "Uber"),
            ("tx_005", "BESCOM Electricity Bill", 1450.0, "expense", "Bills", "2026-08-05T11:00:00", "BESCOM"),
            ("tx_006", "Netflix Subscription", 649.0, "expense", "Entertainment", "2026-08-05T08:00:00", "Netflix India"),
            ("tx_007", "Reliance Smart - Groceries", 2350.0, "expense", "Food", "2026-08-06T18:45:00", "Reliance Retail"),
            ("tx_008", "Zomato - Weekend Lunch", 850.0, "expense", "Food", "2026-08-08T13:30:00", "Zomato"),
            ("tx_009", "H&M - Clothing Items", 2499.0, "expense", "Shopping", "2026-08-09T16:00:00", "H&M Store"),
            ("tx_010", "Namma Metro Recharge", 500.0, "expense", "Travel", "2026-08-10T08:30:00", "BMRCL"),
            ("tx_011", "Spotify Premium", 119.0, "expense", "Entertainment", "2026-08-10T12:00:00", "Spotify"),
            ("tx_012", "Jio Fiber Internet Bill", 825.0, "expense", "Bills", "2026-08-11T10:00:00", "Jio"),
            ("tx_013", "Starbucks - Coffee & Cake", 520.0, "expense", "Food", "2026-08-11T16:15:00", "Starbucks"),
            ("tx_014", "Uber - Weekend Outing", 280.0, "expense", "Travel", "2026-08-12T19:30:00", "Uber"),
            ("tx_015", "BookMyShow - Movie Tickets", 750.0, "expense", "Entertainment", "2026-08-12T21:00:00", "BookMyShow"),
            ("tx_016", "Apollo Pharmacy - Medicines", 620.0, "expense", "Bills", "2026-08-13T10:30:00", "Apollo Pharmacy"),
            ("tx_017", "Myntra - Shoes Purchase", 3200.0, "expense", "Shopping", "2026-08-13T15:00:00", "Myntra"),
            ("tx_018", "Swiggy Instamart - Snacks", 580.0, "expense", "Food", "2026-08-14T11:45:00", "Swiggy Instamart"),
            ("tx_019", "Ola Cabs - Commute", 310.0, "expense", "Travel", "2026-08-14T17:30:00", "Ola"),
            ("tx_020", "Interest Credit - SBI Savings Account", 850.0, "income", "Other", "2026-08-14T23:59:00", "State Bank of India")
        ]
        cursor.executemany("""
        INSERT INTO transactions (id, description, amount, type, category, date, merchant)
        VALUES (?, ?, ?, ?, ?, ?, ?);
        """, txs)

        # Seed notifications
        notifs = [
            ("notif_001", "alert", "Spending Alert", "Dining expenses are 18% higher than your monthly average.", "2026-08-14T10:00:00", 0),
            ("notif_002", "reminder", "Goal Reminder", "You're ₹25,000 away from your travel goal.", "2026-08-13T12:00:00", 0),
            ("notif_003", "savings", "Savings Opportunity", "You could save approximately ₹1,800 this month by trimmimg discretionary dining outlays.", "2026-08-12T09:30:00", 0),
            ("notif_004", "positive", "Great Progress!", "You saved ₹3,200 more than last month. Keep going!", "2026-08-10T15:00:00", 1)
        ]
        cursor.executemany("""
        INSERT INTO notifications (id, type, title, message, timestamp, read)
        VALUES (?, ?, ?, ?, ?, ?);
        """, notifs)

        # Seed initial health score history
        scores = [
            ("2026-08-01", 82, 85, 78, 72, 88, 86)
        ]
        cursor.executemany("""
        INSERT INTO financial_scores (date, overall, savings_rate, spending_control, emergency_fund, goal_progress, financial_consistency)
        VALUES (?, ?, ?, ?, ?, ?, ?);
        """, scores)

        # Seed initial agent activity list
        activities = [
            ("2026-08-14T10:00:00", "Spending Intelligence Agent", "Completed", "Expense analysis", "Dining spending increased 18%"),
            ("2026-08-14T10:00:00", "Goal Planning Agent", "Completed", "Travel goal planning", "Recommended ₹5,000/month"),
            ("2026-08-14T10:00:00", "Financial Coach Agent", "Completed", "Monthly savings analysis", "Identified ₹2,300 potential savings")
        ]
        cursor.executemany("""
        INSERT INTO agent_activities (timestamp, name, status, task, result)
        VALUES (?, ?, ?, ?, ?);
        """, activities)

        conn.commit()
    
    conn.close()

if __name__ == "__main__":
    init_db()
    print("SQLite database initialized successfully.")
