import fitz

def extract_text(content: bytes) -> str:
    text = ""
    try:
        pdf_doc = fitz.open(stream=content, filetype="pdf")
        for page_num in range(len(pdf_doc)):
            page = pdf_doc.load_page(page_num)
            text += page.get_text()
    except Exception:
        text = content.decode('utf-8', errors='ignore')
        
    if not text.strip():
        raise ValueError("No extractable text found")
        
    return text
