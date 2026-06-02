from jose import jwt
import requests

secret = 'JWT_SECRET_KEY=8fK#29xP!matrix$Secure@2026JWT'
alg = 'HS256'
user_id = 'test-user-123'

# Create a token matching the backend environment
token = jwt.encode({'sub': user_id}, secret, algorithm=alg)
print('TOKEN:', token)

from pathlib import Path

pdf_path = Path('uploads/74e5939d-b823-412c-9c12-be0a31d4a459.pdf')

if pdf_path.exists():
    print('Using existing PDF:', pdf_path)
    files = {'file': (pdf_path.name, pdf_path.open('rb'), 'application/pdf')}
else:
    print('Existing PDF not found; using generated test PDF')
    pdf_bytes = b"%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Count 1 /Kids [3 0 R] >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n4 0 obj\n<< /Length 55 >>\nstream\nBT /F1 24 Tf 50 100 Td (Hello!) Tj ET\nendstream\nendobj\n5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\nxref\n0 6\n0000000000 65535 f \n0000000010 00000 n \n0000000060 00000 n \n0000000110 00000 n \n0000000210 00000 n \n0000000290 00000 n \ntrailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n360\n%%EOF"
    files = {'file': ('test.pdf', pdf_bytes, 'application/pdf')}

headers = {'Authorization': f'Bearer {token}'}

response = requests.post('http://127.0.0.1:8000/api/v1/upload/pdf', files=files, headers=headers, timeout=60)
print('STATUS:', response.status_code)
print('TEXT:', response.text)
