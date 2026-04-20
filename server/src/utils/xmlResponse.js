const xml2js = require('xml2js')
const { Decimal } = require('@prisma/client/runtime/library')

function buildValue(value) {
  if (value === null || value === undefined) {
    return ''
  }
  if (value instanceof Date) {
    return value.toISOString()
  }
  // Use instanceof to handle Prisma's minified runtime where constructor.name !== 'Decimal'
  if (value instanceof Decimal) {
    return value.toString()
  }
  if (Array.isArray(value)) {
    return { items: { item: value.map(buildObj) } }
  }
  if (typeof value === 'object') {
    return buildObj(value)
  }
  return value
}

function buildObj(obj) {
  if (obj === null || obj === undefined) return ''
  if (typeof obj !== 'object' || obj instanceof Date) return buildValue(obj)
  const result = {}
  for (const [key, val] of Object.entries(obj)) {
    // Serialize orderDate as YYYY-MM-DD so HTML date inputs parse it correctly
    if (key === 'orderDate' && val instanceof Date) {
      result[key] = val.toISOString().split('T')[0]
    } else {
      result[key] = buildValue(val)
    }
  }
  return result
}

function sendXml(res, status, payload) {
  const builder = new xml2js.Builder({ rootName: 'response', headless: false, renderOpts: { pretty: false } })
  const xml = builder.buildObject(buildObj(payload))
  res.status(status).set('Content-Type', 'application/xml').send(xml)
}

module.exports = { sendXml }
