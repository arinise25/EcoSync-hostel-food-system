from pydantic import BaseModel, Field, validator
from typing import Optional
from datetime import datetime
import re

class FoodRecordCreate(BaseModel):
    date: str = Field(..., description="Date in YYYY-MM-DD format")
    meal_type: str = Field(..., description="Meal type: breakfast, lunch, or dinner")
    students_present: int = Field(..., gt=0, description="Number of students present")
    food_cooked_kg: float = Field(..., gt=0, description="Amount of food cooked in kg")
    food_consumed_kg: float = Field(..., gt=0, description="Amount of food consumed in kg")
    cost_per_kg: Optional[float] = Field(50.0, gt=0, description="Cost per kg of food")
    menu_item_id: Optional[int] = Field(None, description="Optional ID of the specific menu item served")

    @validator('date')
    def validate_date_format(cls, v):
        try:
            datetime.strptime(v, '%Y-%m-%d')
            return v
        except ValueError:
            raise ValueError('Date must be in YYYY-MM-DD format')

    @validator('meal_type')
    def validate_meal_type(cls, v):
        valid_meals = ['breakfast', 'lunch', 'dinner']
        if v.lower() not in valid_meals:
            raise ValueError(f'meal_type must be one of: {", ".join(valid_meals)}')
        return v.lower()

    @validator('food_consumed_kg')
    def validate_consumption(cls, v, values):
        if 'food_cooked_kg' in values and v > values['food_cooked_kg']:
            raise ValueError('food_consumed_kg cannot be greater than food_cooked_kg')
        return v

class FoodRecordRead(BaseModel):
    id: int
    date: str
    meal_type: str
    students_present: int
    food_cooked_kg: float
    food_consumed_kg: float
    food_wasted_kg: float
    cost_per_kg: float
    menu_item_id: Optional[int]

    class Config:
        from_attributes = True


# ─── Menu Item Schemas ───────────────────────────────────────────────────────

class MenuItemCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100, description="Food item name")
    meal_type: str = Field(..., description="Meal type: breakfast, lunch, dinner, or any")
    cost_per_kg: float = Field(..., gt=0, description="Cost per kg for this item")
    description: Optional[str] = Field(None, max_length=255, description="Optional notes")

    @validator('meal_type')
    def validate_meal_type(cls, v):
        valid = ['breakfast', 'lunch', 'dinner', 'any']
        if v.lower() not in valid:
            raise ValueError(f'meal_type must be one of: {", ".join(valid)}')
        return v.lower()

class MenuItemUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    meal_type: Optional[str] = None
    cost_per_kg: Optional[float] = Field(None, gt=0)
    description: Optional[str] = Field(None, max_length=255)
    is_active: Optional[bool] = None

    @validator('meal_type')
    def validate_meal_type(cls, v):
        if v is None:
            return v
        valid = ['breakfast', 'lunch', 'dinner', 'any']
        if v.lower() not in valid:
            raise ValueError(f'meal_type must be one of: {", ".join(valid)}')
        return v.lower()

class MenuItemRead(BaseModel):
    id: int
    name: str
    meal_type: str
    cost_per_kg: float
    description: Optional[str]
    is_active: bool

    class Config:
        from_attributes = True


# ─── Menu Schedule Schemas ───────────────────────────────────────────────────

class MenuScheduleCreate(BaseModel):
    date: str = Field(..., description="Date (YYYY-MM-DD)")
    meal_type: str = Field(..., description="Meal type: breakfast, lunch, or dinner")
    menu_item_id: int = Field(..., description="ID of the menu item")

    @validator('date')
    def validate_date_format(cls, v):
        try:
            datetime.strptime(v, '%Y-%m-%d')
        except ValueError:
            raise ValueError("Incorrect date format, should be YYYY-MM-DD")
        return v

    @validator('meal_type')
    def validate_meal_type(cls, v):
        valid = ['breakfast', 'lunch', 'dinner']
        if v.lower() not in valid:
            raise ValueError(f'meal_type must be one of: {", ".join(valid)}')
        return v.lower()

class MenuScheduleRead(BaseModel):
    id: int
    date: str
    meal_type: str
    menu_item_id: int

    class Config:
        from_attributes = True


class ErrorResponse(BaseModel):
    detail: str
    status_code: int

class HealthResponse(BaseModel):
    status: str
    service: str
    version: str