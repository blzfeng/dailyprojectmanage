import http.client
import mimetypes
import os

def encode_multipart_formdata(fields):
    LIMIT = '----------ThIs_Is_tHe_bouNdaRY_$'
    CRLF = '\r\n'
    L = []
    for (key, value) in fields:
        L.append('--' + LIMIT)
        L.append('Content-Disposition: form-data; name="%s"; filename="%s"' % (key, 'test.xlsx'))
        L.append('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
        L.append('')
        if isinstance(value, bytes):
            pass
        else:
            value = value.encode('utf-8')
        # Put the bytes in directly
        body_str = CRLF.join(L).encode('utf-8') + CRLF.encode('utf-8') + value + (CRLF + '--' + LIMIT + '--' + CRLF).encode('utf-8')
        content_type = 'multipart/form-data; boundary=%s' % LIMIT
        return body_str, content_type

filepath = "D:/泗阳花名册.xlsx"
with open(filepath, "rb") as f:
    file_data = f.read()

body, content_type = encode_multipart_formdata([('file', file_data)])

conn = http.client.HTTPConnection('localhost', 5173)
conn.request('POST', '/api/sy-staff/import', body, {'Content-Type': content_type})
resp = conn.getresponse()
print('Status:', resp.status)
print('Body:', resp.read().decode('utf-8', errors='replace'))
