from pathlib import Path
import sys

pdf_path = Path(r"c:\Users\opemi\Desktop\My-Portfolio\document\ONAOPEMIPO ROBERTSSNRTECH.pdf")
out_path = Path(r"c:\Users\opemi\Desktop\My-Portfolio\tools\resume_text.txt")
text = ""

# Try pypdf first
try:
    from pypdf import PdfReader
    reader = PdfReader(str(pdf_path))
    for p in reader.pages:
        t = p.extract_text()
        if t:
            text += t + "\n"
except Exception:
    # Fallback to pdfminer
    try:
        from pdfminer.high_level import extract_text
        text = extract_text(str(pdf_path)) or ""
    except Exception as e:
        print("ERROR: Failed to extract text:", e, file=sys.stderr)
        sys.exit(2)

out_path.parent.mkdir(parents=True, exist_ok=True)
out_path.write_text(text, encoding='utf-8')
print(text)
