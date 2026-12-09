
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Create FastAPI application
app = FastAPI(
    title="Continuous ISL Translator API",
    description="Backend for Indian Sign Language to Text Translation",
    version="1.0.0"
)

# Frontend-backend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Home endpoint
@app.get("/")
def home():
    return {
        "message": "Continuous ISL Translator Backend is running!"
    }

# Health check endpoint
@app.get("/health")
def health_check():
    return {
        "status": "success",
        "message": "Backend is working properly"
    }

from pydantic import BaseModel

class RecognitionRequest(BaseModel):
    image: str
    width: int
    height: int


@app.post("/recognize")
async def recognize_sign(request: RecognitionRequest):
    return {
        "connected": True,
        "glossTokens": [],
        "translatedText": "",
        "statusMessage": "Image received successfully. Sign recognition model is not integrated yet."
    }
