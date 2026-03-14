from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from uploader import extract_text
from chunker import chunk_text
from vector_db import db
from analyzer import analyze_document
from chatbot import chat_with_document

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str

@app.get("/")
def read_root():
    return {"status": "ok", "message": "LexiChat API running."}

@app.post("/upload")
async def upload_document_route(file: UploadFile = File(...)):
    try:
        content = await file.read()
        text = extract_text(content)
        
        from validator import is_legal_document
        if not is_legal_document(text):
            return {"status": "error", "message": "The uploaded text does not appear to be a legal contract or formal agreement. Please upload a valid legal document."}
        
        chunks = chunk_text(text)
        db.add_chunks(chunks)
        
        report = analyze_document(text)
        return report
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/chat")
async def chat_interaction_route(request: ChatRequest):
    try:
        reply = chat_with_document(request.message)
        return {"reply": reply}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
