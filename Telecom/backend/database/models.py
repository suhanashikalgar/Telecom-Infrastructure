import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from backend.database.db import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String, default="NETWORK_PLANNER") # ADMIN, NETWORK_PLANNER, SITE_ACQUISITION, NOC_OPERATOR, O&M_ENGINEER, ENERGY_MANAGER
    is_active = Column(Boolean, default=True)

class Site(Base):
    __tablename__ = "sites"
    site_id = Column(String, primary_key=True, index=True)
    name = Column(String)
    city = Column(String, index=True)
    state = Column(String)
    region = Column(String, index=True)
    latitude = Column(Float)
    longitude = Column(Float)
    elevation_m = Column(Float)
    terrain_type = Column(String)
    population_density = Column(Float)
    commercial_zone = Column(Boolean, default=False)
    land_ownership = Column(String, default="UNKNOWN") # GOVERNMENT, PRIVATE, PSU, MUNICIPAL, UNKNOWN
    site_feasibility = Column(String, default="PASS") # PASS, CONDITIONAL, FAIL
    overall_score = Column(Float, default=85.0)

    towers = relationship("Tower", back_populates="site")

class Tower(Base):
    __tablename__ = "towers"
    tower_id = Column(String, primary_key=True, index=True)
    site_id = Column(String, ForeignKey("sites.site_id"))
    tower_height_m = Column(Float)
    tower_type = Column(String) # GROUND_BASED_TOWER, ROOFTOP_TOWER, SMALL_CELL, MICRO_BTS
    existing_technology = Column(String) # 5G, 4G LTE, 3G
    antenna_count_4g = Column(Integer, default=4)
    antenna_height_m = Column(Float)
    backhaul_type = Column(String) # FIBER, MICROWAVE, SATELLITE
    backhaul_capacity_gbps = Column(Float)
    power_source_primary = Column(String)
    power_source_backup = Column(String)
    battery_capacity_hours = Column(Float)
    solar_panel_capacity_kw = Column(Float)
    generator_capacity_kva = Column(Float)
    site_accessibility = Column(String)
    monthly_lease_cost_inr = Column(Float)
    installation_year = Column(Integer)
    last_upgrade_date = Column(String)
    planned_5g_ready = Column(Boolean, default=True)
    fiber_connectivity = Column(Boolean, default=True)
    space_for_new_antennas = Column(Boolean, default=True)
    structural_capacity_5g = Column(Boolean, default=True)
    power_capacity_5g = Column(Boolean, default=True)
    
    # Asset Health & Failure metrics
    health_score = Column(Float, default=90.0)
    failure_probability = Column(Float, default=0.05)
    failure_risk_level = Column(String, default="LOW") # P1_CRITICAL, P2_HIGH, P3_MEDIUM, P4_LOW
    status = Column(String, default="ACTIVE") # ACTIVE, CONGESTED, MAINTENANCE

    site = relationship("Site", back_populates="towers")
    equipment = relationship("Equipment", back_populates="tower")

class Equipment(Base):
    __tablename__ = "equipment"
    asset_id = Column(String, primary_key=True, index=True)
    tower_id = Column(String, ForeignKey("towers.tower_id"))
    asset_type = Column(String) # BTS, RRU, BBU, BATTERY, DG, SOLAR, COOLING, ROUTER, ANTENNA
    manufacturer = Column(String)
    model = Column(String)
    installation_date = Column(String)
    health_score = Column(Float, default=95.0)
    status = Column(String, default="OPERATIONAL")
    last_maintenance = Column(String)
    next_maintenance = Column(String)
    failure_probability = Column(Float, default=0.02)

    tower = relationship("Tower", back_populates="equipment")

class LandParcel(Base):
    __tablename__ = "land_parcels"
    parcel_id = Column(String, primary_key=True, index=True)
    city = Column(String, index=True)
    region = Column(String)
    latitude = Column(Float)
    longitude = Column(Float)
    area_sqm = Column(Float)
    ownership_type = Column(String) # GOVERNMENT, PRIVATE, PSU, MUNICIPAL, UNKNOWN
    government_department = Column(String, nullable=True)
    land_use = Column(String)
    zoning = Column(String)
    lease_status = Column(String) # AVAILABLE, LEASED, PENDING
    access_road = Column(Boolean, default=True)
    electricity_available = Column(Boolean, default=True)
    fiber_available = Column(Boolean, default=True)
    flood_risk = Column(String, default="LOW")
    site_acquisition_score = Column(Float, default=80.0)
    land_feasibility_score = Column(Float, default=85.0)

class FailurePrediction(Base):
    __tablename__ = "failure_predictions"
    id = Column(Integer, primary_key=True, index=True)
    tower_id = Column(String, index=True)
    predicted_at = Column(DateTime, default=datetime.datetime.utcnow)
    failure_probability = Column(Float)
    risk_level = Column(String) # P1_CRITICAL, P2_HIGH, P3_MEDIUM, P4_LOW
    likely_component = Column(String)
    risk_factors = Column(Text) # JSON string of SHAP risk factors
    recommended_action = Column(Text)
    priority = Column(String)

class MaintenanceWorkOrder(Base):
    __tablename__ = "maintenance_work_orders"
    work_order_id = Column(String, primary_key=True, index=True)
    tower_id = Column(String, index=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    priority = Column(String) # P1_CRITICAL, P2_HIGH, P3_MEDIUM, P4_LOW
    problem = Column(String)
    likely_cause = Column(String)
    recommended_action = Column(Text)
    required_material = Column(String)
    required_skill = Column(String)
    estimated_cost_usd = Column(Float)
    estimated_downtime_hours = Column(Float)
    status = Column(String, default="PENDING_APPROVAL") # PENDING_APPROVAL, APPROVED, COMPLETED

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    request_id = Column(String)
    user_role = Column(String)
    model_version = Column(String)
    data_mode = Column(String) # REAL, DEMO
    action = Column(String)
    rag_sources = Column(Text)
    human_decision = Column(String) # APPROVED, REJECTED, MODIFIED
