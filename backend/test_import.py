import requests

url = 'http://localhost:5173/api/sy-staff/import'
with open('D:/泗阳花名册.xlsx', 'rb') as f:
    resp = requests.post(url, files={'file': ('泗阳花名册.xlsx', f, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')})
print('Status:', resp.status_code)
print('Response:', resp.text)
