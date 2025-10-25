from sqlalchemy import create_engine, Column, Integer, String, DateTime, Float, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime

# Database setup
engine = create_engine('sqlite:///database.db', echo=False)
Base = declarative_base()
Session = sessionmaker(bind=engine)

class Flight(Base):
    """Flight model for storing flight information"""
    __tablename__ = 'flights'
    
    id = Column(Integer, primary_key=True)
    flight_number = Column(String(10), nullable=False)
    origin = Column(String(50), nullable=False)
    destination = Column(String(50), nullable=False)
    departure_time = Column(DateTime, nullable=False)
    arrival_time = Column(DateTime, nullable=False)
    aircraft_type = Column(String(20), nullable=False)
    status = Column(String(20), default='scheduled')  # scheduled, delayed, cancelled
    created_at = Column(DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        """Convert flight object to dictionary for JSON serialization"""
        return {
            'id': self.id,
            'flight_number': self.flight_number,
            'origin': self.origin,
            'destination': self.destination,
            'departure_time': self.departure_time.isoformat(),
            'arrival_time': self.arrival_time.isoformat(),
            'aircraft_type': self.aircraft_type,
            'status': self.status,
            'created_at': self.created_at.isoformat()
        }

class CargoLoad(Base):
    """Cargo load model for storing cargo optimization data"""
    __tablename__ = 'cargo_loads'
    
    id = Column(Integer, primary_key=True)
    flight_id = Column(Integer, nullable=False)
    aircraft_type = Column(String(20), nullable=False)
    total_weight = Column(Float, nullable=False)
    cargo_type = Column(String(20), nullable=False)  # perishable, non-perishable
    optimized_distribution = Column(Text, nullable=False)  # JSON string
    created_at = Column(DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        """Convert cargo load object to dictionary"""
        return {
            'id': self.id,
            'flight_id': self.flight_id,
            'aircraft_type': self.aircraft_type,
            'total_weight': self.total_weight,
            'cargo_type': self.cargo_type,
            'optimized_distribution': self.optimized_distribution,
            'created_at': self.created_at.isoformat()
        }

class RescheduleLog(Base):
    """Reschedule log model for tracking flight rescheduling"""
    __tablename__ = 'reschedule_logs'
    
    id = Column(Integer, primary_key=True)
    flight_id = Column(Integer, nullable=False)
    original_departure = Column(DateTime, nullable=False)
    new_departure = Column(DateTime, nullable=False)
    reason = Column(String(100), nullable=False)
    ai_suggestion = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        """Convert reschedule log object to dictionary"""
        return {
            'id': self.id,
            'flight_id': self.flight_id,
            'original_departure': self.original_departure.isoformat(),
            'new_departure': self.new_departure.isoformat(),
            'reason': self.reason,
            'ai_suggestion': self.ai_suggestion,
            'created_at': self.created_at.isoformat()
        }

# Create all tables
def init_db():
    """Initialize database with all tables"""
    Base.metadata.create_all(engine)
    print("Database initialized successfully!")

if __name__ == "__main__":
    init_db()