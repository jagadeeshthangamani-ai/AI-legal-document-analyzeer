from summarizer import generate_summary
from risk_scoring import calculate_risk_score
from clause_detection import detect_clauses

def analyze_document(text: str) -> dict:
    summary = generate_summary(text)
    risk_score = calculate_risk_score(text)
    clauses = detect_clauses(text)
    
    return {
        "status": "success",
        "summary": summary,
        "risk_score": risk_score,
        "clauses": clauses
    }
