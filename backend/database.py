import os
import json
import logging
from datetime import datetime
from typing import Optional, Dict, Any

# SQLAlchemy imports
from sqlalchemy import create_engine, Column, String, Integer, Float, DateTime, Text, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("kolam_ai_db")

# ---------------------------------------------------------------------------
# POSTGRESQL / SQLITE CONFIGURATION
# ---------------------------------------------------------------------------
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/kolam_ai")

# Check if postgresql driver is installed, if not fallback to sqlite
try:
    import psycopg2
    engine = create_engine(DATABASE_URL)
    logger.info("Using PostgreSQL Database connection.")
except ImportError:
    # Use SQLite as fallback to ensure the application runs instantly without manual DB setup
    FALLBACK_DB = "sqlite:///./kolam_ai.db"
    engine = create_engine(FALLBACK_DB, connect_args={"check_same_thread": False})
    logger.info(f"psycopg2 not installed. Falling back to SQLite database at {FALLBACK_DB}")

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# ---------------------------------------------------------------------------
# REDIS CACHE CONFIGURATION
# ---------------------------------------------------------------------------
REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
REDIS_PORT = int(os.getenv("REDIS_PORT", 6379))

class RedisCacheManager:
    """Redis caching client with robust in-memory dictionary fallback."""
    def __init__(self):
        self.client = None
        self.fallback_store: Dict[str, str] = {}
        try:
            import redis
            self.client = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, db=0, decode_responses=True)
            self.client.ping()
            logger.info("Connected to Redis Cache Server successfully.")
        except Exception as e:
            logger.warning(f"Redis is unavailable: {e}. Falling back to In-Memory Caching.")
            self.client = None

    def get(self, key: str) -> Optional[Dict[str, Any]]:
        try:
            if self.client:
                data = self.client.get(key)
                return json.loads(data) if data else None
        except Exception as e:
            logger.error(f"Redis GET failed: {e}")
        
        # Fallback to local memory cache
        data = self.fallback_store.get(key)
        return json.loads(data) if data else None

    def set(self, key: str, value: Dict[str, Any], expire_seconds: int = 3600) -> bool:
        serialized = json.dumps(value)
        try:
            if self.client:
                self.client.setex(key, expire_seconds, serialized)
                return True
        except Exception as e:
            logger.error(f"Redis SETEX failed: {e}")
        
        # Fallback to local memory cache
        self.fallback_store[key] = serialized
        return True

    def delete(self, key: str) -> bool:
        try:
            if self.client:
                self.client.delete(key)
                return True
        except Exception as e:
            logger.error(f"Redis DELETE failed: {e}")
        
        if key in self.fallback_store:
            del self.fallback_store[key]
            return True
        return False

cache = RedisCacheManager()

# ---------------------------------------------------------------------------
# DATABASE MODELS
# ---------------------------------------------------------------------------
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(200), nullable=False)
    role = Column(String(20), default="researcher")
    created_at = Column(DateTime, default=datetime.utcnow)

class KolamRecord(Base):
    __tablename__ = "kolam_records"
    id = Column(String(100), primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    category = Column(String(50), nullable=False)
    genome_code = Column(String(100), unique=True, index=True, nullable=False)
    complexity_score = Column(Float, default=5.0)
    complexity_level = Column(String(20), default="Intermediate")
    raw_image_url = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    symmetry = relationship("SymmetryMetrics", back_populates="kolam", uselist=False, cascade="all, delete-orphan")
    topology = relationship("GraphTopology", back_populates="kolam", uselist=False, cascade="all, delete-orphan")
    preprocessed_images = relationship("PreprocessedImageRecord", back_populates="kolam", cascade="all, delete-orphan")
    dot_grid_analysis = relationship("DotGridAnalysisRecord", back_populates="kolam", cascade="all, delete-orphan")
    pattern_detection = relationship("PatternDetectionRecord", back_populates="kolam", cascade="all, delete-orphan")
    classification = relationship("KolamClassificationRecord", back_populates="kolam", uselist=False, cascade="all, delete-orphan")
    graph_analysis = relationship("GraphAnalysisRecord", back_populates="kolam", uselist=False, cascade="all, delete-orphan")
    one_stroke = relationship("OneStrokeRecord", back_populates="kolam", uselist=False, cascade="all, delete-orphan")
    complexity = relationship("ComplexityMetrics", back_populates="kolam", uselist=False, cascade="all, delete-orphan")
    color_palette = relationship("ColorPaletteMetrics", back_populates="kolam", uselist=False, cascade="all, delete-orphan")
    chalk_guide = relationship("ChalkGuideMetrics", back_populates="kolam", uselist=False, cascade="all, delete-orphan")
    genome = relationship("KolamGenomeMetrics", back_populates="kolam", uselist=False, cascade="all, delete-orphan")
    similar_search = relationship("SimilarSearchMetrics", back_populates="kolam", uselist=False, cascade="all, delete-orphan")
    generator = relationship("AiGeneratorMetrics", back_populates="kolam", uselist=False, cascade="all, delete-orphan")
    research_hub = relationship("ResearchHubMetrics", back_populates="kolam", uselist=False, cascade="all, delete-orphan")

class SymmetryMetrics(Base):
    __tablename__ = "symmetry_metrics"
    id = Column(Integer, primary_key=True, index=True)
    kolam_id = Column(String(100), ForeignKey("kolam_records.id", ondelete="CASCADE"), unique=True)
    symmetry_type = Column(String(50), default="Radial")
    alignment_score = Column(Float, default=95.0)
    reflection_score = Column(Float, default=95.0)
    rotational_score = Column(Float, default=95.0)
    radial_score = Column(Float, default=95.0)
    diagonal_score = Column(Float, default=95.0)
    translational_score = Column(Float, default=95.0)
    deviation_score = Column(Float, default=0.0)
    
    reflection_axes_data = Column(Text, nullable=True)   # JSON string
    rotational_data = Column(Text, nullable=True)        # JSON string
    radial_sectors_data = Column(Text, nullable=True)    # JSON string
    symmetry_radar_data = Column(Text, nullable=True)    # JSON string

    kolam = relationship("KolamRecord", back_populates="symmetry")

class ComplexityMetrics(Base):
    __tablename__ = "complexity_metrics"
    id = Column(Integer, primary_key=True, index=True)
    kolam_id = Column(String(100), ForeignKey("kolam_records.id", ondelete="CASCADE"), unique=True)
    
    loop_data = Column(Text, nullable=True)          # JSON string (loops, hierarchy, heatmap)
    density_data = Column(Text, nullable=True)       # JSON string (node distribution, coefficient)
    crossing_data = Column(Text, nullable=True)      # JSON string (intersections, planar analysis)
    difficulty_data = Column(Text, nullable=True)    # JSON string (level, score breakdown)

    kolam = relationship("KolamRecord", back_populates="complexity")

class ColorPaletteMetrics(Base):
    __tablename__ = "color_palette_metrics"
    id = Column(Integer, primary_key=True, index=True)
    kolam_id = Column(String(100), ForeignKey("kolam_records.id", ondelete="CASCADE"), unique=True)
    
    dominant_colors = Column(Text, nullable=True)    # JSON string
    palette_match = Column(Text, nullable=True)      # JSON string
    harmony_data = Column(Text, nullable=True)       # JSON string
    traditional_colors = Column(Text, nullable=True) # JSON string

    kolam = relationship("KolamRecord", back_populates="color_palette")

class ChalkGuideMetrics(Base):
    __tablename__ = "chalk_guide_metrics"
    id = Column(Integer, primary_key=True, index=True)
    kolam_id = Column(String(100), ForeignKey("kolam_records.id", ondelete="CASCADE"), unique=True)
    
    dot_layout = Column(Text, nullable=True)       # JSON string (dot placement & grid templates)
    stroke_order = Column(Text, nullable=True)     # JSON string (sequential drawing steps)
    drawing_steps = Column(Text, nullable=True)    # JSON string (step cards and details)
    export_formats = Column(Text, nullable=True)   # JSON string (print layouts/metadata)

    kolam = relationship("KolamRecord", back_populates="chalk_guide")

class KolamGenomeMetrics(Base):
    __tablename__ = "kolam_genome_metrics"
    id = Column(Integer, primary_key=True, index=True)
    kolam_id = Column(String(100), ForeignKey("kolam_records.id", ondelete="CASCADE"), unique=True)
    
    pattern_dna = Column(Text, nullable=True)     # JSON string (signature vector/DNA sequence)
    symmetry_dna = Column(Text, nullable=True)    # JSON string (matrix encoding/fingerprint)
    complexity_dna = Column(Text, nullable=True)  # JSON string (multi-dimensional profile)
    genome_id = Column(Text, nullable=True)       # JSON string (format: KG-XXXX-YYYY, QR code url)

    kolam = relationship("KolamRecord", back_populates="genome")

class SimilarSearchMetrics(Base):
    __tablename__ = "similar_search_metrics"
    id = Column(Integer, primary_key=True, index=True)
    kolam_id = Column(String(100), ForeignKey("kolam_records.id", ondelete="CASCADE"), unique=True)
    
    feature_matching = Column(Text, nullable=True)     # JSON string (cosine, euclidean features)
    shape_matching = Column(Text, nullable=True)       # JSON string (contour/context distance)
    symmetry_matching = Column(Text, nullable=True)   # JSON string (type matching similarity matrix)
    similarity_score = Column(Text, nullable=True)    # JSON string (combined scoring and rank)

    kolam = relationship("KolamRecord", back_populates="similar_search")

class AiGeneratorMetrics(Base):
    __tablename__ = "ai_generator_metrics"
    id = Column(Integer, primary_key=True, index=True)
    kolam_id = Column(String(100), ForeignKey("kolam_records.id", ondelete="CASCADE"), unique=True)
    
    pulli_generator = Column(Text, nullable=True)     # JSON string (generated dots & canvas metadata)
    sikku_generator = Column(Text, nullable=True)     # JSON string (looping paths & continuous lines)
    custom_generator = Column(Text, nullable=True)    # JSON string (user param complexity/style values)
    style_transfer = Column(Text, nullable=True)      # JSON string (morphed vectors/neural transfer)

    kolam = relationship("KolamRecord", back_populates="generator")

class ResearchHubMetrics(Base):
    __tablename__ = "research_hub_metrics"
    id = Column(Integer, primary_key=True, index=True)
    kolam_id = Column(String(100), ForeignKey("kolam_records.id", ondelete="CASCADE"), unique=True)
    
    mathematical_analysis = Column(Text, nullable=True) # JSON string (topological invariants/cohomology)
    graph_theory = Column(Text, nullable=True)          # JSON string (spectral Laplacian & metrics)
    symmetry_research = Column(Text, nullable=True)     # JSON string (wallpaper group definitions)
    export_research = Column(Text, nullable=True)       # JSON string (raw LaTeX/citations formatting)

    kolam = relationship("KolamRecord", back_populates="research_hub")

class GraphTopology(Base):
    __tablename__ = "graph_topologies"
    id = Column(Integer, primary_key=True, index=True)
    kolam_id = Column(String(100), ForeignKey("kolam_records.id", ondelete="CASCADE"), unique=True)
    node_count = Column(Integer, default=0)
    edge_count = Column(Integer, default=0)
    loop_count = Column(Integer, default=0)
    connected_components = Column(Integer, default=1)
    degree_distribution = Column(Text, nullable=True) # JSON representation of degrees
    is_eulerian = Column(Integer, default=0) # 0 = False, 1 = True

    kolam = relationship("KolamRecord", back_populates="topology")

class PreprocessedImageRecord(Base):
    __tablename__ = "preprocessed_images"
    id = Column(String(100), primary_key=True, index=True)
    kolam_image_id = Column(String(100), ForeignKey("kolam_records.id", ondelete="CASCADE"), nullable=False)
    preprocessing_type = Column(String(100), nullable=False)
    file_path = Column(Text, nullable=False)
    parameters = Column(Text, nullable=True) # JSON string
    metrics = Column(Text, nullable=True)    # JSON string
    created_at = Column(DateTime, default=datetime.utcnow)

    kolam = relationship("KolamRecord", back_populates="preprocessed_images")

class DotGridAnalysisRecord(Base):
    __tablename__ = "dot_grid_analysis"
    id = Column(String(100), primary_key=True, index=True)
    kolam_image_id = Column(String(100), ForeignKey("kolam_records.id", ondelete="CASCADE"), nullable=False)
    dot_count = Column(Integer, default=0)
    grid_rows = Column(Integer, default=0)
    grid_cols = Column(Integer, default=0)
    dot_coordinates = Column(Text, nullable=True) # JSON string representation
    lattice_data = Column(Text, nullable=True)    # JSON string representation
    missing_dots = Column(Text, nullable=True)    # JSON string representation
    density_score = Column(Float, default=0.0)
    confidence = Column(Float, default=1.0)
    created_at = Column(DateTime, default=datetime.utcnow)

    kolam = relationship("KolamRecord", back_populates="dot_grid_analysis")


class PatternDetectionRecord(Base):
    __tablename__ = "pattern_detection"
    id = Column(String(100), primary_key=True, index=True)
    kolam_image_id = Column(String(100), ForeignKey("kolam_records.id", ondelete="CASCADE"), nullable=False)
    curves_data = Column(Text, nullable=True) # JSON representing curve segments
    loops_data = Column(Text, nullable=True)  # JSON representing closed loops
    junctions_data = Column(Text, nullable=True) # JSON representing junctions
    stroke_sequence = Column(Text, nullable=True) # JSON representing stroke sequence
    confidence = Column(Float, default=1.0)
    created_at = Column(DateTime, default=datetime.utcnow)

    kolam = relationship("KolamRecord", back_populates="pattern_detection")


class KolamClassificationRecord(Base):
    __tablename__ = "kolam_classifications"
    id = Column(String(100), primary_key=True, index=True)
    kolam_image_id = Column(String(100), ForeignKey("kolam_records.id", ondelete="CASCADE"), unique=True, nullable=False)
    type_classification = Column(Text, nullable=True) # JSON string representation
    confidence = Column(Float, default=1.0)
    top_k = Column(Text, nullable=True)               # JSON string representation
    style_detection = Column(Text, nullable=True)     # JSON string representation
    category_prediction = Column(Text, nullable=True) # JSON string representation
    created_at = Column(DateTime, default=datetime.utcnow)

    kolam = relationship("KolamRecord", back_populates="classification")


class GraphAnalysisRecord(Base):
    __tablename__ = "graph_analysis_records"
    id = Column(String(100), primary_key=True, index=True)
    kolam_image_id = Column(String(100), ForeignKey("kolam_records.id", ondelete="CASCADE"), unique=True, nullable=False)
    nodes_data = Column(Text, nullable=True)     # JSON string representation
    edges_data = Column(Text, nullable=True)     # JSON string representation
    eulerian_data = Column(Text, nullable=True)  # JSON string representation
    created_at = Column(DateTime, default=datetime.utcnow)

    kolam = relationship("KolamRecord", back_populates="graph_analysis")


class OneStrokeRecord(Base):
    __tablename__ = "one_stroke_records"
    id = Column(String(100), primary_key=True, index=True)
    kolam_image_id = Column(String(100), ForeignKey("kolam_records.id", ondelete="CASCADE"), unique=True, nullable=False)
    start_points_data = Column(Text, nullable=True)     # JSON string representation
    end_points_data = Column(Text, nullable=True)       # JSON string representation
    euler_circuit_data = Column(Text, nullable=True)    # JSON string representation
    stroke_score_data = Column(Text, nullable=True)     # JSON string representation
    created_at = Column(DateTime, default=datetime.utcnow)

    kolam = relationship("KolamRecord", back_populates="one_stroke")


# ---------------------------------------------------------------------------
# INITIALIZATION
# ---------------------------------------------------------------------------
def init_db():
    try:
        Base.metadata.create_all(bind=engine)
        logger.info("Database schemas initialized successfully.")
    except Exception as e:
        logger.error(f"Failed to initialize database: {e}")

if __name__ == "__main__":
    init_db()
