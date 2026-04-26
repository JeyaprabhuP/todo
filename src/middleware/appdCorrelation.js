// Middleware to log AppDynamics correlation header (singularityheader) per request
const util = require('util');

function parseSingularityHeader(header) {
  // The header is an encoded key=value;... string. We'll do a simple parse for 'guid' and 'btid'
  const result = {};
  if (!header) return result;
  try {
    // header may look like: acctguid=...;ctrlguid=...;guid=REQUEST_GUID;btid=...;...
    const parts = header.split(';');
    parts.forEach(p => {
      const [k, v] = p.split('=');
      if (k && v) result[k.trim()] = v.trim();
    });
  } catch (err) {
    // ignore parse errors
  }
  return result;
}

module.exports = function appdCorrelationMiddleware(req, res, next) {
  const sh = req.headers['singularityheader'] || req.headers['singularity-header'] || req.headers['singularityHeader'];
  const parsed = parseSingularityHeader(sh);
  const appd_guid = parsed.guid || parsed.REQUEST_GUID || null;
  const btid = parsed.btid || parsed.BT_ID || null;

  // Attach to request for handlers
  req.appd = req.appd || {};
  if (appd_guid) req.appd.txn_guid = appd_guid;
  if (btid) req.appd.bt_id = btid;

  // Log start of request with correlation info for easy searching
  console.info('[appd-correlation] incoming', req.method, req.originalUrl, 'txn_guid=', appd_guid, 'btid=', btid);

  // Also add a finish listener to log when response finishes
  res.on('finish', () => {
    console.info('[appd-correlation] finished', req.method, req.originalUrl, 'status=', res.statusCode, 'txn_guid=', appd_guid);
  });

  next();
};
