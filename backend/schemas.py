from pydantic import BaseModel
from typing import List, Optional, Dict

class AidSchema(BaseModel):
    skin: Optional[str] = None
    eye: Optional[str] = None
    inhale: Optional[str] = None
    ingest: Optional[str] = None

class ChemicalBase(BaseModel):
    name: str
    ename: Optional[str] = None
    cas: Optional[str] = None
    formula: Optional[str] = None
    category: Optional[str] = None
    badge: Optional[str] = None
    appearance: Optional[str] = None
    flash: Optional[str] = None
    bp: Optional[str] = None
    danger: Optional[str] = None
    incomp: Optional[List[str]] = None
    fire: Optional[str] = None
    leak: Optional[str] = None
    aid: Optional[AidSchema] = None

class Chemical(ChemicalBase):
    id: int
    class Config:
        from_attributes = True

class Incompatibility(BaseModel):
    id: int
    source_id: int
    target_id: int
    rel_type: str

    class Config:
        from_attributes = True
        
class GraphData(BaseModel):
    nodes: List[Chemical]
    edges: List[Incompatibility]
