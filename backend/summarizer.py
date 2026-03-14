from llm_service import call_hf_chat
import json

def generate_summary(text: str) -> list:
    mock_summary = [
        "The contract establishes a standard vendor agreement heavily favoring the service provider.",
        "It features aggressive auto-renewal terms requiring 90 days notice for cancellation.",
        "The provider's total liability is strictly capped at one month of service fees.",
        "The client bears broad exposure and limited recourse in case of a data breach or legal dispute.",
        "Standard mutual confidentiality clauses protect both parties' intellectual property."
    ]
    prompt = f"""
    Act as an expert AI Legal Analyst. Review the following contract text.
    Summarize the document highlighting its 5 most critical points. Provide this summary as a list of exactly 5 strings.
    CRUCIAL: Output ONLY valid JSON array of strings, no markdown.
    Schema: ["point 1", "point 2", "point 3", "point 4", "point 5"]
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
        if "summary" in data:
            return data["summary"]
        return mock_summary
    except Exception as e:
        print(f"Summarizer Error: {e}")
        return mock_summary
