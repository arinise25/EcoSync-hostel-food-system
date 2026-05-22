from database import engine, SessionLocal
from models import Base, FoodRecord
from datetime import datetime, timedelta
import random

Base.metadata.create_all(bind=engine)

db = SessionLocal()

meal_types = ["breakfast", "lunch", "dinner"]

start_date = datetime.now() - timedelta(days=13)

for day in range(14):
    current_date = start_date + timedelta(days=day)
    date_str = current_date.strftime("%Y-%m-%d")

    for meal_type in meal_types:
        students_present = random.randint(80, 120)
        food_cooked_kg = students_present * random.uniform(0.35, 0.45)
        food_consumed_kg = food_cooked_kg * random.uniform(0.70, 0.90)
        food_wasted_kg = food_cooked_kg - food_consumed_kg
        cost_per_kg = random.uniform(45, 55)

        record = FoodRecord(
            date=date_str,
            meal_type=meal_type,
            students_present=students_present,
            food_cooked_kg=round(food_cooked_kg, 2),
            food_consumed_kg=round(food_consumed_kg, 2),
            food_wasted_kg=round(food_wasted_kg, 2),
            cost_per_kg=round(cost_per_kg, 2)
        )
        db.add(record)

db.commit()
db.close()

print(f"Successfully seeded 42 records (14 days x 3 meals) into the database!")