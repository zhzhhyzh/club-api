const { createLogger, transports, format } = require('winston');
const { combine, timestamp, label, prettyPrint } = format;

module.exports = function loggingRoute(req, res, next) {
  console.log("Here");
  try {
    const logger = createLogger({
      format: combine(
        timestamp(),
        prettyPrint()
      ),
      transports: [
        new transports.File({
          filename: 'combined.log',
          colorize: false,
          timestamp: true,
          json: true,
        })
      ],
      rejectionHandlers: [
        new transports.File({
          filename: 'rejections.log',
          colorize: false,
          timestamp: true,
          json: true,
          exitOnError: false
        })
      ]
    });


    logger.info('path > ' + req.originalUrl);
  } catch (err) {
    logger.info('server.handler.failed');
  }

  next();
  //return next();

};