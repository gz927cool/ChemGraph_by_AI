from sqlalchemy import Column, Integer, String, JSON
from database import Base

class Chemical(Base):
    __tablename__ = "chemicals"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    ename = Column(String)
    cas = Column(String, index=True)
    formula = Column(String, index=True)
    category = Column(String)
    badge = Column(String)
    appearance = Column(String)
    flash = Column(String)
    bp = Column(String)
    danger = Column(String)
    incomp = Column(JSON)  # Store array of incompatibilities
    fire = Column(String)
    leak = Column(String)
    aid_skin = Column(String)
    aid_eye = Column(String)
    aid_inhale = Column(String)
    aid_ingest = Column(String)

class Incompatibility(Base):
    __tablename__ = "incompatibilities"

    id = Column(Integer, primary_key=True, index=True)
    source_id = Column(Integer, index=True)
    target_id = Column(Integer, index=True)
    rel_type = Column(String)
