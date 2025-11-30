from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from configuration.database import SessionLocal
from configuration.security import get_current_user
from data.entity import models
from service.dto import schemas
from data.repository import crud
from configuration.security import get_current_user, get_current_admin_user # <-- Import update

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- VÉGPONTOK ---

# 1. Kategóriák listázása (Publikus)
@router.get("/categories/", response_model=List[schemas.Category])
def read_categories(db: Session = Depends(get_db)):
    return crud.get_categories(db)

# 2. Kategória létrehozása (MOST MÁR CSAK ADMINNAK)
@router.post("/categories/", response_model=schemas.Category)
def create_category(
    category: schemas.CategoryCreate, 
    db: Session = Depends(get_db),
    # ITT A VÁLTOZÁS:
    current_user: models.User = Depends(get_current_admin_user) 
):
    return crud.create_category(db, category)