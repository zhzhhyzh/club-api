// Import necessary modules
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require("uuid");

// Helper function to ensure directory and file exist
const ensureLogFile = (filePath) => {
  const dir = path.dirname(filePath);

  // Ensure directory exists
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  // Ensure file exists
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, '[]'); // Initialize as an empty JSON array
  }
};

// Create a logger function
const logger = (req, res, next) => {
  const startTime = Date.now();

  // Generate a unique ID for the request
  const request_id = uuidv4();
  req.request_id = request_id;

  // Log incoming request details
  const { method, url, headers, body } = req;
  const logEntry = {
    timestamp: new Date().toLocaleString('en-MY', { timeZone: 'Asia/Kuala_Lumpur' }),
    request_id,
    incomingRequest: {
      method,
      url,
      headers,
      body,
    },
  };

  // Log outgoing response details
  const originalSend = res.send;
  let responseBody;
  res.send = function (body) {
    responseBody = body;
    return originalSend.apply(this, arguments);
  };

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    logEntry.outgoingResponse = {
      statusCode: res.statusCode,
      headers: res.getHeaders(),
      body: responseBody,
    };
    logEntry.durationMs = duration;

    // Log to the console
    console.log(JSON.stringify(logEntry, null, 2));

    // Determine log file name based on the current date
    const date = new Date();
    const logFileName = `log-${date.getDate()}-${date.getMonth() + 1}-${date.getFullYear()}.json`;
    const logFilePath = path.join(__dirname, 'logs', logFileName);

    // Ensure log directory and file exist
    ensureLogFile(logFilePath);

    // Append log entry to the file
    fs.readFile(logFilePath, 'utf8', (err, data) => {
      if (err) {
        console.error('Failed to read log file:', err);
        return;
      }

      let logs;
      try {
        logs = JSON.parse(data);
      } catch (parseErr) {
        console.error('Failed to parse log file:', parseErr);
        logs = [];
      }

      logs.push(logEntry);

      fs.writeFile(logFilePath, JSON.stringify(logs, null, 2), (writeErr) => {
        if (writeErr) console.error('Failed to write log:', writeErr);
      });
    });
  });

  next();
};

module.exports = logger;
