import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response shape: { waste_percentage: number, efficiency_score: number, cost_wasted: number, sustainability_score: number, total_records: number }
export const getAnalyticsSummary = async () => {
  const response = await api.get('/analytics/summary');
  return response.data;
};

// Response shape: [{ date: string, waste_kg: number, waste_pct: number }, ...]
export const getAnalyticsTrends = async () => {
  const response = await api.get('/analytics/trends');
  return response.data;
};

// Response shape: { breakfast: { waste_kg: number, waste_pct: number }, lunch: { waste_kg: number, waste_pct: number }, dinner: { waste_kg: number, waste_pct: number } }
export const getAnalyticsMeals = async () => {
  const response = await api.get('/analytics/meals');
  return response.data;
};

// Response shape: { prediction_date: string, meals: { breakfast: { predicted_students: number, predicted_consumption_kg: number, recommended_cooking_kg: number }, lunch: {...}, dinner: {...} }, total_recommended_kg: number }
export const getPredictionsTomorrow = async () => {
  const response = await api.get('/predictions/tomorrow');
  return response.data;
};

// ─── AI Insights ─────────────────────────────────────────────────────────────

export const getAIInsights = async () => {
  const res = await api.get('/ai/insights');
  return res.data;
};

export const postAIChat = async (question) => {
  const res = await api.post('/ai/chat', { question });
  return res.data;
};

// ─── Menu Management ────────────────────────────────────────────────────────

export const getMenuItems = async (mealType = null) => {
  const params = mealType ? { meal_type: mealType } : {};
  const res = await api.get('/menu', { params });
  return res.data;
};

export const postMenuItem = async (itemData) => {
  const res = await api.post('/menu', itemData);
  return res.data;
};

export const deleteMenuItem = async (id) => {
  const res = await api.delete(`/menu/${id}`);
  return res.data;
};

export const getMenuCost = async (mealType) => {
  const res = await api.get(`/menu/cost/${mealType}`);
  return res.data;
};

// ─── Menu Schedule ──────────────────────────────────────────────────────────

export const getSchedule = async () => {
  const res = await api.get('/schedule');
  return res.data;
};

export const postSchedule = async (scheduleData) => {
  const res = await api.post('/schedule', scheduleData);
  return res.data;
};

export const getTodayScheduledItem = async (mealType) => {
  const res = await api.get(`/schedule/today/${mealType}`);
  return res.data;
};

export const uploadScheduleCSV = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const res = await api.post('/schedule/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return res.data;
};

// Request shape: { date: string, meal_type: string, students_present: number, food_cooked_kg: number, food_consumed_kg: number, cost_per_kg: number }
// Response shape: { message: string, id: number }
export const postRecord = async (data) => {
  const response = await api.post('/records', data);
  return response.data;
};

export default api;