from typing import List, Dict, Any
from collections import defaultdict

def calculate_waste_percentage(records: List[Dict[str, Any]]) -> float:
    if not records:
        return 0.0
    total_wasted = sum(r['food_wasted_kg'] for r in records)
    total_cooked = sum(r['food_cooked_kg'] for r in records)
    if total_cooked == 0:
        return 0.0
    return (total_wasted / total_cooked) * 100

def calculate_efficiency_score(records: List[Dict[str, Any]]) -> float:
    if not records:
        return 0.0
    total_consumed = sum(r['food_consumed_kg'] for r in records)
    total_cooked = sum(r['food_cooked_kg'] for r in records)
    if total_cooked == 0:
        return 0.0
    return (total_consumed / total_cooked) * 100

def calculate_cost_wasted(records: List[Dict[str, Any]]) -> float:
    return sum(r['food_wasted_kg'] * r['cost_per_kg'] for r in records)

def get_daily_waste_trend(records: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    daily_data = defaultdict(lambda: {'waste_kg': 0.0, 'cooked_kg': 0.0})

    for record in records:
        date = record['date']
        daily_data[date]['waste_kg'] += record['food_wasted_kg']
        daily_data[date]['cooked_kg'] += record['food_cooked_kg']

    trend = []
    for date, data in sorted(daily_data.items()):
        waste_pct = (data['waste_kg'] / data['cooked_kg'] * 100) if data['cooked_kg'] > 0 else 0.0
        trend.append({
            'date': date,
            'waste_kg': round(data['waste_kg'], 2),
            'waste_pct': round(waste_pct, 2)
        })

    return trend

def get_meal_wise_breakdown(records: List[Dict[str, Any]]) -> Dict[str, Dict[str, float]]:
    meal_data = defaultdict(lambda: {'cooked': [], 'consumed': [], 'wasted': []})

    for record in records:
        meal_type = record['meal_type']
        meal_data[meal_type]['cooked'].append(record['food_cooked_kg'])
        meal_data[meal_type]['consumed'].append(record['food_consumed_kg'])
        meal_data[meal_type]['wasted'].append(record['food_wasted_kg'])

    breakdown = {}
    for meal_type, data in meal_data.items():
        avg_cooked = sum(data['cooked']) / len(data['cooked']) if data['cooked'] else 0
        avg_consumed = sum(data['consumed']) / len(data['consumed']) if data['consumed'] else 0
        avg_wasted = sum(data['wasted']) / len(data['wasted']) if data['wasted'] else 0
        waste_pct = (avg_wasted / avg_cooked * 100) if avg_cooked > 0 else 0

        breakdown[meal_type] = {
            'avg_cooked_kg': round(avg_cooked, 2),
            'avg_consumed_kg': round(avg_consumed, 2),
            'avg_wasted_kg': round(avg_wasted, 2),
            'waste_pct': round(waste_pct, 2)
        }

    return breakdown

def calculate_sustainability_score(waste_pct: float, efficiency_score: float, cost_wasted: float) -> int:
    score = 100
    score -= waste_pct * 1.5  # Max penalty 45
    score += max(0, (efficiency_score - 50) * 0.5)
    score -= min(cost_wasted / 1000, 20)
    return max(0, min(100, int(score)))

def calculate_carbon_footprint(records: List[Dict[str, Any]]) -> float:
    """
    Calculates carbon footprint of wasted food.
    Rough estimate: 1 kg of food waste = 2.5 kg CO2e.
    """
    if not records:
        return 0.0
    total_wasted = sum(r.get('food_wasted_kg', 0) for r in records)
    return total_wasted * 2.5

def calculate_projected_savings(records: List[Dict[str, Any]]) -> float:
    """
    Calculates projected savings if waste is reduced to industry optimal (5%).
    """
    if not records:
        return 0.0
    total_cooked = sum(r.get('food_cooked_kg', 0) for r in records)
    total_wasted = sum(r.get('food_wasted_kg', 0) for r in records)
    total_cost_wasted = sum(r.get('food_wasted_kg', 0) * r.get('cost_per_kg', 50) for r in records)
    
    if total_cooked == 0:
        return 0.0
        
    current_waste_pct = total_wasted / total_cooked
    optimal_waste_pct = 0.05
    
    if current_waste_pct <= optimal_waste_pct:
        return 0.0
        
    potential_reduction_pct = (current_waste_pct - optimal_waste_pct) / current_waste_pct
    return total_cost_wasted * potential_reduction_pct