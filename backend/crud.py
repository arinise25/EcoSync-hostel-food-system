from sqlalchemy.orm import Session
from models import FoodRecord, MenuItem, MenuSchedule
from schemas import FoodRecordCreate, MenuItemCreate, MenuItemUpdate, MenuScheduleCreate
from datetime import datetime, timedelta
from typing import List, Optional

# ─── Food Records ─────────────────────────────────────────────────────────────

def create_record(db: Session, record: FoodRecordCreate) -> FoodRecord:
    food_wasted_kg = record.food_cooked_kg - record.food_consumed_kg
    db_record = FoodRecord(
        date=record.date,
        meal_type=record.meal_type,
        students_present=record.students_present,
        food_cooked_kg=record.food_cooked_kg,
        food_consumed_kg=record.food_consumed_kg,
        food_wasted_kg=food_wasted_kg,
        cost_per_kg=record.cost_per_kg,
        menu_item_id=record.menu_item_id
    )
    db.add(db_record)
    db.commit()
    db.refresh(db_record)
    return db_record

def get_all_records(db: Session) -> List[FoodRecord]:
    return db.query(FoodRecord).all()

def get_recent_records(db: Session, days: int = 7) -> List[FoodRecord]:
    cutoff_date = (datetime.now() - timedelta(days=days)).strftime("%Y-%m-%d")
    return db.query(FoodRecord).filter(FoodRecord.date >= cutoff_date).all()


# ─── Menu Items ───────────────────────────────────────────────────────────────

def create_menu_item(db: Session, item: MenuItemCreate) -> MenuItem:
    db_item = MenuItem(
        name=item.name,
        meal_type=item.meal_type,
        cost_per_kg=item.cost_per_kg,
        description=item.description,
        is_active=True,
    )
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item

def get_menu_items(db: Session, meal_type: Optional[str] = None, active_only: bool = True) -> List[MenuItem]:
    query = db.query(MenuItem)
    if active_only:
        query = query.filter(MenuItem.is_active == True)
    if meal_type and meal_type != 'any':
        query = query.filter(
            (MenuItem.meal_type == meal_type) | (MenuItem.meal_type == 'any')
        )
    return query.order_by(MenuItem.meal_type, MenuItem.name).all()

def get_menu_item(db: Session, item_id: int) -> Optional[MenuItem]:
    return db.query(MenuItem).filter(MenuItem.id == item_id).first()

def update_menu_item(db: Session, item_id: int, updates: MenuItemUpdate) -> Optional[MenuItem]:
    db_item = get_menu_item(db, item_id)
    if not db_item:
        return None
    update_data = updates.dict(exclude_unset=True)
    for key, val in update_data.items():
        setattr(db_item, key, val)
    db.commit()
    db.refresh(db_item)
    return db_item

def delete_menu_item(db: Session, item_id: int) -> bool:
    db_item = get_menu_item(db, item_id)
    if not db_item:
        return False
    db.delete(db_item)
    db.commit()
    return True

def get_avg_cost_for_meal(db: Session, meal_type: str) -> Optional[float]:
    """Return average cost_per_kg for active menu items matching a meal type."""
    items = get_menu_items(db, meal_type=meal_type, active_only=True)
    if not items:
        return None
    avg = sum(i.cost_per_kg for i in items) / len(items)
    return round(avg, 2)


# ─── Menu Schedule ────────────────────────────────────────────────────────────

def set_menu_schedule(db: Session, target_date: str, meal_type: str, menu_item_id: int):
    """Sets or updates the menu schedule for a specific date and meal."""
    existing = db.query(MenuSchedule).filter(
        MenuSchedule.date == target_date,
        MenuSchedule.meal_type == meal_type
    ).first()

    if existing:
        existing.menu_item_id = menu_item_id
    else:
        new_schedule = MenuSchedule(
            date=target_date,
            meal_type=meal_type,
            menu_item_id=menu_item_id
        )
        db.add(new_schedule)
    
    db.commit()

def get_menu_schedule(db: Session) -> List[MenuSchedule]:
    """Returns the full weekly schedule."""
    return db.query(MenuSchedule).all()

def get_scheduled_item(db: Session, target_date: str, meal_type: str) -> Optional[MenuItem]:
    """Returns the MenuItem scheduled for a specific date and meal."""
    schedule = db.query(MenuSchedule).filter(
        MenuSchedule.date == target_date,
        MenuSchedule.meal_type == meal_type
    ).first()
    
    if schedule:
        return get_menu_item(db, schedule.menu_item_id)
    return None

def get_most_wasted_dishes(db: Session, days: int = 7) -> List[Dict[str, Any]]:
    """Returns analytics for specific dishes to identify worst offenders."""
    from sqlalchemy import func
    
    cutoff_date = (datetime.now() - timedelta(days=days)).strftime("%Y-%m-%d")
    
    # Query records joined with menu items
    results = db.query(
        MenuItem.name,
        MenuItem.meal_type,
        func.sum(FoodRecord.food_cooked_kg).label('total_cooked'),
        func.sum(FoodRecord.food_wasted_kg).label('total_wasted'),
        func.sum(FoodRecord.food_wasted_kg * FoodRecord.cost_per_kg).label('total_cost_wasted')
    ).join(MenuItem, FoodRecord.menu_item_id == MenuItem.id)\
     .filter(FoodRecord.date >= cutoff_date)\
     .group_by(MenuItem.id)\
     .having(func.sum(FoodRecord.food_cooked_kg) > 0)\
     .order_by(func.sum(FoodRecord.food_wasted_kg).desc())\
     .limit(5).all()
     
    dishes = []
    for r in results:
        waste_pct = (r.total_wasted / r.total_cooked) * 100 if r.total_cooked > 0 else 0
        dishes.append({
            "name": r.name,
            "meal_type": r.meal_type,
            "waste_pct": round(waste_pct, 1),
            "total_wasted_kg": round(r.total_wasted, 1),
            "cost_wasted": round(r.total_cost_wasted, 0)
        })
    return dishes