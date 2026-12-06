const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, './.env') });
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const statusMonitor = require('express-status-monitor');

const app = express();
const PORT = process.env.PORT || 1012;

// Middleware
app.use(statusMonitor()); // Adds performance monitoring at /status

// Request Logger
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} - IP: ${req.ip}`);
    next();
});

app.use(helmet({
    contentSecurityPolicy: false // Disabled for testing/ngrok compatibility
}));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10000,
    message: { error: 'Rate limit exceeded.' }
});
app.use('/api/', limiter);

app.use(cors({ origin: '*', methods: ['GET', 'POST'], credentials: true }));
app.use(bodyParser.json());
app.use(express.static('public'));

const { generateResponse, SUGGESTED_QUESTIONS } = require('./aiEngine');

// Suggested Questions Endpoint
app.get('/api/ai/suggestions', (req, res) => {
    res.json({ suggestions: SUGGESTED_QUESTIONS });
});

// Dedicated Local AI Chat Endpoint (JSON)
app.post('/api/chat', (req, res) => {
    const { message } = req.body;
    if (!message) {
        return res.status(400).json({ error: 'Message is required for chat.' });
    }
    const reply = generateResponse(message);
    res.json({ reply });
});

// Streaming Chatbot API Endpoint (Dedicated Scratch AI - Zero External API)
app.post('/api/chat/stream', async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) {
            return res.status(400).json({ error: 'Message is required for chat.' });
        }

        const fullReply = generateResponse(message);

        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        const words = fullReply.split(' ');
        for (let i = 0; i < words.length; i += 4) {
            const chunkText = words.slice(i, i + 4).join(' ') + (i + 4 < words.length ? ' ' : '');
            res.write(`data: ${JSON.stringify({ text: chunkText })}\n\n`);
        }
        res.write('data: [DONE]\n\n');
        res.end();
    } catch (error) {
        console.error('Error with Local AI Stream:', error);
        if (!res.headersSent) {
            res.status(500).json({ error: error.message || 'Error processing your request' });
        } else {
            res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
            res.end();
        }
    }
});

const nodemailer = require('nodemailer');

// Questions API Endpoint
app.post('/api/ask-doctor', async (req, res) => {
    try {
        const { email, title, details, priority } = req.body;
        
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: 'harshitmehta1314@gmail.com',
                pass: '123' // Placeholder
            }
        });

        const mailOptions = {
            from: email,
            to: 'harshitmehta1314@gmail.com',
            subject: `[${priority ? priority.toUpperCase() : 'ROUTINE'}] Doctor Question: ${title}`,
            text: `New question from ${email}:\n\nPriority: ${priority}\nTitle: ${title}\n\nDetails:\n${details}`
        };

        if (transporter.options.auth.pass === '123') {
            console.log("Mock Mode Active: Bypassing actual email for placeholder password.");
            await new Promise(resolve => setTimeout(resolve, 800));
        } else {
            await transporter.sendMail(mailOptions);
        }
        
        res.status(200).json({ success: true, message: 'Question sent to doctor!' });
    } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({ error: 'Failed to send question.' });
    }
});

// Mock Database for Phase 2 Implementation
const physiologicalLogs = [];

// Advanced Triage Engine: Log Glucose
app.post('/api/v1/logs/glucose', (req, res) => {
    const { userId, glucoseValue, timestamp, contextTags, notes } = req.body;
    
    if (!glucoseValue) return res.status(400).json({ error: 'Glucose value is required.' });

    const logEntry = {
        id: Date.now().toString(),
        userId: userId || 'anonymous',
        glucoseValue: Number(glucoseValue),
        timestamp: timestamp || new Date().toISOString(),
        contextTags: contextTags || [],
        notes: notes || ''
    };
    
    physiologicalLogs.push(logEntry);

    // Triage Logic
    let triageStatus = 'Normal';
    let alertMessage = null;
    let triageLevel = 'success'; // success, warning, danger

    if (logEntry.glucoseValue < 70) {
        triageStatus = 'Hypoglycemia';
        alertMessage = 'CRITICAL: Severe Hypoglycemia detected. Please apply the 15-15 rule immediately (consume 15g of fast-acting carbs and check again in 15 mins).';
        triageLevel = 'danger';
    } else if (logEntry.glucoseValue > 250) {
        triageStatus = 'Severe Hyperglycemia';
        alertMessage = 'WARNING: Severe Hyperglycemia. Please check for ketones and consider administering correction insulin if prescribed.';
        triageLevel = 'danger';
    } else if (logEntry.glucoseValue > 180 && !logEntry.contextTags.includes('Post-Meal')) {
        triageStatus = 'High (Fasting/Random)';
        alertMessage = 'Notice: Elevated glucose levels detected outside of post-meal window.';
        triageLevel = 'warning';
    } else if (logEntry.glucoseValue > 180 && logEntry.contextTags.includes('Post-Meal')) {
        triageStatus = 'Elevated (Post-Meal)';
        triageLevel = 'warning';
    }

    logEntry.triageStatus = triageStatus;
    logEntry.triageLevel = triageLevel;

    res.status(201).json({
        success: true,
        data: logEntry,
        alert: alertMessage
    });
});

// Trend Analysis Engine: Time-in-Range (TIR)
app.get('/api/v1/logs/analytics/tir', (req, res) => {
    const window = req.query.window || '7d'; // Mocked window
    
    // Calculate TIR from mock db
    const totalReadings = physiologicalLogs.length;
    if (totalReadings === 0) {
        return res.json({ timeInRangePercentage: 0, timeBelowRange: 0, timeAboveRange: 0, actionableInsights: ["No data available. Please log readings."] });
    }

    let inRange = 0, below = 0, above = 0;
    physiologicalLogs.forEach(log => {
        if (log.glucoseValue < 70) below++;
        else if (log.glucoseValue <= 180) inRange++;
        else above++;
    });

    res.json({
        timeInRangePercentage: Math.round((inRange / totalReadings) * 100),
        timeBelowRange: Math.round((below / totalReadings) * 100),
        timeAboveRange: Math.round((above / totalReadings) * 100),
        actionableInsights: [
            above > below ? "You have a trend of elevated readings. Consider adjusting carbohydrate intake." : "Your levels are well managed.",
            "Maintain consistent logging for better trend analysis."
        ],
        logs: physiologicalLogs // Send recent logs to populate UI
    });
});

// Mock Export endpoint
app.get('/api/v1/reports/export', (req, res) => {
    res.setHeader('Content-disposition', 'attachment; filename=clinical_report.csv');
    res.set('Content-Type', 'text/csv');
    
    let csv = 'Timestamp,Glucose Value (mg/dL),Context,Triage Status,Notes\n';
    physiologicalLogs.forEach(log => {
        csv += `${log.timestamp},${log.glucoseValue},"${log.contextTags.join(', ')}",${log.triageStatus},"${log.notes}"\n`;
    });
    
    res.status(200).send(csv);
});

// Clinical Report / Lab Upload Store
const uploadedReports = [];

app.post('/api/v1/reports/upload', express.json({ limit: '10mb' }), (req, res) => {
    const { fileName, fileType, fileSize, notes, category } = req.body;
    if (!fileName) {
        return res.status(400).json({ error: 'File name is required.' });
    }
    const record = {
        id: Date.now().toString(),
        fileName,
        fileType: fileType || 'application/octet-stream',
        fileSize: fileSize || 0,
        category: category || 'Lab Report',
        notes: notes || '',
        uploadedAt: new Date().toISOString()
    };
    uploadedReports.unshift(record);
    res.status(201).json({ success: true, report: record });
});

app.get('/api/v1/reports/list', (req, res) => {
    res.json({ reports: uploadedReports });
});

// Start server
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

module.exports = app;
