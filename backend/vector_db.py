import math
from embeddings import get_embedding

class VectorDB:
    def __init__(self):
        self.documents = []

    def add_chunks(self, chunks: list):
        self.documents = []
        for chunk in chunks:
            try:
                emb = get_embedding(chunk)
                self.documents.append({"text": chunk, "embedding": emb})
            except Exception:
                continue

    def search(self, query: str, top_k: int = 3) -> list:
        if not self.documents:
            return []
        try:
            query_emb = get_embedding(query)
        except Exception:
            return []
            
        scored = []
        for doc in self.documents:
            score = self.cosine_similarity(query_emb, doc["embedding"])
            scored.append((score, doc["text"]))
            
        scored.sort(key=lambda x: x[0], reverse=True)
        return [doc[1] for doc in scored[:top_k]]

    def cosine_similarity(self, vec1: list, vec2: list) -> float:
        dot = sum(a * b for a, b in zip(vec1, vec2))
        mag1 = math.sqrt(sum(a * a for a in vec1))
        mag2 = math.sqrt(sum(b * b for b in vec2))
        if mag1 == 0 or mag2 == 0:
            return 0.0
        return dot / (mag1 * mag2)

db = VectorDB()
