from llm_service import call_hf_chat
import json

def calculate_risk_score(text: str) -> int:
    prompt = f"""
    Give an overall Risk Score (0-100 where 100 is highly risky).
    CRUCIAL: Output ONLY valid JSON containing the risk_score integer, no markdown.
    Schema: {{"risk_score": 75}}
    Contract text: {text[:15000]}
    """
    try:
        content = call_hf_chat(prompt).strip()
        if content.startswith("```json"):
            content = content[7:-3].strip()
        elif content.startswith("```"):
            content = content[3:-3].strip()
        data = json.loads(content)
        return data.get("risk_score", 50)
    except Exception as e:
        print(f"Risk Scoring Error: {e}")
        return 75
