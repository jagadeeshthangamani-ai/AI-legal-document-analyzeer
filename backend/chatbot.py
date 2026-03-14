from llm_service import call_hf_chat
from vector_db import db

def chat_with_document(question: str) -> str:
    context_chunks = db.search(question, top_k=3)
    if not context_chunks:
        return "Please upload a document first. Ensure the RAG database has been initialized with the document."
    
    context = "\n\n".join(context_chunks)
    prompt = f"""
    Act as an elite AI Legal Attorney and Contract Negotiator.
    You are answering questions strictly based ON THIS CONTRACT ONLY:
    
    ---- RAG DOCUMENT CONTEXT ----
    {context}
    ------------------------------
    
    User Question: {question}
    
    Instructions:
    1. Answer professionally, accurately, and concisely.
    2. Focus solely on the provided RAG Context. If the context does not contain the answer, explicitly state that the document does not specify.
    3. When applicable, explicitly cite the clauses, sections, or excerpts provided in the context to prove your point.
    4. Provide actionable negotiation advice if the user requests strategies or counter-arguments.
    """
    
    try:
        return call_hf_chat(prompt).strip()
    except Exception as e:
        return f"Chatbot Error: {str(e)}"
