"""Trusted immutable workflow only. No raw data, token, file ID or file name output.
The dedicated service account has a Reader ACL on the exact manuals folder,
no access to the parent vocabulary folder or other Drive records. This source
custody proof does not execute any candidate or persist/download an artifact.
"""
import hashlib
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

FOLDER_SHA = 'deccb6e9ed2feb38e6752163a9b5a721cec43ef496798ddacdf90f5706da595c'
NOVELLUS_ID_SHA = 'ed30386d4d6e04d0b8776ef64106ea611a9a72cdcec8d7e09396d6cb4276bb0b'
NOVELLUS_SHA = '6402ddbe2e0fc86e6d014b105cf15bbb28aea6693be094a12b25c51d91858722'
NOVELLUS_BYTES = 443654
MANIFEST_SHA = '18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5'
API = 'https://www.googleapis.com/drive/v3/files'
FOLDER_MIME = 'application/vnd.google-apps.folder'
PDF_MIME = 'application/pdf'
ID = re.compile(r'^[A-Za-z0-9_-]{10,128}$')
SHA = re.compile(r'^[a-f0-9]{64}$')

def digest(data):
    if isinstance(data, str):
        data = data.encode('utf-8')
    return hashlib.sha256(data).hexdigest()

class Held(Exception):
    pass

def need(ok, code):
    if not ok:
        raise Held(code)

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        raise Held('redirect-held')

def request_read(token, path, query, max_bytes):
    # Only these exact Drive HTTPS URLs and GET calls are constructed below.
    need(path == API or path.startswith(API + '/') and
         ID.fullmatch(path[len(API)+1:]), 'endpoint-held')
    need(type(max_bytes) is int and 0 < max_bytes <= 1024*1024, 'byte-bound-held')
    url = path + '?' + urllib.parse.urlencode(query)
    req = urllib.request.Request(url, method='GET', headers={
        'Authorization': 'Bearer ' + token, 'Accept': '*/*',
    })
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect())
    try:
        with opener.open(req, timeout=20) as response:
            need(response.status == 200 and response.geturl() == url, 'response-held')
            payload = response.read(max_bytes + 1)
            need(len(payload) <= max_bytes, 'response-size-held')
            return payload
    except urllib.error.HTTPError as exc:
        raise Held('drive-access-held-' + str(exc.code) if type(exc.code) is int and 100 <= exc.code <= 599 else 'drive-access-held') from None
    except Held:
        raise
    except Exception:
        raise Held('drive-transport-held') from None

def json_read(read, token, path, query):
    try:
        data = json.loads(read(token, path, query, 1024*1024))
        need(type(data) is dict, 'metadata-shape-held')
        return data
    except Held:
        raise
    except Exception:
        raise Held('metadata-shape-held') from None

def no_write(caps):
    return type(caps) is dict and all(caps.get(k) is False for k in
        ('canEdit','canShare','canDelete'))

def prove_source(token, folder, operation, read=request_read, *, verified_payload_sink=None):
    need(type(token) is str and 10 <= len(token) <= 8192 and
         '\n' not in token and '\r' not in token, 'token-missing-held')
    need(type(folder) is str and ID.fullmatch(folder) and digest(folder)==FOLDER_SHA, 'folder-identity-held')
    need(operation in ('metadata','novellus'), 'operation-held')
    anchor = json_read(read, token, API+'/'+folder, {
        'fields':'id,mimeType,trashed,capabilities(canListChildren,canAddChildren,canEdit,canShare,canDelete)'
    })
    caps = anchor.get('capabilities')
    need(anchor.get('id') == folder and anchor.get('mimeType') == FOLDER_MIME and
         anchor.get('trashed') is False and no_write(caps) and
         caps.get('canListChildren') is True and caps.get('canAddChildren') is False,
         'folder-readonly-held')
    listing = json_read(read, token, API, {
        'q': "'"+folder+"' in parents and trashed = false",
        'pageSize': '100',
        'fields':'nextPageToken,incompleteSearch,files(id,mimeType,size,sha256Checksum,parents,trashed,capabilities(canDownload,canEdit,canShare,canDelete))',
    })
    rows = listing.get('files')
    need(listing.get('incompleteSearch') is False and not listing.get('nextPageToken') and
         type(rows) is list and 1 <= len(rows) <= 100, 'folder-inventory-incomplete-held')
    seen = set()
    for row in rows:
        need(type(row) is dict and type(row.get('id')) is str and ID.fullmatch(row['id']) and
             row['id'] not in seen and row.get('parents') == [folder] and row.get('mimeType') == PDF_MIME and
             row.get('trashed') is False and no_write(row.get('capabilities')) and
             row['capabilities'].get('canDownload') is True and
             type(row.get('sha256Checksum')) is str and SHA.fullmatch(row['sha256Checksum']) and
             type(row.get('size')) is str and re.fullmatch(r'[1-9][0-9]{0,8}',row['size']),
             'folder-child-scope-held')
        seen.add(row['id'])
    matches = [row for row in rows if row['sha256Checksum'] == NOVELLUS_SHA]
    need(len(matches) == 1 and digest(matches[0]['id']) == NOVELLUS_ID_SHA and
         matches[0]['size'] == str(NOVELLUS_BYTES), 'exact-novellus-source-held')
    receipt = {'stage':'private-drive-source-custody','mode':operation,'readonly':True,
               'folderChildren':len(rows),'exactSourceSHA':NOVELLUS_SHA,
               'exactSourceBytes':NOVELLUS_BYTES,'manifestSHA':MANIFEST_SHA,
               'bytesRead':False,'rawRetained':False,'runtimeAcceptance':False}
    if operation == 'novellus':
        # Exact child ID came from the verified, complete, single-folder
        # listing; hash and exact bounded bytes independently rechecked.
        file_id = matches[0]['id']
        payload = read(token, API+'/'+file_id, {'alt':'media'}, NOVELLUS_BYTES)
        need(type(payload) is bytes and len(payload) == NOVELLUS_BYTES and
             payload.startswith(b'%PDF-') and digest(payload) == NOVELLUS_SHA,
             'exact-novellus-bytes-held')
        receipt['bytesRead'] = True
        if verified_payload_sink is not None:
            verified_payload_sink(payload)
            receipt['rawRetained'] = True
        del payload
    return receipt

def main():
    try:
        # Do not leave a token in any child process (the script has no child).
        token = os.environ.pop('PRIVATE_DRIVE_ACCESS_TOKEN','')
        folder = os.environ.pop('PRIVATE_DRIVE_FOLDER_ID','')
        operation = os.environ.pop('DRIVE_OPERATION','')
        receipt = prove_source(token, folder, operation)
        del token, folder
        print(json.dumps(receipt, sort_keys=True))
        return 0
    except Held as exc:
        print(json.dumps({'stage':'private-drive-source-held','code':str(exc),
                          'runtimeAcceptance':False}),file=sys.stderr)
        return 1
    except Exception:
        print('{"stage":"private-drive-source-held","code":"unexpected-held","runtimeAcceptance":false}',file=sys.stderr)
        return 1

if __name__ == '__main__':
    sys.exit(main())
