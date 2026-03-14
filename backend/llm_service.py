import os
import requests
from huggingface_hub import InferenceClient
from dotenv import load_dotenv

load_dotenv()

HF_TOKEN = os.environ.get("HUGGINGFACE_API_KEY", "")

# Using mistral for robust chat generation, supported for free on Inference API
CHAT_MODEL = "mistralai/Mistral-7B-Instruct-v0.3"
client = InferenceClient(model=CHAT_MODEL, token=HF_TOKEN if HF_TOKEN else None)

def call_hf_chat(prompt: str) -> str:
    messages = [{"role": "user", "content": prompt}]
    response = client.chat_completion(
        messages=messages,
        max_tokens=800,
        temperature=0.1
    )
    return response.choices[0].message.content

def get_hf_embedding(text: str) -> list:
    headers = {"Authorization": f"Bearer {HF_TOKEN}"} if HF_TOKEN else {}
    API_URL = "https://api-inference.huggingface.co/pipeline/feature-extraction/sentence-transformers/all-MiniLM-L6-v2"
    response = requests.post(API_URL, headers=headers, json={"inputs": text})
    response.raise_for_status()
    result = response.json()
    if isinstance(result, list):
        return result
    return [0.0] * 384
