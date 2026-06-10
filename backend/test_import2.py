import urllib.request
import urllib.parse
import os

# Read file
filepath = "D:/泗阳花名册.xlsx"
with open(filepath, "rb") as f:
    file_data = f.read()

boundary = b"boundary12345678"
body = (
    b"--" + boundary + b"\r\n"
    b'Content-Disposition: form-data; name="file"; filename="test.xlsx"\r\n'
    b"Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet\r\n"
    b"\r\n"
    + file_data +
    b"\r\n--" + boundary + b"--\r\n"
)

req = urllib.request.Request(
    "http://localhost:5173/api/sy-staff/import",
    data=body,
    method="POST"
)
req.add_header("Content-Type", "multipart/form-data; boundary=" + boundary.decode())

try:
    with urllib.request.urlopen(req) as resp:
        print("Status:", resp.status)
        print("Response:", resp.read().decode("utf-8"))
except urllib.error.HTTPError as e:
    print("HTTP Error:", e.code, e.reason)
    print("Body:", e.read().decode("utf-8"))
