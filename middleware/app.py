import instana  # MUST be first import — monkey-patches flask and requests

from flask import Flask, request, Response
import requests as http_client
import json
import os
import xml.etree.ElementTree as ET
import urllib3

# Suppress the "InsecureRequestWarning" in the console
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

app = Flask(__name__)

BACKEND_URL = os.environ.get('BACKEND_URL', 'http://10.10.62.70:3001')
# BACKEND_URL = 'https://10.10.62.70:5543'

def _get_forward_headers():
    skip = {'host', 'content-type', 'content-length', 'transfer-encoding'}
    headers = {k: v for k, v in request.headers.items() if k.lower() not in skip}
    headers['Content-Type'] = 'application/json'
    return headers

def _xml_element_to_python(element):
    """Recursively convert an XML element to a Python object.

    Handles the xml2js array convention where arrays are encoded as
    <items><item>...</item><item>...</item></items>.
    """
    children = list(element)
    if not children:
        text = element.text
        return text.strip() if text else ''

    # Group children by tag to detect repeated elements
    tag_groups = {}
    for child in children:
        tag_groups.setdefault(child.tag, []).append(child)

    # All children share the 'item' tag → this is a list
    if list(tag_groups.keys()) == ['item']:
        return [_xml_element_to_python(c) for c in children]

    result = {}
    for tag, elements in tag_groups.items():
        if len(elements) == 1:
            result[tag] = _xml_element_to_python(elements[0])
        else:
            result[tag] = [_xml_element_to_python(e) for e in elements]

    # Unwrap xml2js array convention: { items: { item: [...] } } → [...]
    if 'items' in result:
        items_val = result['items']
        if isinstance(items_val, str):
            # Empty <items/> element means an empty array
            return []
        if isinstance(items_val, list):
            return items_val
        if isinstance(items_val, dict):
            item_val = items_val.get('item')
            if item_val is None:
                return []
            return item_val if isinstance(item_val, list) else [item_val]
        return []

    return result

def _xml_to_json_response(resp):
    """Convert an XML backend response to a JSON Response for the frontend."""
    try:
        root = ET.fromstring(resp.content)
        payload = _xml_element_to_python(root)
        return Response(json.dumps(payload), status=resp.status_code, mimetype='application/json')
    except ET.ParseError:
        return Response(resp.content, status=resp.status_code, mimetype='application/json')

def _make_response(resp):
    content_type = resp.headers.get('Content-Type', '')
    if 'xml' in content_type:
        return _xml_to_json_response(resp)
    return Response(resp.content, status=resp.status_code, mimetype='application/json')

@app.route('/health', methods=['GET'])
def health_proxy():
    try:
        resp = http_client.get(
            f"{BACKEND_URL}/health",
            headers=_get_forward_headers(),
            timeout=5,
            verify=False
        )
        return _make_response(resp)
    except Exception as e:
        return Response(
            json.dumps({'status': 'error', 'message': str(e)}),
            status=503,
            mimetype='application/json'
        )

@app.route('/api/<path:path>', methods=['GET', 'POST', 'PUT', 'DELETE'])
def api_proxy(path):
    try:
        headers = _get_forward_headers()
        raw_body = request.get_data()

        resp = http_client.request(
            method=request.method,
            url=f"{BACKEND_URL}/api/SCM/v1.0/{path}",
            headers=headers,
            data=raw_body,
            params=request.args,
            timeout=30,
            verify=False
        )

        return _make_response(resp)

    except Exception as e:
        return Response(
            json.dumps({'error': 'Middleware proxy error', 'message': str(e)}),
            status=502,
            mimetype='application/json'
        )

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=3002, debug=False)
