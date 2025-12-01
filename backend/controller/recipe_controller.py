from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

# Importok a saját mappáinkból
from configuration.database import SessionLocal
from configuration.security import get_current_user
from data.entity import models
from service.dto import schemas
from data.repository import crud

router = APIRouter()

# Adatbázis kapcsolat segédfüggvény
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- VÉGPONTOK ---

# 1. Receptek listázása (Publikus, bárki láthatja)
@router.get("/recipes/", response_model=List[schemas.Recipe])
def read_recipes(db: Session = Depends(get_db)):
    return crud.get_recipes(db)

# 2. Recept létrehozása (VÉDETT - Kell token!)
@router.post("/recipes/", response_model=schemas.Recipe)
def create_recipe(
    recipe: schemas.RecipeCreate, 
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user) # <-- Itt a védelem
):
    # Itt kötjük össze a receptet a felhasználóval (owner_id)
    # Ezt a logikát itt helyben megírjuk, mert a crud.py alap verziója nem tudja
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
    # 1. Először lekérjük a receptet, hogy lássuk az adatait
    recipe = crud.get_recipe_by_id(db, recipe_id)
    
    if not recipe:
        raise HTTPException(status_code=404, detail="A recept nem található")

    # 2. BIZTONSÁGI ELLENŐRZÉS:
    # Csak akkor törölhet, ha ő a tulaj (owner_id == id) VAGY ha Admin (is_admin)
    if recipe.owner_id != current_user.id and not current_user.is_admin:
        raise HTTPException(
            status_code=403, 
            detail="Nincs jogosultságod törölni ezt a receptet!"
        )

    # 3. Ha átment az ellenőrzésen, töröljük
    crud.delete_recipe(db, recipe_id)
    return {"message": "Sikeres törlés"}

# ÚJ: Recept Módosítása
@router.put("/recipes/{recipe_id}", response_model=schemas.Recipe)
def update_recipe(
    recipe_id: int,
    recipe: schemas.RecipeCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Először ellenőrizzük a jogosultságot (mint a törlésnél)
    existing_recipe = crud.get_recipe_by_id(db, recipe_id)
    if not existing_recipe:
        raise HTTPException(status_code=404, detail="Nincs ilyen recept")
        
    if existing_recipe.owner_id != current_user.id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Nem a te recepted!")

    return crud.update_recipe(db, recipe_id, recipe)