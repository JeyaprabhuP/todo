const { getTracer } = require('../utils/otelHelper');

const tracer = getTracer();

module.exports = function otelLogger(req, res, next) {
  if (!tracer || typeof tracer.startActiveSpan !== 'function') {
    // If tracer isn't available, no-op and continue
    return next();
  }

  tracer.startActiveSpan('http.server', { attributes: { 'http.method': req.method, 'http.url': req.originalUrl } }, (span) => {
    // attach AppDynamics correlation info if present
    try {
      if (req.appd && req.appd.txn_guid) span.setAttribute('appd.txn_guid', req.appd.txn_guid);
      if (req.appd && req.appd.bt_id) span.setAttribute('appd.bt_id', req.appd.bt_id);
    } catch (e) {
      // ignore attribute errors
    }

    res.on('finish', () => {
      try {
        span.setAttribute('http.status_code', res.statusCode);
        span.addEvent('http.response_sent');
      } catch (e) {
        // ignore
      }
      span.end();
    });

    next();
  });
};
