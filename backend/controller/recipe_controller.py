from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from configuration.database import SessionLocal
from configuration.security import get_current_user
from data.entity import models
from service.dto import schemas
from data.repository import crud

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/recipes/", response_model=List[schemas.Recipe])
def read_recipes(db: Session = Depends(get_db)):
    return crud.get_recipes(db)

@router.post("/recipes/", response_model=schemas.Recipe)
def create_recipe(
    recipe: schemas.RecipeCreate, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    db_recipe = models.Recipe(**recipe.dict(), owner_id=current_user.id)
    db.add(db_recipe)
    db.commit()
    db.refresh(db_recipe)
    return db_recipe

@router.delete("/recipes/{recipe_id}")
def delete_recipe(
    recipe_id: int, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    recipe = crud.get_recipe_by_id(db, recipe_id)
    
    if not recipe:
        raise HTTPException(status_code=404, detail="A recept nem található")

    if recipe.owner_id != current_user.id and not current_user.is_admin:
        raise HTTPException(
            status_code=403, 
            detail="Nincs jogosultságod törölni ezt a receptet!"
        )

    crud.delete_recipe(db, recipe_id)
    return {"message": "Sikeres törlés"}

@router.put("/recipes/{recipe_id}", response_model=schemas.Recipe)
def update_recipe(
    recipe_id: int,
    recipe: schemas.RecipeCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    existing_recipe = crud.get_recipe_by_id(db, recipe_id)
    if not existing_recipe:
        raise HTTPException(status_code=404, detail="Nincs ilyen recept")
        
    if existing_recipe.owner_id != current_user.id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Nem a te recepted!")

    return crud.update_recipe(db, recipe_id, recipe)