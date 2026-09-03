import json
import os
from database import engine, Base, SessionLocal
from models import Chemical, Incompatibility

def seed():
    print("Creating tables...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    if db.query(Chemical).first() is not None:
        print("Database already seeded.")
        return

    data_path = os.path.join(os.path.dirname(__file__), "data.json")
    if not os.path.exists(data_path):
        print(f"File {data_path} not found.")
        return

    print("Reading data.json...")
    with open(data_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    chem_data = data.get("CHEMICALS", [])
    incomp_data = data.get("INCOMPATIBILITIES", [])

    print(f"Inserting {len(chem_data)} chemicals...")
    for item in chem_data:
        aid = item.get("aid", {})
        db_chem = Chemical(
            id=item["id"],
            name=item.get("name", ""),
            ename=item.get("ename", ""),
            cas=item.get("cas", ""),
            formula=item.get("formula", ""),
            category=item.get("category", ""),
            badge=item.get("badge", ""),
            appearance=item.get("appearance", ""),
            flash=item.get("flash", ""),
            bp=item.get("bp", ""),
            danger=item.get("danger", ""),
            incomp=item.get("incomp", []),
            fire=item.get("fire", ""),
            leak=item.get("leak", ""),
            aid_skin=aid.get("skin", ""),
            aid_eye=aid.get("eye", ""),
            aid_inhale=aid.get("inhale", ""),
            aid_ingest=aid.get("ingest", "")
        )
        db.add(db_chem)

    print(f"Inserting {len(incomp_data)} edges...")
    for idx, edge in enumerate(incomp_data):
        source_id, target_id, rel_type = edge
        db_edge = Incompatibility(
            id=idx,
            source_id=source_id,
            target_id=target_id,
            rel_type=rel_type
        )
        db.add(db_edge)

    db.commit()
    db.close()
    print("Seeding complete.")

if __name__ == "__main__":
    seed()
