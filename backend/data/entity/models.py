from sqlalchemy import Column, Integer, String, ForeignKey, Text, Boolean
from sqlalchemy.orm import relationship
from configuration.database import Base

# --- USER TÁBLA (Ez hiányzott!) ---
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    
    # ÚJ MEZŐ: Admin-e az illető? (Alapból Hamis)
    is_admin = Column(Boolean, default=False) 
    
    recipes = relationship("Recipe", back_populates="owner")


# --- KATEGÓRIA TÁBLA ---
class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)

    # Kapcsolat: Egy kategóriának több receptje lehet
    recipes = relationship("Recipe", back_populates="category", cascade="all, delete-orphan")

# --- RECEPT TÁBLA ---
class Recipe(Base):
    __tablename__ = "recipes"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    description = Column(Text)
    
    # Kategória kapcsolat (melyik kategóriába tartozik)
    category_id = Column(Integer, ForeignKey("categories.id"))
    category = relationship("Category", back_populates="recipes")

    # Tulajdonos kapcsolat (ki töltötte fel - User)
    owner_id = Column(Integer, ForeignKey("users.id"))
    owner = relationship("User", back_populates="recipes")