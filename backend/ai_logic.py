"""
AI Logic Module for Airline Scheduling and Cargo Optimization
Contains rule-based logic and heuristics for intelligent decision making
"""

from datetime import datetime, timedelta
import json
import random

class AirlineAI:
    """Main AI class containing all rule-based logic for airline operations"""
    
    def __init__(self):
        # Aircraft capacity data (in kg)
        self.aircraft_capacities = {
            'Boeing 737': {'max_weight': 70000, 'sections': 3},
            'Airbus A320': {'max_weight': 75000, 'sections': 3},
            'Boeing 777': {'max_weight': 150000, 'sections': 4},
            'Airbus A350': {'max_weight': 140000, 'sections': 4}
        }
        
        # Airport codes and time zones (simplified)
        self.airports = {
            'JFK': {'timezone': 'EST', 'runways': 4},
            'LAX': {'timezone': 'PST', 'runways': 4},
            'ORD': {'timezone': 'CST', 'runways': 8},
            'DFW': {'timezone': 'CST', 'runways': 7},
            'ATL': {'timezone': 'EST', 'runways': 5},
            'LHR': {'timezone': 'GMT', 'runways': 2},
            'CDG': {'timezone': 'CET', 'runways': 4}
        }
    
    def suggest_flight_schedule(self, flight_data, existing_flights):
        """
        AI logic for suggesting optimal flight scheduling
        Args:
            flight_data: dict with flight_number, origin, destination, departure_time, arrival_time
            existing_flights: list of existing flight objects
        Returns:
            dict with AI suggestions and recommendations
        """
        suggestions = {
            'status': 'success',
            'recommendations': [],
            'warnings': [],
            'optimal_time': None
        }
        
        # Check for conflicts with existing flights
        conflicts = self._check_schedule_conflicts(flight_data, existing_flights)
        if conflicts:
            suggestions['warnings'].extend(conflicts)
            # Suggest alternative times
            alt_times = self._suggest_alternative_times(flight_data, existing_flights)
            suggestions['optimal_time'] = alt_times
        
        # Check airport capacity
        origin_capacity = self._check_airport_capacity(flight_data['origin'], flight_data['departure_time'], existing_flights)
        if origin_capacity['busy']:
            suggestions['warnings'].append(f"High traffic at {flight_data['origin']} during departure time")
        
        # Suggest optimal routing
        routing_suggestion = self._suggest_optimal_routing(flight_data)
        suggestions['recommendations'].append(routing_suggestion)
        
        # Weather considerations (simplified)
        weather_advice = self._check_weather_patterns(flight_data)
        if weather_advice:
            suggestions['recommendations'].append(weather_advice)
        
        return suggestions
    
    def optimize_cargo_load(self, aircraft_type, total_weight, cargo_type):
        """
        AI logic for cargo load optimization
        Args:
            aircraft_type: string aircraft model
            total_weight: float total cargo weight in kg
            cargo_type: string 'perishable' or 'non-perishable'
        Returns:
            dict with optimized cargo distribution
        """
        if aircraft_type not in self.aircraft_capacities:
            return {'error': 'Unknown aircraft type'}
        
        capacity = self.aircraft_capacities[aircraft_type]
        max_weight = capacity['max_weight']
        sections = capacity['sections']
        
        # Check if weight exceeds capacity
        if total_weight > max_weight:
            return {
                'error': f'Cargo weight ({total_weight}kg) exceeds aircraft capacity ({max_weight}kg)',
                'suggestion': f'Reduce cargo by {total_weight - max_weight}kg or use larger aircraft'
            }
        
        # Calculate optimal distribution
        distribution = self._calculate_cargo_distribution(total_weight, sections, cargo_type)
        
        # Generate AI recommendations
        recommendations = self._generate_cargo_recommendations(distribution, cargo_type)
        
        return {
            'status': 'success',
            'aircraft_type': aircraft_type,
            'total_weight': total_weight,
            'max_capacity': max_weight,
            'utilization_percentage': round((total_weight / max_weight) * 100, 2),
            'distribution': distribution,
            'recommendations': recommendations
        }
    
    def suggest_reschedule(self, flight_id, reason, current_schedule, all_flights):
        """
        AI logic for suggesting flight rescheduling
        Args:
            flight_id: int flight ID to reschedule
            reason: string reason for rescheduling
            current_schedule: dict current flight schedule
            all_flights: list of all flights
        Returns:
            dict with rescheduling suggestions
        """
        suggestions = {
            'status': 'success',
            'original_time': current_schedule['departure_time'],
            'suggested_times': [],
            'reason_analysis': {},
            'impact_assessment': {}
        }
        
        # Analyze delay reason and suggest appropriate time buffers
        time_buffer = self._calculate_delay_buffer(reason)
        suggestions['reason_analysis'] = {
            'reason': reason,
            'estimated_delay': time_buffer,
            'severity': self._assess_delay_severity(reason)
        }
        
        # Find available time slots
        available_slots = self._find_available_slots(
            current_schedule, 
            all_flights, 
            time_buffer
        )
        suggestions['suggested_times'] = available_slots
        
        # Assess impact on other flights
        impact = self._assess_reschedule_impact(current_schedule, available_slots, all_flights)
        suggestions['impact_assessment'] = impact
        
        return suggestions
    
    def _check_schedule_conflicts(self, flight_data, existing_flights):
        """Check for scheduling conflicts with existing flights"""
        conflicts = []
        new_departure = datetime.fromisoformat(flight_data['departure_time'].replace('Z', '+00:00'))
        new_arrival = datetime.fromisoformat(flight_data['arrival_time'].replace('Z', '+00:00'))
        
        for flight in existing_flights:
            existing_departure = datetime.fromisoformat(flight['departure_time'].replace('Z', '+00:00'))
            existing_arrival = datetime.fromisoformat(flight['arrival_time'].replace('Z', '+00:00'))
            
            # Check for gate conflicts (same origin/destination at similar times)
            if (flight_data['origin'] == flight['origin'] and 
                abs((new_departure - existing_departure).total_seconds()) < 3600):  # 1 hour buffer
                conflicts.append(f"Gate conflict with flight {flight['flight_number']} at {flight_data['origin']}")
            
            if (flight_data['destination'] == flight['destination'] and 
                abs((new_arrival - existing_arrival).total_seconds()) < 3600):
                conflicts.append(f"Gate conflict with flight {flight['flight_number']} at {flight_data['destination']}")
        
        return conflicts
    
    def _suggest_alternative_times(self, flight_data, existing_flights):
        """Suggest alternative departure times to avoid conflicts"""
        original_time = datetime.fromisoformat(flight_data['departure_time'].replace('Z', '+00:00'))
        alternatives = []
        
        # Suggest times 2, 4, and 6 hours later
        for hours in [2, 4, 6]:
            alt_time = original_time + timedelta(hours=hours)
            # Check if this time has fewer conflicts
            conflicts = self._check_schedule_conflicts({
                **flight_data,
                'departure_time': alt_time.isoformat(),
                'arrival_time': (alt_time + timedelta(hours=3)).isoformat()  # Assume 3-hour flight
            }, existing_flights)
            
            if len(conflicts) == 0:
                alternatives.append({
                    'time': alt_time.isoformat(),
                    'confidence': 'high',
                    'reason': 'No conflicts detected'
                })
        
        return alternatives[:3]  # Return top 3 alternatives
    
    def _check_airport_capacity(self, airport, time, existing_flights):
        """Check airport capacity and traffic levels"""
        # Simplified capacity check
        time_obj = datetime.fromisoformat(time.replace('Z', '+00:00'))
        hour = time_obj.hour
        
        # Peak hours (6-9 AM, 5-8 PM)
        is_peak = (6 <= hour <= 9) or (17 <= hour <= 20)
        
        # Count flights at same airport within 2-hour window
        nearby_flights = 0
        for flight in existing_flights:
            flight_time = datetime.fromisoformat(flight['departure_time'].replace('Z', '+00:00'))
            if (flight['origin'] == airport and 
                abs((time_obj - flight_time).total_seconds()) < 7200):  # 2 hours
                nearby_flights += 1
        
        return {
            'busy': is_peak or nearby_flights > 3,
            'peak_hours': is_peak,
            'nearby_flights': nearby_flights
        }
    
    def _suggest_optimal_routing(self, flight_data):
        """Suggest optimal routing based on origin and destination"""
        origin = flight_data['origin']
        destination = flight_data['destination']
        
        # Simple routing suggestions based on airport pairs
        routing_rules = {
            ('JFK', 'LAX'): 'Consider direct route for efficiency',
            ('JFK', 'LHR'): 'Optimal for transatlantic operations',
            ('LAX', 'CDG'): 'Check for weather patterns over Atlantic'
        }
        
        route_key = (origin, destination)
        if route_key in routing_rules:
            return f"Routing suggestion: {routing_rules[route_key]}"
        
        return "Standard routing recommended"
    
    def _check_weather_patterns(self, flight_data):
        """Check weather patterns and provide recommendations"""
        # Simplified weather logic
        month = datetime.fromisoformat(flight_data['departure_time'].replace('Z', '+00:00')).month
        
        weather_patterns = {
            12: "Winter weather advisory - consider de-icing time",
            1: "Winter weather advisory - consider de-icing time",
            2: "Winter weather advisory - consider de-icing time",
            6: "Summer thunderstorm season - monitor weather closely",
            7: "Summer thunderstorm season - monitor weather closely",
            8: "Summer thunderstorm season - monitor weather closely"
        }
        
        if month in weather_patterns:
            return f"Weather advisory: {weather_patterns[month]}"
        
        return None
    
    def _calculate_cargo_distribution(self, total_weight, sections, cargo_type):
        """Calculate optimal cargo distribution across aircraft sections"""
        weight_per_section = total_weight / sections
        distribution = {}
        
        for i in range(sections):
            section_name = f"Section {i+1}"
            # Adjust weight based on cargo type and section
            if cargo_type == 'perishable':
                # Perishable cargo should be distributed more evenly
                base_weight = weight_per_section
                if i == 0:  # Front section gets slightly less
                    base_weight *= 0.9
            else:
                # Non-perishable can be more flexible
                base_weight = weight_per_section
                if i == sections - 1:  # Rear section can handle more
                    base_weight *= 1.1
            
            distribution[section_name] = {
                'weight': round(base_weight, 2),
                'percentage': round((base_weight / total_weight) * 100, 2),
                'max_capacity': round(base_weight * 1.5, 2)  # 50% buffer
            }
        
        return distribution
    
    def _generate_cargo_recommendations(self, distribution, cargo_type):
        """Generate AI recommendations for cargo loading"""
        recommendations = []
        
        if cargo_type == 'perishable':
            recommendations.append("Load perishable cargo in temperature-controlled sections")
            recommendations.append("Ensure proper ventilation for fresh produce")
            recommendations.append("Consider loading sequence to minimize handling time")
        else:
            recommendations.append("Heavy items should be loaded in rear sections")
            recommendations.append("Ensure proper weight distribution for fuel efficiency")
            recommendations.append("Check cargo securing requirements")
        
        # Check for weight imbalance
        weights = [section['weight'] for section in distribution.values()]
        max_weight = max(weights)
        min_weight = min(weights)
        
        if max_weight - min_weight > max_weight * 0.3:  # 30% difference
            recommendations.append("⚠️ Weight distribution imbalance detected - consider redistributing cargo")
        
        return recommendations
    
    def _calculate_delay_buffer(self, reason):
        """Calculate appropriate delay buffer based on reason"""
        delay_buffers = {
            'weather': 120,  # 2 hours
            'maintenance': 180,  # 3 hours
            'crew delay': 60,  # 1 hour
            'air traffic': 90,  # 1.5 hours
            'security': 30,  # 30 minutes
            'passenger delay': 45  # 45 minutes
        }
        
        return delay_buffers.get(reason.lower(), 60)  # Default 1 hour
    
    def _assess_delay_severity(self, reason):
        """Assess the severity of the delay reason"""
        severity_levels = {
            'weather': 'high',
            'maintenance': 'high',
            'crew delay': 'medium',
            'air traffic': 'medium',
            'security': 'low',
            'passenger delay': 'low'
        }
        
        return severity_levels.get(reason.lower(), 'medium')
    
    def _find_available_slots(self, current_schedule, all_flights, time_buffer):
        """Find available time slots for rescheduling"""
        original_time = datetime.fromisoformat(current_schedule['departure_time'].replace('Z', '+00:00'))
        suggested_times = []
        
        # Generate time slots with buffer
        for hours in [time_buffer/60, time_buffer/60 + 2, time_buffer/60 + 4]:
            new_time = original_time + timedelta(hours=hours)
            
            # Check if this slot is available
            conflicts = self._check_schedule_conflicts({
                **current_schedule,
                'departure_time': new_time.isoformat(),
                'arrival_time': (new_time + timedelta(hours=3)).isoformat()
            }, all_flights)
            
            if len(conflicts) == 0:
                suggested_times.append({
                    'time': new_time.isoformat(),
                    'confidence': 'high' if hours <= time_buffer/60 + 2 else 'medium',
                    'reason': f'Available slot {hours:.1f} hours after original time'
                })
        
        return suggested_times[:3]  # Return top 3 suggestions
    
    def _assess_reschedule_impact(self, current_schedule, suggested_times, all_flights):
        """
        Assess impact of rescheduling on other operations
        FIXED: Changed from accessing all_flights[flight_id] to using current_schedule
        """
        impact = {
            'passenger_impact': 'medium',
            'crew_impact': 'low',
            'gate_impact': 'low',
            'connection_impact': 'high'
        }
        
        # Simplified impact assessment
        if len(suggested_times) > 0:
            try:
                # Use current_schedule instead of trying to access all_flights by ID
                original_time = datetime.fromisoformat(current_schedule['departure_time'].replace('Z', '+00:00'))
                suggested_time = datetime.fromisoformat(suggested_times[0]['time'].replace('Z', '+00:00'))
                
                delay_hours = (suggested_time - original_time).total_seconds() / 3600
                
                if delay_hours > 4:
                    impact['passenger_impact'] = 'high'
                    impact['connection_impact'] = 'critical'
                elif delay_hours > 2:
                    impact['passenger_impact'] = 'medium'
                    impact['connection_impact'] = 'high'
                else:
                    impact['passenger_impact'] = 'low'
                    impact['connection_impact'] = 'medium'
            except (KeyError, ValueError, IndexError) as e:
                # If there's any error, return default impact assessment
                print(f"Error calculating impact: {e}")
        
        return impact