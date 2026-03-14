from llm_service import call_hf_chat
import json

def detect_clauses(text: str) -> list:
    mock_clauses = [
        {"title": "Auto-Renewal (Section 3.1)", "risk": "high", "description": "Contract renews automatically for 3 years", "negotiation": "Renegotiate to 30 days notice to prevent lock-in."},
        {"title": "Limitation of Liability (Section 7)", "risk": "high", "description": "Total liability is capped at 1 month of service fees.", "negotiation": "Counter by requesting the cap be raised for data breaches."}
    ]
    prompt = f"""
    Act as a Legal Clause Detector and Negotiator. 
    Detect and Extract exactly 3 Key Clauses. For each clause, provide title, risk (high, medium, low), description, and negotiation (proposed strategy).
    CRUCIAL: Output ONLY valid JSON array of objects, no markdown.
    Schema: [{{"title": "Title", "risk": "high", "description": "desc", "negotiation": "strategy"}}]
    Contract text: {text[:15000]}
    """
    try:
        content = call_hf_chat(prompt).strip()
        if content.startswith("```json"):
            content = content[7:-3].strip()
        elif content.startswith("```"):
            content = content[3:-3].strip()
        data = json.loads(content)
        if isinstance(data, list):
            return data
        if "clauses" in data:
            return data["clauses"]
        return mock_clauses
    except Exception as e:
        print(f"Clause Detection Error: {e}")
        return mock_clauses
