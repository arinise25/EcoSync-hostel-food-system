# 🏆 EcoSync - Operational Synchronization Engine

> **Predict. Reduce. Sustain.** An AI-powered command center designed to eliminate institutional food waste by synchronizing kitchen production with actual student demand.
> *Developed for the CodeRush Hackathon.*

EcoSync is not just a tracker—it's an **Operational Synchronization Engine**. It bridges the gap between what is cooked and what is actually consumed, using AI to predict future demand and adjust procurement in real-time.

## ✨ Features

- 🎯 **Predictive Batching**: 3-day moving average predictions anticipating attendance and required resources for tomorrow.
- 🤖 **Strategic AI Insights**: Google Gemini 2.0 Flash identifies specific leakage points (e.g., "High waste on South Indian Breakfasts") and recommends actionable adjustments.
- 📊 **Real-time Analytics**: Track operational efficiency, cost leakage, and ESG metrics instantly.
- 🎨 **High-Performance UI**: Custom-built design system with dynamic mesh lighting, glassmorphism, scroll reveals, and high-contrast dark/light modes.
- 📤 **Data Integration**: Designed to integrate with scheduled menus and actual consumption logs.

## 🛠 The Tech Stack

### **Frontend (The Command Center)**
*   **Core**: React 19 (Modern, Concurrent Rendering)
*   **Build Tool**: Vite (Lightning-fast HMR)
*   **Styling**: Vanilla CSS with a **Dynamic Token System** (Glassmorphism, High-Performance Mesh Lighting, Whip Animations)
*   **Data Visualization**: Recharts (Interactive SVG-based charts)
*   **Icons**: Lucide-React
*   **Interaction**: Custom Intersection Observer (Scroll Reveal)

### **Backend (The Logic Engine)**
*   **Framework**: FastAPI (Asynchronous Python, high-performance API)
*   **Database**: SQLite (SQLAlchemy ORM) - easily scalable to PostgreSQL
*   **Intelligence**: Google Gemini 2.0 Flash AI
*   **Validation**: Pydantic v2 for strict data validation

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 18+
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd hostel-food-system
```

### 2. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env

# Get your Gemini API key from: https://aistudio.google.com/apikey
# Edit .env and add your API key

# Seed the database with sample data
python seed.py

# Start the backend server
uvicorn main:app --reload
```
The backend will run on `http://localhost:8000`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```
The frontend will run on `http://localhost:5173`

## 📖 The Framework

### 1. Predict
EcoSync uses historical consumption trends, mapped against scheduled menus, to anticipate student attendance and determine precise batch sizes for upcoming meals.

### 2. Reduce
By providing kitchen staff and procurement officers with real-time "Strategic Adjustments" (e.g., "Reduce Tuesday Dinner batch size by 15%"), the system addresses overproduction *before* the first plate is served.

### 3. Sustain
Generates verified ESG (Environmental, Social, and Governance) sustainability metrics and calculates accurate cost-recovery reports to demonstrate ROI.

## 🧮 AI Engine Details
The core AI performs **Delta Analysis**. It looks at the variance (the "Delta") between planned production and actual consumption across different meal types and specific resources. The proprietary prompting layer transforms these raw metrics into targeted, easily-digestible action items for facility managers.

## 📝 Project Structure

```
hostel-food-system/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── models.py            # SQLAlchemy models
│   ├── ai_engine.py         # Gemini AI integration
│   ├── predictor.py         # Moving average predictions
│   └── seed.py              # Sample data generator
├── frontend/
│   ├── src/
│   │   ├── components/      # Modular React components
│   │   ├── pages/           # Dashboard views
│   │   └── index.css        # Dynamic token system & styling
│   └── package.json         # Dependencies
├── data/
│   ├── sample_menu.csv      # Sample menu data
│   └── sample_monthly_menu.csv # Sample monthly schedule
├── .gitignore               # Ignored files (venv, .env, etc.)
├── LICENSE                  # MIT License
├── CONTRIBUTING.md          # Contribution guidelines
└── README.md                # This file
```

## 🤝 Contributing
EcoSync is an MVP designed for high-volume dining facilities. Contributions to expand prediction models or integrate with biometric attendance systems are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments
- **Google Gemini API** for Generative Intelligence.
- **FastAPI** for high-performance backend infrastructure.
- **React 19** for modern concurrent UI capabilities.
- **CMRIT College** for operational data context.