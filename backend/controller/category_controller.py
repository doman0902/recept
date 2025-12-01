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

# ÚJ: Kategória Módosítása (Admin)
@router.put("/categories/{category_id}", response_model=schemas.Category)
def update_category(
    category_id: int,
    category: schemas.CategoryCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_admin_user)
):
    updated = crud.update_category(db, category_id, category)
    if not updated:
        raise HTTPException(status_code=404, detail="Kategória nem található")
    return updated

# ÚJ: Kategória Törlése (Admin)
@router.delete("/categories/{category_id}")
def delete_category(
    category_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_admin_user)
):
    success = crud.delete_category(db, category_id)
    if not success:
        raise HTTPException(status_code=404, detail="Nem törölhető (talán vannak benne receptek?)")
    return {"message": "Törölve"}