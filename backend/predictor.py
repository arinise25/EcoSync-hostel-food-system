import json
from typing import List, Dict, Any
from datetime import datetime, timedelta
from collections import defaultdict
from ai_engine import GEMINI_AVAILABLE, model

def moving_average(values: List[float], window: int = 3) -> float:
    if not values:
        return 0.0
    if len(values) < window:
        return sum(values) / len(values)
    return sum(values[-window:]) / window

def predict_next_day(records: List[Dict[str, Any]], tomorrow_schedule: Dict[str, str] = None) -> Dict[str, Any]:
    if not records:
        return {}

    # Sort records by date
    sorted_records = sorted(records, key=lambda x: x['date'])
    
    prediction_date = (datetime.now() + timedelta(days=1)).strftime("%Y-%m-%d")

    # If AI is available, use it for smart forecasting
    if GEMINI_AVAILABLE and len(sorted_records) >= 3:
        try:
            # Prepare minimal data string to send to Gemini
            data_context = ""
            for r in sorted_records[-21:]: # send up to last 21 records
                data_context += f"Date: {r['date']}, Meal: {r['meal_type']}, Students: {r['students_present']}, Consumed(kg): {r['food_consumed_kg']}\n"
            
            schedule_context = "No specific menu schedule available."
            if tomorrow_schedule:
                schedule_context = f"Tomorrow's Menu:\n- Breakfast: {tomorrow_schedule.get('breakfast', 'Unknown')}\n- Lunch: {tomorrow_schedule.get('lunch', 'Unknown')}\n- Dinner: {tomorrow_schedule.get('dinner', 'Unknown')}"

            prompt = f"""You are a data-driven food forecasting AI for a hostel.
Based on the historical data below, predict the number of students present and the actual food consumption (in kg) for tomorrow ({prediction_date}) for each meal (breakfast, lunch, dinner).

{schedule_context}

Consider the specific dishes scheduled for tomorrow (if any), historical trends for those dishes, potential day-of-week seasonality (e.g. weekends might have less/more students), and calculate a recommended cooking quantity by adding a 10% buffer to your predicted consumption.

HISTORICAL DATA:
{data_context}

Respond ONLY with valid JSON in the exact structure below, nothing else:
{{
  "meals": {{
    "breakfast": {{
      "predicted_students": <int>,
      "predicted_consumption_kg": <float>,
      "recommended_cooking_kg": <float>
    }},
    "lunch": {{
      "predicted_students": <int>,
      "predicted_consumption_kg": <float>,
      "recommended_cooking_kg": <float>
    }},
    "dinner": {{
      "predicted_students": <int>,
      "predicted_consumption_kg": <float>,
      "recommended_cooking_kg": <float>
    }}
  }}
}}"""
            response = model.generate_content(prompt)
            response_text = response.text.strip()
            
            # Clean up the response if it contains markdown code blocks
            if response_text.startswith("```json"):
                response_text = response_text[7:]
            if response_text.startswith("```"):
                response_text = response_text[3:]
            if response_text.endswith("```"):
                response_text = response_text[:-3]
            
            ai_prediction = json.loads(response_text.strip())
            
            total_recommended = sum(meal['recommended_cooking_kg'] for meal in ai_prediction['meals'].values())
            
            return {
                'prediction_date': prediction_date,
                'meals': ai_prediction['meals'],
                'total_recommended_kg': round(total_recommended, 2)
            }
            
        except Exception as e:
            print(f"Error during AI forecasting, falling back to moving average: {e}")

    # Fallback to Moving Average if AI fails or is not available
    meal_data = defaultdict(lambda: {'consumed': [], 'students': []})

    for record in sorted_records:
        meal_type = record['meal_type']
        meal_data[meal_type]['consumed'].append(record['food_consumed_kg'])
        meal_data[meal_type]['students'].append(record['students_present'])

    meals = {}
    total_recommended_kg = 0.0

    for meal_type in ['breakfast', 'lunch', 'dinner']:
        if meal_type in meal_data:
            consumed_values = meal_data[meal_type]['consumed']
            student_values = meal_data[meal_type]['students']

            predicted_consumption = moving_average(consumed_values, 3)
            predicted_students = int(moving_average(student_values, 3))
            recommended_cooking = predicted_consumption * 1.10

            meals[meal_type] = {
                'predicted_students': predicted_students,
                'predicted_consumption_kg': round(predicted_consumption, 2),
                'recommended_cooking_kg': round(recommended_cooking, 2)
            }
            total_recommended_kg += recommended_cooking

    return {
        'prediction_date': prediction_date,
        'meals': meals,
        'total_recommended_kg': round(total_recommended_kg, 2)
    }