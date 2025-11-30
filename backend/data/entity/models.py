from sqlalchemy import Column, Integer, String, ForeignKey, Text
from sqlalchemy.orm import relationship
from configuration.database import Base

# KATEGÓRIA TÁBLA (pl. Levesek, Desszertek)
class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)

    # Kapcsolat: Egy kategóriának több receptje lehet
    recipes = relationship("Recipe", back_populates="category")

# RECEPT TÁBLA
class Recipe(Base):
    __tablename__ = "recipes"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    description = Column(Text) # A Text típusba hosszabb szöveg fér, mint a Stringbe
    
    # Idegen kulcs: ez köti össze a categories tábla id mezőjével
    category_id = Column(Integer, ForeignKey("categories.id"))

    # Kapcsolat visszafelé: hogy a receptből is elérjük a kategória adatait
    category = relationship("Category", back_populates="recipes")