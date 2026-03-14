from llm_service import call_hf_chat
import json

def is_legal_document(text: str) -> bool:
    prompt = f"""
    Act as a Document Classifier. 
    Analyze this document snippet and determine if it is a legally binding contract, a legal agreement, or a formal legal document.
    Reply with ONLY valid JSON containing a boolean "is_valid".
    Schema: {{"is_valid": true}}
    
    Document text snippet: {text[:4000]}
    """
    try:
        content = call_hf_chat(prompt).strip()
        if content.startswith("```json"):
            content = content[7:-3].strip()
        elif content.startswith("```"):
            content = content[3:-3].strip()
        data = json.loads(content)
        return data.get("is_valid", True)
    except Exception as e:
        print(f"Validator Error: {e}")
        # Fallback to True if parsing fails so we don't block users due to LLM hallucinations
        return True
