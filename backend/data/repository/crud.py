from sqlalchemy.orm import Session
from data.entity import models       # <-- Javított útvonal
from service.dto import schemas      # <-- Javított útvonal
from passlib.context import CryptContext

'''KAtegóriák'''

def get_categories(db: Session):
    return db.query(models.Category).all()

def create_category(db: Session, category: schemas.CategoryCreate):
    db_category = models.Category(name=category.name)
    db.add(db_category)
    db.commit() 
    db.refresh(db_category)
    return db_category

'''Receptek'''

def get_recipes(db: Session):
    return db.query(models.Recipe).all()

def create_recipe(db: Session, recipe: schemas.RecipeCreate):
    db_recipe = models.Recipe(**recipe.dict())
    db.add(db_recipe)
    db.commit()
    db.refresh(db_recipe)
    return db_recipe

def delete_recipe(db: Session, recipe_id: int):
    db_recipe = db.query(models.Recipe).filter(models.Recipe.id == recipe_id).first()
    if db_recipe:
        db.delete(db_recipe)
        db.commit()
        return True
    return False