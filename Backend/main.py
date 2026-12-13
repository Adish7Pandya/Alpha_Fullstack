from fastapi import FastAPI

from auth import router
from google_login import router as google_router

app = FastAPI()
app.include_router(router)  # adds all the /auth routes
app.include_router(google_router)  # adds /auth/google routes
