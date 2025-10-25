# 🚀 Airline AI Scheduler - Setup Guide

## Quick Start

### 1. Backend Setup (Flask)

```bash
# Navigate to backend directory
cd airline-ai-scheduler/backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Initialize database and seed example data
python example_data.py

# Start Flask server
python app.py
```

The backend will be running at `http://localhost:5000`

### 2. Frontend Setup (React)

```bash
# Navigate to frontend directory
cd airline-ai-scheduler/frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be running at `http://localhost:3000`

## 🎯 Features Overview

### 1. Flight Scheduling Assistant
- **AI Conflict Detection**: Automatically detects scheduling conflicts
- **Optimal Routing**: Suggests best routes and timing
- **Weather Considerations**: Provides weather-related recommendations
- **Airport Capacity**: Checks airport traffic levels

### 2. Cargo Load Optimization
- **Weight Distribution**: AI-powered cargo distribution across aircraft sections
- **Capacity Utilization**: Optimizes cargo load efficiency
- **Cargo Type Handling**: Different strategies for perishable vs non-perishable cargo
- **Safety Recommendations**: Ensures proper weight balance

### 3. Delay & Rescheduling Advisor
- **Delay Analysis**: Analyzes delay reasons and severity
- **Alternative Scheduling**: Finds optimal reschedule times
- **Impact Assessment**: Evaluates impact on passengers, crew, and connections
- **Smart Suggestions**: AI-powered rescheduling recommendations

## 🏗️ Architecture

```
airline-ai-scheduler/
├── backend/                 # Flask API Server
│   ├── app.py              # Main Flask application
│   ├── models.py           # Database models (SQLite)
│   ├── ai_logic.py         # AI rules and heuristics
│   ├── example_data.py     # Sample data seeder
│   └── requirements.txt    # Python dependencies
├── frontend/               # React Frontend
│   ├── src/
│   │   ├── pages/          # Feature pages
│   │   ├── components/     # Reusable components
│   │   └── App.js         # Main application
│   └── package.json       # Node dependencies
└── README.md              # Project documentation
```

## 🔧 API Endpoints

| Method | Endpoint | Description |
|--------|---------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/add_flight` | Add new flight with AI suggestions |
| GET | `/api/get_flights` | Get all flights |
| POST | `/api/optimize_cargo` | Optimize cargo load distribution |
| POST | `/api/reschedule_flight` | Reschedule flight with AI analysis |
| GET | `/api/get_cargo_loads` | Get cargo optimization history |
| GET | `/api/get_reschedule_logs` | Get reschedule history |
| GET | `/api/aircraft_types` | Get available aircraft types |
| GET | `/api/airports` | Get available airports |

## 🧠 AI Logic Features

### Flight Scheduling AI
- **Conflict Detection**: Checks for gate and runway conflicts
- **Peak Hour Analysis**: Identifies high-traffic periods
- **Weather Patterns**: Considers seasonal weather impacts
- **Route Optimization**: Suggests efficient flight paths

### Cargo Optimization AI
- **Weight Distribution**: Balances cargo across aircraft sections
- **Capacity Management**: Ensures optimal weight utilization
- **Safety Rules**: Applies aviation safety guidelines
- **Efficiency Optimization**: Maximizes fuel efficiency

### Delay Management AI
- **Reason Analysis**: Categorizes delay types and severity
- **Time Buffer Calculation**: Determines appropriate delay buffers
- **Slot Availability**: Finds optimal reschedule windows
- **Impact Assessment**: Evaluates operational impact

## 🎨 UI Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Airline Theme**: Professional blue color scheme
- **Real-time Updates**: Live data from backend API
- **Interactive Forms**: User-friendly input interfaces
- **Visual Feedback**: Clear status indicators and progress bars
- **Data Tables**: Organized display of flight and cargo data

## 🚀 Getting Started

1. **Clone/Download** the project
2. **Start Backend**: Follow backend setup instructions
3. **Start Frontend**: Follow frontend setup instructions
4. **Open Browser**: Navigate to `http://localhost:3000`
5. **Explore Features**: Try scheduling flights, optimizing cargo, and managing delays

## 📊 Example Data

The system comes with pre-loaded example data:
- 5 sample flights with different statuses
- 2 cargo optimization examples
- 1 reschedule log entry

## 🔍 Troubleshooting

### Backend Issues
- Ensure Python 3.7+ is installed
- Check that all dependencies are installed
- Verify database file is created (`database.db`)

### Frontend Issues
- Ensure Node.js 14+ is installed
- Clear npm cache: `npm cache clean --force`
- Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`

### API Connection Issues
- Verify backend is running on port 5000
- Check CORS settings in Flask app
- Ensure proxy configuration in package.json

## 📝 Development Notes

- **Database**: SQLite for local development
- **AI Logic**: Rule-based system with heuristics
- **Styling**: Tailwind CSS with custom airline theme
- **Icons**: React Icons library
- **HTTP Client**: Axios for API communication

## 🎯 Next Steps

1. **Add More Aircraft Types**: Extend aircraft_capacities in ai_logic.py
2. **Enhance Weather Data**: Integrate real weather API
3. **Add User Authentication**: Implement login/logout system
4. **Export Features**: Add CSV/PDF export capabilities
5. **Real-time Updates**: Implement WebSocket connections
6. **Advanced Analytics**: Add reporting and analytics dashboard
