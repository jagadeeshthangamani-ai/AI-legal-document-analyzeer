from llm_service import get_hf_embedding

def get_embedding(text: str) -> list:
    try:
        return get_hf_embedding(text)
    except Exception as e:
        print(f"HF Embeddings Error: {e}")
        return [0.0] * 384
