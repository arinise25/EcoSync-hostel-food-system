from fastapi import FastAPI, Depends, HTTPException, status, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field, validator
from typing import Dict, Any, List, Optional
from datetime import datetime, date
import logging
from database import engine, get_db
from models import Base, FoodRecord
from schemas import FoodRecordCreate, FoodRecordRead, MenuItemCreate, MenuItemUpdate, MenuItemRead, MenuScheduleCreate, MenuScheduleRead
from crud import (
    create_record, get_all_records, get_recent_records, create_menu_item, 
    get_menu_items, get_menu_item, update_menu_item, delete_menu_item, 
    get_avg_cost_for_meal, set_menu_schedule, get_menu_schedule, get_scheduled_item,
    get_most_wasted_dishes
)
from analytics import (
    calculate_waste_percentage, calculate_efficiency_score, calculate_cost_wasted, 
    get_daily_waste_trend, get_meal_wise_breakdown, calculate_sustainability_score,
    calculate_carbon_footprint, calculate_projected_savings
)
from predictor import predict_next_day
from ai_engine import generate_ai_insights, generate_ai_chat_response

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Hostel Food Optimization System",
    description="AI-powered food management system for student hostels",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS with specific origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # Specific frontend URLs
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["*"],
)

@app.post("/records", response_model=FoodRecordRead, status_code=status.HTTP_201_CREATED)
def create_food_record(record: FoodRecordCreate, db: Session = Depends(get_db)):
    """Create a new food record with validation."""
    try:
        logger.info(f"Creating food record for date: {record.date}, meal: {record.meal_type}")
        return create_record(db, record)
    except ValueError as e:
        logger.error(f"Validation error creating record: {e}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error creating food record: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create food record"
        )

@app.get("/records", response_model=List[FoodRecordRead])
def read_records(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Maximum number of records to return"),
    db: Session = Depends(get_db)
):
    """Retrieve all food records with pagination."""
    try:
        logger.info(f"Fetching records with skip={skip}, limit={limit}")
        records = get_all_records(db)
        return records[skip:skip + limit]
    except Exception as e:
        logger.error(f"Error fetching records: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch records"
        )

@app.get("/records/recent", response_model=List[FoodRecordRead])
def read_recent_records(
    days: int = Query(7, ge=1, le=365, description="Number of recent days to fetch"),
    db: Session = Depends(get_db)
):
    """Retrieve recent food records within specified days."""
    try:
        logger.info(f"Fetching recent records for {days} days")
        return get_recent_records(db, days)
    except Exception as e:
        logger.error(f"Error fetching recent records: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch recent records"
        )

@app.get("/analytics/summary")
def get_analytics_summary(db: Session = Depends(get_db)):
    """Get comprehensive analytics summary including waste, efficiency, and sustainability metrics."""
    try:
        records = get_all_records(db)

        if not records:
            logger.warning("No records found for analytics summary")
            return {
                'waste_percentage': 0.0,
                'efficiency_score': 0.0,
                'cost_wasted': 0.0,
                'sustainability_score': 0.0,
                'total_records': 0
            }

        records_dicts = [
            {
                'food_wasted_kg': r.food_wasted_kg,
                'food_cooked_kg': r.food_cooked_kg,
                'food_consumed_kg': r.food_consumed_kg,
                'cost_per_kg': r.cost_per_kg
            }
            for r in records
        ]

        waste_pct = calculate_waste_percentage(records_dicts)
        efficiency = calculate_efficiency_score(records_dicts)
        cost_wasted = calculate_cost_wasted(records_dicts)
        sustainability_score = calculate_sustainability_score(waste_pct, efficiency, cost_wasted)
        
        carbon = calculate_carbon_footprint(records_dicts)
        savings = calculate_projected_savings(records_dicts)
        worst_dishes = get_most_wasted_dishes(db, 7) # last 7 days

        logger.info(f"Analytics summary generated: waste={waste_pct:.1f}%, efficiency={efficiency:.1f}%")

        return {
            'waste_percentage': round(waste_pct, 2),
            'efficiency_score': round(efficiency, 2),
            'cost_wasted': round(cost_wasted, 2),
            'sustainability_score': sustainability_score,
            'carbon_footprint_kg': round(carbon, 2),
            'projected_savings': round(savings, 2),
            'total_records': len(records),
            'most_wasted_dishes': worst_dishes
        }
    except Exception as e:
        logger.error(f"Error generating analytics summary: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate analytics summary"
        )

@app.get("/analytics/trends")
def get_analytics_trends(
    days: int = Query(30, ge=1, le=365, description="Number of days for trend analysis"),
    db: Session = Depends(get_db)
):
    """Get daily waste trends over specified time period."""
    try:
        records = get_recent_records(db, days)

        if not records:
            logger.warning(f"No records found for {days} days trend analysis")
            return []

        records_dicts = [
            {
                'date': r.date,
                'food_wasted_kg': r.food_wasted_kg,
                'food_cooked_kg': r.food_cooked_kg
            }
            for r in records
        ]

        trends = get_daily_waste_trend(records_dicts)
        logger.info(f"Trend analysis generated for {len(trends)} days")
        return trends
    except Exception as e:
        logger.error(f"Error generating trends: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate trend analysis"
        )

@app.get("/analytics/meals")
def get_analytics_meals(db: Session = Depends(get_db)):
    """Get meal-wise breakdown of food consumption and waste."""
    try:
        records = get_all_records(db)

        if not records:
            logger.warning("No records found for meal breakdown")
            return {}

        records_dicts = [
            {
                'meal_type': r.meal_type,
                'food_cooked_kg': r.food_cooked_kg,
                'food_consumed_kg': r.food_consumed_kg,
                'food_wasted_kg': r.food_wasted_kg
            }
            for r in records
        ]

        meal_breakdown = get_meal_wise_breakdown(records_dicts)
        logger.info("Meal breakdown generated successfully")
        return meal_breakdown
    except Exception as e:
        logger.error(f"Error generating meal breakdown: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate meal breakdown"
        )

@app.get("/predictions/tomorrow")
def get_tomorrow_prediction(db: Session = Depends(get_db)):
    """Get AI-powered predictions for tomorrow's food requirements."""
    try:
        records = get_all_records(db)

        if not records:
            logger.warning("No records found for predictions")
            return {
                'prediction_date': str(date.today()),
                'total_recommended_kg': 0.0,
                'meals': {
                    'breakfast': {'predicted_students': 0, 'predicted_consumption_kg': 0.0, 'recommended_cooking_kg': 0.0},
                    'lunch': {'predicted_students': 0, 'predicted_consumption_kg': 0.0, 'recommended_cooking_kg': 0.0},
                    'dinner': {'predicted_students': 0, 'predicted_consumption_kg': 0.0, 'recommended_cooking_kg': 0.0}
                },
                'confidence': 'low',
                'message': 'Insufficient data for accurate predictions'
            }

        records_dicts = [
            {
                'date': r.date,
                'meal_type': r.meal_type,
                'food_consumed_kg': r.food_consumed_kg,
                'students_present': r.students_present
            }
            for r in records
        ]

        from datetime import datetime, timedelta
        tomorrow_date = (datetime.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        schedule = get_menu_schedule(db)
        tomorrow_schedule = {}
        for s in schedule:
            if s.date == tomorrow_date:
                item = get_menu_item(db, s.menu_item_id)
                if item:
                    tomorrow_schedule[s.meal_type] = item.name

        prediction = predict_next_day(records_dicts, tomorrow_schedule)
        logger.info(f"Prediction generated for {prediction.get('prediction_date', 'tomorrow')}")
        return prediction
    except Exception as e:
        logger.error(f"Error generating prediction: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate predictions"
        )

class ChatRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=500, description="User question for AI assistant")

    @validator('question')
    def validate_question(cls, v):
        if not v.strip():
            raise ValueError('Question cannot be empty')
        return v.strip()

@app.get("/ai/insights")
def get_ai_insights(db: Session = Depends(get_db)):
    """Generate AI-powered insights and recommendations based on current data."""
    try:
        records = get_all_records(db)

        if not records:
            logger.warning("No records found for AI insights")
            return {
                'strategic_overview': 'Operation is currently in cold-start mode with no historical data.',
                'overall_assessment': 'No data available for analysis',
                'key_insights': ['Start adding food records to get AI insights'],
                'recommendations': [],
                'waste_diagnosis': 'Insufficient data',
                'sustainability_tip': 'Begin tracking food consumption to enable AI analysis'
            }

        # Get analytics summary
        records_dicts = [
            {
                'food_wasted_kg': r.food_wasted_kg,
                'food_cooked_kg': r.food_cooked_kg,
                'food_consumed_kg': r.food_consumed_kg,
                'cost_per_kg': r.cost_per_kg
            }
            for r in records
        ]
        waste_pct = calculate_waste_percentage(records_dicts)
        efficiency = calculate_efficiency_score(records_dicts)
        cost_wasted = calculate_cost_wasted(records_dicts)
        sustainability_score = calculate_sustainability_score(waste_pct, efficiency, cost_wasted)
        projected_savings = calculate_projected_savings(records_dicts)
        worst_dishes = get_most_wasted_dishes(db, 7)

        analytics_summary = {
            'waste_percentage': waste_pct,
            'efficiency_score': efficiency,
            'cost_wasted': cost_wasted,
            'sustainability_score': sustainability_score,
            'projected_savings': projected_savings,
            'most_wasted_dishes': worst_dishes
        }

        # Get prediction
        prediction_records_dicts = [
            {
                'date': r.date,
                'meal_type': r.meal_type,
                'food_consumed_kg': r.food_consumed_kg,
                'students_present': r.students_present
            }
            for r in records
        ]
        prediction = predict_next_day(prediction_records_dicts)

        # Get meal breakdown
        meal_records_dicts = [
            {
                'meal_type': r.meal_type,
                'food_cooked_kg': r.food_cooked_kg,
                'food_consumed_kg': r.food_consumed_kg,
                'food_wasted_kg': r.food_wasted_kg
            }
            for r in records
        ]
        meal_breakdown = get_meal_wise_breakdown(meal_records_dicts)

        # Generate AI insights
        ai_insights = generate_ai_insights(analytics_summary, prediction, meal_breakdown)
        logger.info("AI insights generated successfully")
        return ai_insights
    except Exception as e:
        logger.error(f"Error generating AI insights: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate AI insights"
        )

@app.post("/ai/chat")
def chat_with_ai(request: ChatRequest, db: Session = Depends(get_db)):
    """Chat with AI assistant about food management data."""
    try:
        records = get_all_records(db)

        # Get analytics summary for context
        records_dicts = [
            {
                'food_wasted_kg': r.food_wasted_kg,
                'food_cooked_kg': r.food_cooked_kg,
                'food_consumed_kg': r.food_consumed_kg,
                'cost_per_kg': r.cost_per_kg
            }
            for r in records
        ]
        waste_pct = calculate_waste_percentage(records_dicts)
        efficiency = calculate_efficiency_score(records_dicts)
        cost_wasted = calculate_cost_wasted(records_dicts)

        # Get meal breakdown for context
        meal_records_dicts = [
            {
                'meal_type': r.meal_type,
                'food_cooked_kg': r.food_cooked_kg,
                'food_consumed_kg': r.food_consumed_kg,
                'food_wasted_kg': r.food_wasted_kg
            }
            for r in records
        ]
        meal_breakdown = get_meal_wise_breakdown(meal_records_dicts)

        context = {
            'analytics_summary': {
                'waste_percentage': waste_pct,
                'efficiency_score': efficiency,
                'cost_wasted': cost_wasted
            },
            'meal_breakdown': meal_breakdown
        }

        answer = generate_ai_chat_response(request.question, context)
        logger.info(f"AI chat response generated for question: {request.question[:50]}...")
        return {"answer": answer}
    except Exception as e:
        logger.error(f"Error in AI chat: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to process chat request"
        )

@app.get("/health")
def health_check():
    """Health check endpoint for monitoring."""
    return {
        "status": "healthy",
        "service": "Hostel Food Optimization System",
        "version": "2.0.0"
    }


# ─── Menu Management Routes ───────────────────────────────────────────────────

@app.get("/menu", response_model=List[MenuItemRead])
def list_menu_items(
    meal_type: Optional[str] = Query(None, description="Filter by meal type"),
    active_only: bool = Query(True, description="Only return active items"),
    db: Session = Depends(get_db)
):
    """List all menu items, optionally filtered by meal type."""
    return get_menu_items(db, meal_type=meal_type, active_only=active_only)

@app.post("/menu", response_model=MenuItemRead, status_code=status.HTTP_201_CREATED)
def add_menu_item(item: MenuItemCreate, db: Session = Depends(get_db)):
    """Create a new menu item."""
    try:
        return create_menu_item(db, item)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        logger.error(f"Error creating menu item: {e}")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to create menu item")

@app.get("/menu/cost/{meal_type}")
def get_meal_cost(
    meal_type: str,
    db: Session = Depends(get_db)
):
    """Get average cost per kg for a given meal type from active menu items."""
    valid = ['breakfast', 'lunch', 'dinner', 'any']
    if meal_type not in valid:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"meal_type must be one of: {valid}")
    avg = get_avg_cost_for_meal(db, meal_type)
    return {"meal_type": meal_type, "avg_cost_per_kg": avg}

@app.get("/menu/{item_id}", response_model=MenuItemRead)
def get_menu_item_by_id(item_id: int, db: Session = Depends(get_db)):
    """Get a specific menu item by ID."""
    item = get_menu_item(db, item_id)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Menu item not found")
    return item

@app.put("/menu/{item_id}", response_model=MenuItemRead)
def update_menu_item_by_id(item_id: int, updates: MenuItemUpdate, db: Session = Depends(get_db)):
    """Update a menu item."""
    item = update_menu_item(db, item_id, updates)
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Menu item not found")
    return item

@app.delete("/menu/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_menu_item_by_id(item_id: int, db: Session = Depends(get_db)):
    """Delete a menu item permanently."""
    success = delete_menu_item(db, item_id)
    if not success:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Menu item not found")


# ─── Menu Schedule Routes ────────────────────────────────────────────────────

@app.get("/schedule", response_model=List[MenuScheduleRead])
def list_schedule(db: Session = Depends(get_db)):
    """Get the full weekly menu schedule."""
    return get_menu_schedule(db)

@app.post("/schedule", status_code=status.HTTP_200_OK)
def update_schedule(schedule: MenuScheduleCreate, db: Session = Depends(get_db)):
    """Update a specific date and meal slot in the monthly schedule."""
    item = get_menu_item(db, schedule.menu_item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
    
    set_menu_schedule(db, schedule.date, schedule.meal_type, schedule.menu_item_id)
    return {"detail": "Schedule updated successfully"}

@app.get("/schedule/today/{meal_type}")
def get_todays_scheduled_item(meal_type: str, db: Session = Depends(get_db)):
    """Get the specific menu item scheduled for today's meal type."""
    from datetime import datetime
    today = datetime.now().strftime('%Y-%m-%d')
    
    item = get_scheduled_item(db, today, meal_type)
    if not item:
        raise HTTPException(status_code=404, detail="No specific item scheduled for this meal today")
    
    return item

from fastapi import UploadFile, File
import csv
import io

@app.post("/schedule/upload")
async def upload_schedule_csv(file: UploadFile = File(...), db: Session = Depends(get_db)):
    """
    Upload a CSV with columns: Date, Breakfast, Lunch, Dinner
    It will auto-create missing MenuItems and assign them to the Schedule.
    """
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files are supported")
    
    try:
        contents = await file.read()
        decoded = contents.decode('utf-8')
        reader = csv.DictReader(io.StringIO(decoded))
        
        created_items = 0
        scheduled_slots = 0
        
        for row in reader:
            date_str = row.get('Date', '').strip()
            if not date_str:
                continue
                
            meals = {
                'breakfast': row.get('Breakfast', '').strip(),
                'lunch': row.get('Lunch', '').strip(),
                'dinner': row.get('Dinner', '').strip()
            }
            
            for meal_type, dish_name in meals.items():
                if not dish_name:
                    continue
                    
                # 1. Find or create the Menu Item
                existing_item = db.query(MenuItem).filter(MenuItem.name == dish_name).first()
                if not existing_item:
                    item_schema = MenuItemCreate(name=dish_name, meal_type=meal_type, cost_per_kg=50.0)
                    existing_item = create_menu_item(db, item_schema)
                    created_items += 1
                
                # 2. Schedule it
                set_menu_schedule(db, date_str, meal_type, existing_item.id)
                scheduled_slots += 1
            
        return {"detail": f"Successfully processed CSV. Created {created_items} new items and scheduled {scheduled_slots} meals."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing CSV: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)