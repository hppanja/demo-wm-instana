import instana  # MUST be first import — monkey-patches flask and requests

from flask import Flask, request, Response
import requests as http_client
import xml.etree.ElementTree as ET
from lxml import etree
import json
import os

app = Flask(__name__)

BACKEND_URL = os.environ.get('BACKEND_URL', 'http://localhost:3001')

# Maps the first path segment to the XML root tag for request bodies.
# All tags sent to the backend are lowercase so normalizeTags behaviour is irrelevant.
ROOT_TAG_MAP = {
    'suppliers': 'supplier',
    'purchase-orders': 'purchaseorder',
}


def _build_xml_element(parent, key, value):
    el = ET.SubElement(parent, key.lower())
    if value is None:
        pass  # empty element
    elif isinstance(value, dict):
        for k, v in value.items():
            _build_xml_element(el, k, v)
    elif isinstance(value, list):
        items_el = ET.SubElement(el, 'items')
        for item in value:
            item_el = ET.SubElement(items_el, 'item')
            if isinstance(item, dict):
                for k, v in item.items():
                    _build_xml_element(item_el, k, v)
            else:
                item_el.text = str(item) if item is not None else None
    else:
        el.text = str(value)


def json_to_xml(data, root_tag):
    root = ET.Element(root_tag)
    if isinstance(data, dict):
        for k, v in data.items():
            _build_xml_element(root, k, v)
    return '<?xml version="1.0" encoding="UTF-8"?>' + ET.tostring(root, encoding='unicode')


def _element_to_python(el):
    children = list(el)
    if not children:
        text = el.text
        if text is None or text.strip() == '':
            return ''
        return text.strip()
    # Detect <items><item>...</item></items> list pattern
    if len(children) == 1 and children[0].tag == 'items':
        return [_element_to_python(child) for child in list(children[0])]
    # Otherwise treat as an object
    result = {}
    for child in children:
        result[child.tag] = _element_to_python(child)
    return result


def xml_to_python(xml_bytes):
    if not xml_bytes or not xml_bytes.strip():
        return {}
    try:
        root = etree.fromstring(xml_bytes)
        # Unwrap the <response> envelope — return its contents as the top-level dict
        if root.tag == 'response':
            result = {}
            for child in list(root):
                result[child.tag] = _element_to_python(child)
            return result
        return _element_to_python(root)
    except Exception as e:
        return {'error': 'Failed to parse backend response', 'message': str(e)}


def _get_forward_headers():
    skip = {'host', 'content-type', 'content-length', 'transfer-encoding'}
    headers = {k: v for k, v in request.headers if k.lower() not in skip}
    headers['Content-Type'] = 'application/xml'
    return headers


@app.route('/health', methods=['GET'])
def health_proxy():
    try:
        resp = http_client.get(f"{BACKEND_URL}/health", headers=_get_forward_headers(), timeout=5)
        data = xml_to_python(resp.content)
        return Response(json.dumps(data), status=resp.status_code, mimetype='application/json')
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
        xml_body = None

        if request.method in ('POST', 'PUT'):
            root_tag = ROOT_TAG_MAP.get(path.split('/')[0], 'request')
            raw = request.get_data(as_text=True)
            try:
                body = json.loads(raw) if raw and raw.strip() else {}
            except (json.JSONDecodeError, ValueError):
                body = {}
            xml_body = json_to_xml(body, root_tag)

        resp = http_client.request(
            method=request.method,
            url=f"{BACKEND_URL}/api/{path}",
            headers=headers,
            data=xml_body,
            params=request.args,
            timeout=30
        )

        data = xml_to_python(resp.content)
        return Response(json.dumps(data), status=resp.status_code, mimetype='application/json')

    except Exception as e:
        return Response(
            json.dumps({'error': 'Middleware proxy error', 'message': str(e)}),
            status=502,
            mimetype='application/json'
        )


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=3002, debug=False)
