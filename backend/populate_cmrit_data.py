import random
from datetime import datetime, timedelta
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from models import Base, MenuItem, MenuSchedule, FoodRecord

# Database setup
DATABASE_URL = "sqlite:///hostel_food.db"
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
db = SessionLocal()

def populate():
    print("Starting CMRIT Data Population...")
    
    # 1. Clear existing data
    print("Clearing old data...")
    db.query(FoodRecord).delete()
    db.query(MenuSchedule).delete()
    db.query(MenuItem).delete()
    db.commit()

    # 2. Define Menu Items (CMRIT Dishes)
    print("Creating Dishes Library...")
    dishes = [
        # Breakfast
        {"name": "Masala Dosa", "meal_type": "breakfast", "cost": 45.0},
        {"name": "Idli Sambar & Vada", "meal_type": "breakfast", "cost": 40.0},
        {"name": "Aloo Paratha", "meal_type": "breakfast", "cost": 50.0},
        {"name": "Puri Sabzi", "meal_type": "breakfast", "cost": 45.0},
        {"name": "Bread Omelette", "meal_type": "breakfast", "cost": 35.0},
        {"name": "Poha", "meal_type": "breakfast", "cost": 30.0},
        {"name": "Uttapam", "meal_type": "breakfast", "cost": 40.0},
        
        # Lunch
        {"name": "Veg Biryani", "meal_type": "lunch", "cost": 80.0},
        {"name": "Curd Rice & Pickle", "meal_type": "lunch", "cost": 40.0},
        {"name": "Sambar Rice & Fryums", "meal_type": "lunch", "cost": 45.0},
        {"name": "Rajma Chawal", "meal_type": "lunch", "cost": 65.0},
        {"name": "Chole Bhature", "meal_type": "lunch", "cost": 75.0},
        {"name": "South Indian Thali", "meal_type": "lunch", "cost": 70.0},
        {"name": "Lemon Rice", "meal_type": "lunch", "cost": 45.0},
        
        # Dinner
        {"name": "Chapati & Paneer Butter Masala", "meal_type": "dinner", "cost": 85.0},
        {"name": "Dal Makhani & Jeera Rice", "meal_type": "dinner", "cost": 60.0},
        {"name": "Egg Curry & Roti", "meal_type": "dinner", "cost": 70.0},
        {"name": "Gobi Manchurian & Fried Rice", "meal_type": "dinner", "cost": 75.0},
        {"name": "Mixed Veg & Paratha", "meal_type": "dinner", "cost": 65.0},
        {"name": "Chicken Curry (Special)", "meal_type": "dinner", "cost": 120.0},
        {"name": "Kadai Veg & Naan", "meal_type": "dinner", "cost": 70.0},
    ]

    item_map = {}
    for d in dishes:
        item = MenuItem(name=d["name"], meal_type=d["meal_type"], cost_per_kg=d["cost"])
        db.add(item)
        db.flush()
        item_map[d["name"]] = item.id

    db.commit()

    # 3. Generate Schedule for Current Month (April 2026)
    print("Generating Monthly Schedule...")
    start_of_month = datetime(2026, 4, 1)
    for day in range(30):
        curr_date = (start_of_month + timedelta(days=day)).strftime("%Y-%m-%d")
        
        # Randomly pick from library for each meal
        b_dish = random.choice([d["name"] for d in dishes if d["meal_type"] == "breakfast"])
        l_dish = random.choice([d["name"] for d in dishes if d["meal_type"] == "lunch"])
        d_dish = random.choice([d["name"] for d in dishes if d["meal_type"] == "dinner"])
        
        db.add(MenuSchedule(date=curr_date, meal_type="breakfast", menu_item_id=item_map[b_dish]))
        db.add(MenuSchedule(date=curr_date, meal_type="lunch", menu_item_id=item_map[l_dish]))
        db.add(MenuSchedule(date=curr_date, meal_type="dinner", menu_item_id=item_map[d_dish]))

    db.commit()

    # 4. Generate Historical Records (Last 6 Months)
    print("Generating 6 months of historical records...")
    end_date = datetime(2026, 4, 30)
    start_date = end_date - timedelta(days=180)
    
    current = start_date
    while current <= end_date:
        date_str = current.strftime("%Y-%m-%d")
        is_weekend = current.weekday() >= 5
        
        # CMRIT Student Base: 800
        # Weekdays: 720-780 students
        # Weekends: 300-450 students
        if is_weekend:
            expected_students = random.randint(300, 450)
        else:
            expected_students = random.randint(720, 780)
            
        # Meals for the day
        for meal in ["breakfast", "lunch", "dinner"]:
            # Pick a dish from the library
            dish_options = [d for d in dishes if d["meal_type"] == meal]
            chosen_dish = random.choice(dish_options)
            
            # Logic for food quantity
            base_kg = expected_students * 0.4
            cooked_kg = round(base_kg * random.uniform(1.05, 1.15), 2)
            
            # Consumption logic
            waste_factor = 0.95 
            if chosen_dish["name"] in ["Poha", "Curd Rice & Pickle", "Mixed Veg & Paratha"]:
                waste_factor = random.uniform(0.75, 0.85) # High waste
            else:
                waste_factor = random.uniform(0.92, 0.98) # Low waste
            
            consumed_kg = round(base_kg * waste_factor, 2)
            consumed_kg = min(consumed_kg, cooked_kg)
            
            wasted_kg = round(cooked_kg - consumed_kg, 2)
            
            db.add(FoodRecord(
                date=date_str,
                meal_type=meal,
                students_present=expected_students,
                food_cooked_kg=cooked_kg,
                food_consumed_kg=consumed_kg,
                food_wasted_kg=wasted_kg, # FIXED: Added the wasted_kg column
                cost_per_kg=chosen_dish["cost"],
                menu_item_id=item_map[chosen_dish["name"]]
            ))
            
        current += timedelta(days=1)

    db.commit()
    print("CMRIT Data Population Complete!")

if __name__ == "__main__":
    populate()
