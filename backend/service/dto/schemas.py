from pydantic import BaseModel
from typing import List, Optional

# --- KATEGÓRIA SÉMÁK ---

# 1. EZ HIÁNYZOTT: Létrehozásnál használt séma
class CategoryCreate(BaseModel):
    name: str

# 2. Olvasásnál használt séma (id-val)
class Category(CategoryCreate):
    id: int

    class Config:
        from_attributes = True

# --- RECEPT SÉMÁK ---

class RecipeBase(BaseModel):
    title: str
    description: str

class RecipeCreate(RecipeBase):
    category_id: int

class Recipe(RecipeBase):
    id: int
    category: Category # Itt használjuk a fenti Category osztályt

    class Config:
        from_attributes = True