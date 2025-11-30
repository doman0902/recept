from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from configuration import database
from data.entity import models

# Importáljuk az új controllereket (routereket)
from controller import auth_controller, recipe_controller, category_controller

# Adatbázis létrehozása
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI()

# CORS
origins = ["http://localhost:3000", "http://localhost:5173"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Bekötjük a controllereket
app.include_router(auth_controller.router, tags=["Auth"])
app.include_router(recipe_controller.router, tags=["Recipes"])
app.include_router(category_controller.router, tags=["Categories"])

@app.get("/")
def read_root():
    return {"message": "A Játékértékelő (Receptkönyv) API fut!"}