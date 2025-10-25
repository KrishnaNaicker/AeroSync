"""
Flask Backend for Airline AI Scheduler
Main application file with API endpoints
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from models import Flight, CargoLoad, RescheduleLog, Session, init_db
from ai_logic import AirlineAI
from datetime import datetime
import json

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# Initialize AI system
ai_system = AirlineAI()

# Initialize database
init_db()

# ROOT ROUTE - THIS WAS MISSING!
@app.route('/', methods=['GET'])
def root():
    """Root endpoint"""
    return jsonify({
        'status': 'healthy',
        'message': 'Airline AI Scheduler API is running',
        'timestamp': datetime.utcnow().isoformat(),
        'endpoints': {
            'health': '/api/health',
            'add_flight': '/api/add_flight',
            'get_flights': '/api/get_flights',
            'optimize_cargo': '/api/optimize_cargo',
            'reschedule_flight': '/api/reschedule_flight',
            'aircraft_types': '/api/aircraft_types',
            'airports': '/api/airports',
            'cargo_loads': '/api/get_cargo_loads',
            'reschedule_logs': '/api/get_reschedule_logs'
        }
    })

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'message': 'Airline AI Scheduler API is running',
        'timestamp': datetime.utcnow().isoformat()
    })

@app.route('/api/add_flight', methods=['POST'])
def add_flight():
    """Add a new flight with AI scheduling suggestions"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['flight_number', 'origin', 'destination', 'departure_time', 'arrival_time', 'aircraft_type']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        # Get existing flights for conflict checking
        session = Session()
        existing_flights = [flight.to_dict() for flight in session.query(Flight).all()]
        
        # Get AI suggestions
        ai_suggestions = ai_system.suggest_flight_schedule(data, existing_flights)
        
        # Create new flight
        new_flight = Flight(
            flight_number=data['flight_number'],
            origin=data['origin'],
            destination=data['destination'],
            departure_time=datetime.fromisoformat(data['departure_time'].replace('Z', '+00:00')),
            arrival_time=datetime.fromisoformat(data['arrival_time'].replace('Z', '+00:00')),
            aircraft_type=data['aircraft_type']
        )
        
        session.add(new_flight)
        session.commit()
        
        # Return response with AI suggestions
        response = {
            'status': 'success',
            'flight_id': new_flight.id,
            'message': 'Flight added successfully',
            'ai_suggestions': ai_suggestions,
            'flight_data': new_flight.to_dict()
        }
        
        session.close()
        return jsonify(response), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/get_flights', methods=['GET'])
def get_flights():
    """Get all flights"""
    try:
        session = Session()
        flights = session.query(Flight).order_by(Flight.departure_time).all()
        
        flights_data = [flight.to_dict() for flight in flights]
        
        session.close()
        return jsonify({
            'status': 'success',
            'flights': flights_data,
            'count': len(flights_data)
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/optimize_cargo', methods=['POST'])
def optimize_cargo():
    """Optimize cargo load distribution"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['aircraft_type', 'total_weight', 'cargo_type']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        # Get AI optimization
        optimization_result = ai_system.optimize_cargo_load(
            data['aircraft_type'],
            float(data['total_weight']),
            data['cargo_type']
        )
        
        # Save cargo load record
        session = Session()
        cargo_load = CargoLoad(
            flight_id=data.get('flight_id', 0),
            aircraft_type=data['aircraft_type'],
            total_weight=float(data['total_weight']),
            cargo_type=data['cargo_type'],
            optimized_distribution=json.dumps(optimization_result.get('distribution', {}))
        )
        
        session.add(cargo_load)
        session.commit()
        
        # Add cargo load ID to response
        optimization_result['cargo_load_id'] = cargo_load.id
        
        session.close()
        return jsonify(optimization_result)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/reschedule_flight', methods=['POST'])
def reschedule_flight():
    """Reschedule a flight with AI suggestions"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['flight_id', 'reason']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        session = Session()
        
        # Get the flight to reschedule
        flight = session.query(Flight).filter(Flight.id == data['flight_id']).first()
        if not flight:
            session.close()
            return jsonify({'error': 'Flight not found'}), 404
        
        # Get all flights for conflict checking
        all_flights = [f.to_dict() for f in session.query(Flight).all()]
        current_schedule = flight.to_dict()
        
        # Get AI rescheduling suggestions
        reschedule_suggestions = ai_system.suggest_reschedule(
            data['flight_id'],
            data['reason'],
            current_schedule,
            all_flights
        )
        
        # Update flight if new time is provided
        if 'new_departure_time' in data:
            new_departure = datetime.fromisoformat(data['new_departure_time'].replace('Z', '+00:00'))
            original_departure = flight.departure_time
            
            # Calculate new arrival time (maintain flight duration)
            flight_duration = flight.arrival_time - flight.departure_time
            new_arrival = new_departure + flight_duration
            
            flight.departure_time = new_departure
            flight.arrival_time = new_arrival
            flight.status = 'rescheduled'
            
            session.commit()
            
            # Log the reschedule
            reschedule_log = RescheduleLog(
                flight_id=data['flight_id'],
                original_departure=original_departure,
                new_departure=new_departure,
                reason=data['reason'],
                ai_suggestion=json.dumps(reschedule_suggestions)
            )
            session.add(reschedule_log)
            session.commit()
        
        response = {
            'status': 'success',
            'message': 'Flight rescheduling analysis complete',
            'ai_suggestions': reschedule_suggestions,
            'updated_flight': flight.to_dict() if 'new_departure_time' in data else None
        }
        
        session.close()
        return jsonify(response)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/get_cargo_loads', methods=['GET'])
def get_cargo_loads():
    """Get all cargo load optimizations"""
    try:
        session = Session()
        cargo_loads = session.query(CargoLoad).order_by(CargoLoad.created_at.desc()).all()
        
        loads_data = []
        for load in cargo_loads:
            load_dict = load.to_dict()
            # Parse the JSON string to object for frontend
            try:
                load_dict['optimized_distribution'] = json.loads(load_dict['optimized_distribution'])
            except:
                load_dict['optimized_distribution'] = {}
            loads_data.append(load_dict)
        
        session.close()
        return jsonify({
            'status': 'success',
            'cargo_loads': loads_data,
            'count': len(loads_data)
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/get_reschedule_logs', methods=['GET'])
def get_reschedule_logs():
    """Get all reschedule logs"""
    try:
        session = Session()
        logs = session.query(RescheduleLog).order_by(RescheduleLog.created_at.desc()).all()
        
        logs_data = []
        for log in logs:
            log_dict = log.to_dict()
            # Parse the JSON string to object for frontend
            try:
                log_dict['ai_suggestion'] = json.loads(log_dict['ai_suggestion'])
            except:
                log_dict['ai_suggestion'] = {}
            logs_data.append(log_dict)
        
        session.close()
        return jsonify({
            'status': 'success',
            'reschedule_logs': logs_data,
            'count': len(logs_data)
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/aircraft_types', methods=['GET'])
def get_aircraft_types():
    """Get available aircraft types"""
    return jsonify({
        'status': 'success',
        'aircraft_types': list(ai_system.aircraft_capacities.keys())
    })

@app.route('/api/airports', methods=['GET'])
def get_airports():
    """Get available airports"""
    return jsonify({
        'status': 'success',
        'airports': list(ai_system.airports.keys())
    })

if __name__ == '__main__':
    print("=" * 60)
    print("Starting Airline AI Scheduler Backend...")
    print("=" * 60)
    print("\nAPI Endpoints:")
    print("  GET  /                      - API Info")
    print("  GET  /api/health            - Health Check")
    print("  POST /api/add_flight        - Add new flight")
    print("  GET  /api/get_flights       - Get all flights")
    print("  POST /api/optimize_cargo    - Optimize cargo load")
    print("  POST /api/reschedule_flight - Reschedule flight")
    print("  GET  /api/get_cargo_loads   - Get cargo loads")
    print("  GET  /api/get_reschedule_logs - Get reschedule logs")
    print("  GET  /api/aircraft_types    - Get aircraft types")
    print("  GET  /api/airports          - Get available airports")
    print("\n" + "=" * 60)
    print(f"Server running at: http://localhost:5000")
    print("=" * 60 + "\n")
    app.run(debug=True, host='0.0.0.0', port=5000)