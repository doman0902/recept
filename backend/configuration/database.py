from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# Itt adjuk meg, hol legyen az adatbázis fájl (a jelenlegi mappában jön létre recept.db néven)
SQLALCHEMY_DATABASE_URL = "sqlite:///./recept.db"

# Létrehozzuk a motort (engine), ami kezeli az adatbázist
# A "check_same_thread": False csak SQLite-nál kell
engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)

# Ez a SessionLocal lesz az a "gyár", ami minden kérésnél új kapcsolatot ad
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Ez az alaposztály, amiből majd a modellek (models.py) öröklődnek
Base = declarative_base()