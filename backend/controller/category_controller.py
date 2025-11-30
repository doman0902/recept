from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from configuration.database import SessionLocal
from configuration.security import get_current_user
from data.entity import models
from service.dto import schemas
from data.repository import crud

router = APIRouter()

# Dependency a DB-hez
def get_db():
    db = SessionLocal()
    try: yield db
    finally: db.close()

# Ide másold át a receptekkel kapcsolatos @app.get/post függvényeket a main.py-ból
# DE: @app. helyett @router.-t használj!
# Példa:
@router.get("/categories/", response_model=List[schemas.Category])
def read_categories(db: Session = Depends(get_db)):
    return crud.get_categories(db)

@router.post("/categories/", response_model=schemas.Category)
def create_category(category: schemas.CategoryCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    # ... logikád ...
    pass