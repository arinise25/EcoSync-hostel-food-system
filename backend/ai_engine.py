import os
import json
from typing import Dict, Any, List
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if GEMINI_API_KEY and GEMINI_API_KEY != "your_gemini_api_key_here":
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel("gemini-2.0-flash")
    GEMINI_AVAILABLE = True
else:
    GEMINI_AVAILABLE = False
    print("Warning: Gemini API key not configured. AI features will use fallback responses.")

def generate_ai_insights(analytics_summary: Dict[str, Any], prediction: Dict[str, Any], meal_breakdown: Dict[str, Dict[str, float]]) -> Dict[str, Any]:
    if not GEMINI_AVAILABLE:
        return get_fallback_insights(analytics_summary, prediction, meal_breakdown)

    try:
        waste_pct = analytics_summary.get('waste_percentage', 0)
        efficiency = analytics_summary.get('efficiency_score', 0)
        cost = analytics_summary.get('cost_wasted', 0)
        score = analytics_summary.get('sustainability_score', 0)
        savings = analytics_summary.get('projected_savings', 0)
        worst_dishes = analytics_summary.get('most_wasted_dishes', [])

        breakfast_waste = meal_breakdown.get('breakfast', {}).get('waste_pct', 0)
        lunch_waste = meal_breakdown.get('lunch', {}).get('waste_pct', 0)
        dinner_waste = meal_breakdown.get('dinner', {}).get('waste_pct', 0)

        total_kg = prediction.get('total_recommended_kg', 0)

        prompt = f"""You are a Food Operations Strategy Expert for CMRIT College Hostel. 
Analyze the following deep analytics and provide a strategic assessment. 
Be critical, data-driven, and provide specific actionable intelligence.

ANALYTICS OVERVIEW:
- Total Waste: {waste_pct:.1f}% (Hostel Goal: <10%)
- Efficiency Index: {efficiency:.1f}/100
- Financial Drain: ₹{cost:,.0f} (Wasted Cost)
- Sustainability Score: {score}/100
- Projected Savings Opportunity: ₹{savings:,.0f} (by optimizing prep)

TOP WASTE OFFENDERS (DISHES):
{json.dumps(worst_dishes, indent=2)}

MEAL PERFORMANCE:
- Breakfast: {breakfast_waste:.1f}% waste
- Lunch: {lunch_waste:.1f}% waste
- Dinner: {dinner_waste:.1f}% waste

TOMORROW'S LOAD PREDICTION:
- AI Recommended Prep: {total_kg:.1f} kg

Respond ONLY in valid JSON with this structure:
{{
  "strategic_overview": "A 4-5 sentence high-level executive summary of the operation's performance and financial leaks.",
  "overall_assessment": "A concise verdict on current efficiency.",
  "key_insights": [
    "A deep insight about specific dishes and their impact",
    "An insight about meal-time patterns (e.g. why lunch is failing)",
    "An insight about financial or sustainability potential"
  ],
  "recommendations": [
    {{"priority": "CRITICAL", "action": "Specific change for the worst performing dish", "impact": "Projected ₹ saving"}},
    {{"priority": "HIGH", "action": "Operational change for meal timing", "impact": "Waste % reduction"}},
    {{"priority": "MEDIUM", "action": "Sustainability initiative", "impact": "Score improvement"}}
  ],
  "waste_diagnosis": "A sophisticated technical explanation of the primary waste driver.",
  "sustainability_tip": "A creative, high-impact tip for carbon footprint reduction."
}}"""

        response = model.generate_content(prompt)
        response_text = response.text.strip()

        if response_text.startswith("```json"):
            response_text = response_text[7:]
        if response_text.startswith("```"):
            response_text = response_text[3:]
        if response_text.endswith("```"):
            response_text = response_text[:-3]
        response_text = response_text.strip()

        return json.loads(response_text)

    except Exception as e:
        print(f"Error generating AI insights: {e}")
        return get_fallback_insights(analytics_summary, prediction, meal_breakdown)

def generate_ai_chat_response(user_question: str, context: Dict[str, Any]) -> str:
    if not GEMINI_AVAILABLE:
        return get_fallback_chat_response(user_question, context)

    try:
        prompt = f"""You are FoodWise AI, a high-level strategic consultant for hostel food management at CMRIT.
Data context: {context}
User question: {user_question}
Provide a detailed, professional, and data-driven response in 3-4 sentences. Focus on ROI and efficiency."""

        response = model.generate_content(prompt)
        return response.text.strip()

    except Exception as e:
        print(f"Error generating AI chat response: {e}")
        return get_fallback_chat_response(user_question, context)

def get_fallback_insights(analytics_summary: Dict[str, Any], prediction: Dict[str, Any], meal_breakdown: Dict[str, Dict[str, float]]) -> Dict[str, Any]:
    waste_pct = analytics_summary.get('waste_percentage', 0)
    worst_dishes = analytics_summary.get('most_wasted_dishes', [])
    worst_dish_name = worst_dishes[0]['name'] if worst_dishes else "various dishes"

    if waste_pct > 25:
        assessment = f"Operational leak detected. Waste is critically high at {waste_pct:.1f}%, primarily driven by over-preparation of {worst_dish_name}."
        diagnosis = "Systemic over-estimation of student attendance coupled with lack of portion control protocols."
        priority = "CRITICAL"
    elif waste_pct > 15:
        assessment = f"Moderate efficiency with significant optimization potential. {worst_dish_name} shows consistent waste patterns."
        diagnosis = "Variable student turnout on specific days is creating a 'buffer waste' that can be eliminated with AI forecasting."
        priority = "HIGH"
    else:
        assessment = "High-performance state achieved. Current waste levels are within the 10% tolerance threshold."
        diagnosis = "Residual waste is primarily due to standard plate waste and unpredictable individual student portions."
        priority = "MEDIUM"

    return {
        "strategic_overview": f"The hostel food operation is currently running at a {analytics_summary.get('efficiency_score', 0):.1f}% efficiency rate. With a monthly cost leak of ₹{analytics_summary.get('cost_wasted', 0):,.0f}, there is a significant opportunity to recover ₹{analytics_summary.get('projected_savings', 0):,.0f} by tightening prep schedules for {worst_dish_name}.",
        "overall_assessment": assessment,
        "key_insights": [
            f"{worst_dish_name.capitalize()} is the primary driver of waste, accounting for a significant portion of the financial drain.",
            f"Meal-wise analysis shows {max(meal_breakdown.items(), key=lambda x: x[1].get('waste_pct', 0))[0] if meal_breakdown else 'certain meals'} have the highest volatility.",
            f"Implementing AI-driven prep for tomorrow ({prediction.get('total_recommended_kg', 0):.1f} kg) could reduce waste by up to 15%."
        ],
        "recommendations": [
            {
                "priority": priority,
                "action": f"Reduce standard batch size for {worst_dish_name} by 20% immediately.",
                "impact": f"Projected savings of ₹{analytics_summary.get('cost_wasted', 0) * 0.2:,.0f}"
            },
            {
                "priority": "HIGH",
                "action": "Integrate real-time student attendance check-ins",
                "impact": "10-15% reduction in 'buffer' cooking"
            },
            {
                "priority": "MEDIUM",
                "action": "Composting initiative for unavoidable plate waste",
                "impact": "Sustainability score increase of 10 points"
            }
        ],
        "waste_diagnosis": diagnosis,
        "sustainability_tip": "Focus on high-waste ingredients in your top offending dishes to reduce the specific carbon footprint of your inventory."
    }

def get_fallback_chat_response(user_question: str, context: Dict[str, Any]) -> str:
    question_lower = user_question.lower()

    if "waste" in question_lower and "meal" in question_lower:
        meal_breakdown = context.get('meal_breakdown', {})
        max_waste_meal = max(meal_breakdown.items(), key=lambda x: x[1].get('waste_pct', 0)) if meal_breakdown else ("unknown", {})
        return f"Based on historical data, {max_waste_meal[0].capitalize()} currently shows the highest waste volatility at {max_waste_meal[1].get('waste_pct', 0):.1f}%. I recommend reducing the safety buffer for this meal slot."

    elif "efficiency" in question_lower:
        efficiency = context.get('analytics_summary', {}).get('efficiency_score', 0)
        return f"The current operational efficiency index is {efficiency:.1f}%. This metric is calculated by comparing actual consumption against prepared volume across all meal types."

    elif "cost" in question_lower:
        cost = context.get('analytics_summary', {}).get('cost_wasted', 0)
        savings = context.get('analytics_summary', {}).get('projected_savings', 0)
        return f"Monthly financial drain from food waste is estimated at ₹{cost:,.0f}. By following my optimization recommendations, we can potentially recover ₹{savings:,.0f} of this loss."

    elif "prediction" in question_lower or "tomorrow" in question_lower:
        prediction = context.get('prediction', {})
        total = prediction.get('total_recommended_kg', 0)
        return f"For tomorrow, my strategic recommendation is to prepare {total:.1f} kg total across all meals. This takes into account the current month's student attendance patterns."

    else:
        return "As your AI consultant, I'm analyzing CMRIT's food data to drive efficiency. Please ask about specific metrics like waste trends, dish performance, or cost optimization."