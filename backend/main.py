from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

import models, schemas
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="ChemGraph API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def convert_to_schema(chem: models.Chemical) -> schemas.Chemical:
    return schemas.Chemical(
        id=chem.id,
        name=chem.name,
        ename=chem.ename,
        cas=chem.cas,
        formula=chem.formula,
        category=chem.category,
        badge=chem.badge,
        appearance=chem.appearance,
        flash=chem.flash,
        bp=chem.bp,
        danger=chem.danger,
        incomp=chem.incomp,
        fire=chem.fire,
        leak=chem.leak,
        aid=schemas.AidSchema(
            skin=chem.aid_skin,
            eye=chem.aid_eye,
            inhale=chem.aid_inhale,
            ingest=chem.aid_ingest
        )
    )

@app.get("/api/chemicals", response_model=List[schemas.Chemical])
def read_chemicals(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    chemicals = db.query(models.Chemical).offset(skip).limit(limit).all()
    return [convert_to_schema(c) for c in chemicals]

@app.get("/api/chemicals/{chem_id}", response_model=schemas.Chemical)
def read_chemical(chem_id: int, db: Session = Depends(get_db)):
    chem = db.query(models.Chemical).filter(models.Chemical.id == chem_id).first()
    if chem is None:
        raise HTTPException(status_code=404, detail="Chemical not found")
    return convert_to_schema(chem)

@app.get("/api/graph", response_model=schemas.GraphData)
def get_graph(db: Session = Depends(get_db)):
    chemicals = db.query(models.Chemical).all()
    edges = db.query(models.Incompatibility).all()
    
    return schemas.GraphData(
        nodes=[convert_to_schema(c) for c in chemicals],
        edges=edges
    )
    
@app.get("/api/search", response_model=List[schemas.Chemical])
def search_chemicals(q: str = Query(..., min_length=1), db: Session = Depends(get_db)):
    search_term = f"%{q}%"
    chemicals = db.query(models.Chemical).filter(
        models.Chemical.name.like(search_term) | 
        models.Chemical.cas.like(search_term) |
        models.Chemical.formula.like(search_term) |
        models.Chemical.ename.like(search_term)
    ).all()
    return [convert_to_schema(c) for c in chemicals]
