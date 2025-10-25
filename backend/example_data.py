"""
Example data seeding script for Airline AI Scheduler
Run this script to populate the database with sample data
"""

from models import Flight, CargoLoad, RescheduleLog, Session, init_db
from datetime import datetime, timedelta
import json

def seed_example_data():
    """Seed the database with example flight and cargo data"""
    session = Session()
    
    try:
        # Clear existing data
        session.query(RescheduleLog).delete()
        session.query(CargoLoad).delete()
        session.query(Flight).delete()
        session.commit()
        
        # Create example flights
        example_flights = [
            {
                'flight_number': 'AA101',
                'origin': 'JFK',
                'destination': 'LAX',
                'departure_time': datetime.now() + timedelta(hours=2),
                'arrival_time': datetime.now() + timedelta(hours=5),
                'aircraft_type': 'Boeing 737',
                'status': 'scheduled'
            },
            {
                'flight_number': 'UA202',
                'origin': 'LAX',
                'destination': 'ORD',
                'departure_time': datetime.now() + timedelta(hours=4),
                'arrival_time': datetime.now() + timedelta(hours=7),
                'aircraft_type': 'Airbus A320',
                'status': 'scheduled'
            },
            {
                'flight_number': 'DL303',
                'origin': 'ORD',
                'destination': 'ATL',
                'departure_time': datetime.now() + timedelta(hours=6),
                'arrival_time': datetime.now() + timedelta(hours=8),
                'aircraft_type': 'Boeing 777',
                'status': 'delayed'
            },
            {
                'flight_number': 'BA404',
                'origin': 'JFK',
                'destination': 'LHR',
                'departure_time': datetime.now() + timedelta(hours=8),
                'arrival_time': datetime.now() + timedelta(hours=16),
                'aircraft_type': 'Airbus A350',
                'status': 'scheduled'
            },
            {
                'flight_number': 'AF505',
                'origin': 'CDG',
                'destination': 'JFK',
                'departure_time': datetime.now() + timedelta(hours=10),
                'arrival_time': datetime.now() + timedelta(hours=18),
                'aircraft_type': 'Boeing 777',
                'status': 'scheduled'
            }
        ]
        
        flights = []
        for flight_data in example_flights:
            flight = Flight(**flight_data)
            session.add(flight)
            flights.append(flight)
        
        session.commit()
        print(f"Created {len(flights)} example flights")
        
        # Create example cargo loads
        example_cargo = [
            {
                'flight_id': flights[0].id,
                'aircraft_type': 'Boeing 737',
                'total_weight': 45000.0,
                'cargo_type': 'perishable',
                'optimized_distribution': json.dumps({
                    'Section 1': {'weight': 14000, 'percentage': 31.1, 'max_capacity': 21000},
                    'Section 2': {'weight': 15500, 'percentage': 34.4, 'max_capacity': 23250},
                    'Section 3': {'weight': 15500, 'percentage': 34.4, 'max_capacity': 23250}
                })
            },
            {
                'flight_id': flights[1].id,
                'aircraft_type': 'Airbus A320',
                'total_weight': 60000.0,
                'cargo_type': 'non-perishable',
                'optimized_distribution': json.dumps({
                    'Section 1': {'weight': 19000, 'percentage': 31.7, 'max_capacity': 28500},
                    'Section 2': {'weight': 20500, 'percentage': 34.2, 'max_capacity': 30750},
                    'Section 3': {'weight': 20500, 'percentage': 34.2, 'max_capacity': 30750}
                })
            }
        ]
        
        for cargo_data in example_cargo:
            cargo = CargoLoad(**cargo_data)
            session.add(cargo)
        
        session.commit()
        print("Created example cargo loads")
        
        # Create example reschedule log
        reschedule_log = RescheduleLog(
            flight_id=flights[2].id,
            original_departure=flights[2].departure_time,
            new_departure=flights[2].departure_time + timedelta(hours=2),
            reason='weather',
            ai_suggestion=json.dumps({
                'reason_analysis': {
                    'reason': 'weather',
                    'estimated_delay': 120,
                    'severity': 'high'
                },
                'suggested_times': [
                    {
                        'time': (flights[2].departure_time + timedelta(hours=2)).isoformat(),
                        'confidence': 'high',
                        'reason': 'Weather clearance expected'
                    }
                ],
                'impact_assessment': {
                    'passenger_impact': 'medium',
                    'crew_impact': 'low',
                    'gate_impact': 'low',
                    'connection_impact': 'high'
                }
            })
        )
        session.add(reschedule_log)
        session.commit()
        print("Created example reschedule log")
        
        print("\nExample data seeded successfully!")
        print("Summary:")
        print(f"  - {len(flights)} flights created")
        print(f"  - {len(example_cargo)} cargo loads created")
        print(f"  - 1 reschedule log created")
        
    except Exception as e:
        print(f"Error seeding data: {e}")
        session.rollback()
    finally:
        session.close()

if __name__ == "__main__":
    print("Seeding example data...")
    init_db()
    seed_example_data()