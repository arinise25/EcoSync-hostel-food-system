from sqlalchemy import Column, Integer, String, Float, Boolean
from database import Base

class FoodRecord(Base):
    __tablename__ = "food_records"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    date = Column(String, index=True)  # Format: YYYY-MM-DD
    meal_type = Column(String, index=True)  # "breakfast" | "lunch" | "dinner"
    students_present = Column(Integer)
    food_cooked_kg = Column(Float)
    food_consumed_kg = Column(Float)
    food_wasted_kg = Column(Float)
    cost_per_kg = Column(Float, default=50.0)
    menu_item_id = Column(Integer, index=True, nullable=True) # Link to exact dish


class MenuItem(Base):
    __tablename__ = "menu_items"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    name = Column(String, index=True)           # e.g. "Dal Rice", "Chapati Sabzi"
    meal_type = Column(String, index=True)      # "breakfast" | "lunch" | "dinner" | "any"
    cost_per_kg = Column(Float, default=50.0)   # Standard cost per kg for this item
    description = Column(String, nullable=True) # Optional notes
    is_active = Column(Boolean, default=True)   # Soft delete / toggle


class MenuSchedule(Base):
    __tablename__ = "menu_schedules"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    date = Column(String, index=True)           # "YYYY-MM-DD"
    meal_type = Column(String, index=True)      # "breakfast" | "lunch" | "dinner"
    menu_item_id = Column(Integer)              # Link to MenuItem