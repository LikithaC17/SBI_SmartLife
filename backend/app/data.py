from typing import List, Dict, Any
from datetime import datetime, timedelta

# User profile details
USER_PROFILE = {
    "name": "Likitha C.",
    "age": 21,
    "occupation": "Student / Young Professional",
    "monthly_income": 40000,
    "monthly_spending": 23500,
    "savings": 16500,
    "savings_rate": 41, # 41%
    "financial_health_score": 82
}

# Subscores breakdown
HEALTH_SCORE_BREAKDOWN = {
    "overall": 82,
    "savings_rate": 85,
    "spending_control": 78,
    "emergency_fund": 72,
    "goal_progress": 88,
    "financial_consistency": 86
}

# Simulated transactions
TRANSACTIONS = [
    {
        "id": "tx_001",
        "description": "Salary Credit - SBI Corp",
        "amount": 40000,
        "type": "income",
        "category": "Salary",
        "date": "2026-08-01T10:00:00",
        "merchant": "SBI Corporation"
    },
    {
        "id": "tx_002",
        "description": "Swiggy - Dinner Order",
        "amount": 450,
        "type": "expense",
        "category": "Food",
        "date": "2026-08-02T20:15:00",
        "merchant": "Swiggy"
    },
    {
        "id": "tx_003",
        "description": "Amazon - Wireless Mouse",
        "amount": 1299,
        "type": "expense",
        "category": "Shopping",
        "date": "2026-08-03T14:30:00",
        "merchant": "Amazon India"
    },
    {
        "id": "tx_004",
        "description": "Uber - Commute to Office",
        "amount": 320,
        "type": "expense",
        "category": "Travel",
        "date": "2026-08-04T09:00:00",
        "merchant": "Uber"
    },
    {
        "id": "tx_005",
        "description": "BESCOM Electricity Bill",
        "amount": 1450,
        "type": "expense",
        "category": "Bills",
        "date": "2026-08-05T11:00:00",
        "merchant": "BESCOM"
    },
    {
        "id": "tx_006",
        "description": "Netflix Subscription",
        "amount": 649,
        "type": "expense",
        "category": "Entertainment",
        "date": "2026-08-05T08:00:00",
        "merchant": "Netflix India"
    },
    {
        "id": "tx_007",
        "description": "Reliance Smart - Groceries",
        "amount": 2350,
        "type": "expense",
        "category": "Food",
        "date": "2026-08-06T18:45:00",
        "merchant": "Reliance Retail"
    },
    {
        "id": "tx_008",
        "description": "Zomato - Weekend Lunch",
        "amount": 850,
        "type": "expense",
        "category": "Food",
        "date": "2026-08-08T13:30:00",
        "merchant": "Zomato"
    },
    {
        "id": "tx_009",
        "description": "H&M - Clothing Items",
        "amount": 2499,
        "type": "expense",
        "category": "Shopping",
        "date": "2026-08-09T16:00:00",
        "merchant": "H&M Store"
    },
    {
        "id": "tx_010",
        "description": "Namma Metro Recharge",
        "amount": 500,
        "type": "expense",
        "category": "Travel",
        "date": "2026-08-10T08:30:00",
        "merchant": "BMRCL"
    },
    {
        "id": "tx_011",
        "description": "Spotify Premium",
        "amount": 119,
        "type": "expense",
        "category": "Entertainment",
        "date": "2026-08-10T12:00:00",
        "merchant": "Spotify"
    },
    {
        "id": "tx_012",
        "description": "Jio Fiber Internet Bill",
        "amount": 825,
        "type": "expense",
        "category": "Bills",
        "date": "2026-08-11T10:00:00",
        "merchant": "Jio"
    },
    {
        "id": "tx_013",
        "description": "Starbucks - Coffee & Cake",
        "amount": 520,
        "type": "expense",
        "category": "Food",
        "date": "2026-08-11T16:15:00",
        "merchant": "Starbucks"
    },
    {
        "id": "tx_014",
        "description": "Uber - Weekend Outing",
        "amount": 280,
        "type": "expense",
        "category": "Travel",
        "date": "2026-08-12T19:30:00",
        "merchant": "Uber"
    },
    {
        "id": "tx_015",
        "description": "BookMyShow - Movie Tickets",
        "amount": 750,
        "type": "expense",
        "category": "Entertainment",
        "date": "2026-08-12T21:00:00",
        "merchant": "BookMyShow"
    },
    {
        "id": "tx_016",
        "description": "Apollo Pharmacy - Medicines",
        "amount": 620,
        "type": "expense",
        "category": "Bills",
        "date": "2026-08-13T10:30:00",
        "merchant": "Apollo Pharmacy"
    },
    {
        "id": "tx_017",
        "description": "Myntra - Shoes Purchase",
        "amount": 3200,
        "type": "expense",
        "category": "Shopping",
        "date": "2026-08-13T15:00:00",
        "merchant": "Myntra"
    },
    {
        "id": "tx_018",
        "description": "Swiggy Instamart - Snacks",
        "amount": 580,
        "type": "expense",
        "category": "Food",
        "date": "2026-08-14T11:45:00",
        "merchant": "Swiggy Instamart"
    },
    {
        "id": "tx_019",
        "description": "Ola Cabs - Commute",
        "amount": 310,
        "type": "expense",
        "category": "Travel",
        "date": "2026-08-14T17:30:00",
        "merchant": "Ola"
    },
    {
        "id": "tx_020",
        "description": "Interest Credit - SBI Savings Account",
        "amount": 850,
        "type": "income",
        "category": "Other",
        "date": "2026-08-14T23:59:00",
        "merchant": "State Bank of India"
    }
]

# Goals details
GOALS = [
    {
        "id": "goal_001",
        "name": "Travel Fund",
        "category": "Travel",
        "target_amount": 60000,
        "current_savings": 35000,
        "target_date": "2026-12-31",
        "recommended_contribution": 5000
    },
    {
        "id": "goal_002",
        "name": "Emergency Fund",
        "category": "Emergency Fund",
        "target_amount": 100000,
        "current_savings": 30000,
        "target_date": "2027-06-30",
        "recommended_contribution": 7000
    },
    {
        "id": "goal_003",
        "name": "New Laptop",
        "category": "Laptop",
        "target_amount": 70000,
        "current_savings": 20000,
        "target_date": "2026-11-30",
        "recommended_contribution": 16500
    }
]

# Proactive Notifications
NOTIFICATIONS = [
    {
        "id": "notif_001",
        "type": "alert",
        "title": "Spending Alert",
        "message": "Dining expenses are 18% higher than your monthly average.",
        "timestamp": "2026-08-14T10:00:00",
        "read": False
    },
    {
        "id": "notif_002",
        "type": "reminder",
        "title": "Goal Reminder",
        "message": "You're ₹25,000 away from your travel goal.",
        "timestamp": "2026-08-13T12:00:00",
        "read": False
    },
    {
        "id": "notif_003",
        "type": "savings",
        "title": "Savings Opportunity",
        "message": "You could save approximately ₹1,800 this month by reducing discretionary spending on dining.",
        "timestamp": "2026-08-12T09:30:00",
        "read": False
    },
    {
        "id": "notif_004",
        "type": "positive",
        "title": "Great Progress!",
        "message": "You saved ₹3,200 more than last month. Keep going!",
        "timestamp": "2026-08-10T15:00:00",
        "read": True
    }
]
