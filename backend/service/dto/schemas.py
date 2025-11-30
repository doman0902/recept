from pydantic import BaseModel
from typing import List, Optional

# --- TOKEN SÉMÁK (Bejelentkezéshez) ---
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

# --- USER SÉMÁK (Regisztrációhoz) ---
class UserBase(BaseModel):
    email: str

class UserCreate(UserBase):
    password: str
    is_admin: bool = False # <-- ÚJ: Regisztrációnál megadható (opcionális, alapból False)
    admin_secret: Optional[str] = None # <-- ÚJ MEZŐ (Opcionális, mert sima usernél nincs)

class User(UserBase):
    id: int
    is_admin: bool # <-- ÚJ: Hogy lássuk a válaszban is

    class Config:
        from_attributes = True

# --- KATEGÓRIA SÉMÁK ---
class CategoryCreate(BaseModel):
    name: str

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
    # owner_id-t NEM kérünk be létrehozáskor, azt a rendszer adja hozzá!

class Recipe(RecipeBase):
    id: int
    category: Category
    owner_id: Optional[int] = None # Visszaküldjük, kié a recept

    class Config:
        from_attributes = True