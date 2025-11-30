from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta

from configuration.database import SessionLocal
from configuration import security
from service.dto import schemas
from data.repository import crud

router = APIRouter()

def get_db():
    db = SessionLocal()
    try: yield db
    finally: db.close()

ADMIN_SECRET_KEY = "titok"

@router.post("/users/", response_model=schemas.User)
def create_user(user: schemas.UserCreate, db: Session = Depends(get_db)):
    # 1. Ellenőrizzük, létezik-e már az email
    db_user = crud.get_user_by_email(db, email=user.email)
    if db_user:
        raise HTTPException(status_code=400, detail="Ez az email már regisztrálva van")
    
    # 2. BIZTONSÁGI ELLENŐRZÉS (EZ AZ ÚJ RÉSZ)
    if user.is_admin:
        if user.admin_secret != ADMIN_SECRET_KEY:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN, 
                detail="Hibás Admin regisztrációs kód!"
            )
    
    hashed_pw = security.get_password_hash(user.password)
    # A crud-nak nem kell átadni a titkos kulcsot, csak az is_admin tényt
    return crud.create_user(db=db, user=user, hashed_password=hashed_pw)

# LOGIN (Token kérése)
@router.post("/token", response_model=schemas.Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    # 1. User keresése
    user = crud.get_user_by_email(db, email=form_data.username)
    
    # 2. Jelszó ellenőrzés
    if not user or not security.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Hibás email vagy jelszó",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # 3. Token gyártás
    access_token_expires = timedelta(minutes=security.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = security.create_access_token(
        data={
            "sub": user.email, 
            "is_admin": user.is_admin,  # <-- EZT A SORT ADD HOZZÁ!
            "id": user.id  # <-- EZT A SORT ADD HOZZÁ!
        }, 
        expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}