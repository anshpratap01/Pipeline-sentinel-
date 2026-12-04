// backend/index.js
require('dotenv').config();
const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const axios = require('axios');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const fetch = require('node-fetch'); // Using node-fetch v2

const app = express();
const PORT = process.env.PORT || 3001;

// ========= FAKE IN-MEMORY DATABASES =========
const analysesDB = [];
const predictionsDB = [];

// ========= MIDDLEWARE SETUP =========
// This single body parser handles all JSON requests, including webhooks.
app.use(express.json());

app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
}));
app.use(cookieParser());
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-only-insecure-session-secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 24 * 60 * 60 * 1000
  }
}));

// ========= GITHUB & AI SETUP =========
const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const model = GEMINI_API_KEY
  ? new GoogleGenerativeAI(GEMINI_API_KEY).getGenerativeModel({ model: GEMINI_MODEL })
  : null;
if (!GEMINI_API_KEY) console.warn('WARN: GEMINI_API_KEY not set - failed-build AI analysis is disabled.');
if (!GITHUB_CLIENT_ID || !GITHUB_CLIENT_SECRET) console.warn('WARN: GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET not set - GitHub login will not work until you add them to backend/.env.');

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    githubOAuthConfigured: Boolean(GITHUB_CLIENT_ID && GITHUB_CLIENT_SECRET),
    geminiConfigured: Boolean(GEMINI_API_KEY),
    patConfigured: Boolean(process.env.GITHUB_PERSONAL_ACCESS_TOKEN),
  });
});

// ========= DEMO MODE (works without GitHub / Gemini keys) =========
const DEMO_AVATAR = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="20" fill="#0891b2"/><text x="20" y="26" font-size="16" text-anchor="middle" fill="white" font-family="sans-serif">D</text></svg>'
);
const DEMO_REPOS = [
  { id: 900001, name: 'payments-api', full_name: 'demo-org/payments-api', private: false, html_url: '#', description: 'Demo repository' },
  { id: 900002, name: 'web-dashboard', full_name: 'demo-org/web-dashboard', private: false, html_url: '#', description: 'Demo repository' },
];
const DEMO_PRS = [
  { repoId: 900001, prNumber: 42, prTitle: 'Refactor payment retry logic', lines_added: 640, lines_deleted: 120, files_changed: 18, commits: 9, comments: 6 },
  { repoId: 900001, prNumber: 43, prTitle: 'Fix typo in README', lines_added: 2, lines_deleted: 1, files_changed: 1, commits: 1, comments: 0 },
  { repoId: 900002, prNumber: 17, prTitle: 'Upgrade charting library', lines_added: 210, lines_deleted: 180, files_changed: 7, commits: 3, comments: 2 },
];
const DEMO_ANALYSES = [
  {
    repoId: 900001, repoFullName: 'demo-org/payments-api', githubRunId: 7781234501,
    conclusion: 'The test job failed because jest could not resolve the module "../utils/currency". The file was renamed to currencyUtils.ts in this commit but one import was not updated.',
    suggestion: 'Update the import in src/services/refund.ts to "../utils/currencyUtils", or add a re-export in utils/currency.ts. Run npm test locally before pushing.',
    rawLog: "Run npm test\n> payments-api@1.4.0 test\n> jest\n\nFAIL src/services/refund.test.ts\n  Test suite failed to run\n\n    Cannot find module '../utils/currency' from 'src/services/refund.ts'\n\nTest Suites: 1 failed, 23 passed, 24 total\nError: Process completed with exit code 1.",
  },
  {
    repoId: 900002, repoFullName: 'demo-org/web-dashboard', githubRunId: 7781299902,
    conclusion: 'The build step ran out of memory while type-checking (JavaScript heap out of memory).',
    suggestion: 'Set NODE_OPTIONS=--max-old-space-size=4096 in the workflow env, or enable "incremental" in tsconfig to reduce memory use.',
    rawLog: "Run npm run build\n> next build\n\nCreating an optimized production build ...\n<--- Last few GCs --->\nFATAL ERROR: Reached heap limit Allocation failed - JavaScript heap out of memory\nError: Process completed with exit code 134.",
  },
];
let demoSeeded = false;

async function seedDemoData() {
  if (demoSeeded) return;
  demoSeeded = true;
  for (const a of DEMO_ANALYSES) {
    analysesDB.push({ id: analysesDB.length + 1, status: 'failure', createdAt: new Date().toISOString(), ...a });
  }
  for (const pr of DEMO_PRS) {
    let riskScore;
    try {
      // Use the real ML prediction service for the risk score.
      const r = await axios.post('http://localhost:5000/predict', {
        lines_added: pr.lines_added, lines_deleted: pr.lines_deleted, files_changed: pr.files_changed,
        commits: pr.commits, comments: pr.comments,
      }, { timeout: 5000 });
      riskScore = r.data.risk_score;
    } catch (e) {
      console.warn('Prediction service unavailable for demo seed; using a placeholder score.');
      riskScore = Math.min(0.95, (pr.lines_added + pr.lines_deleted) / 1000);
    }
    predictionsDB.push({
      id: predictionsDB.length + 1, repoId: pr.repoId, prId: pr.repoId * 1000 + pr.prNumber,
      prNumber: pr.prNumber, prTitle: pr.prTitle, riskScore, status: 'Open', createdAt: new Date().toISOString(),
    });
  }
}

app.get('/api/auth/demo', async (req, res) => {
  await seedDemoData();
  req.session.demo = true;
  req.session.user = { id: 0, username: 'demo-user', avatar_url: DEMO_AVATAR };
  res.redirect('http://localhost:3000/dashboard');
});

app.get('/api/auth/logout', (req, res) => {
  req.session.destroy(() => res.redirect('http://localhost:3000/'));
});

// ========= AUTHENTICATION ROUTES =========
app.get('/api/auth/github', (req, res) => {
  if (!GITHUB_CLIENT_ID) {
    return res.status(500).send(
      '<body style="font-family:sans-serif;background:#111827;color:#e5e7eb;padding:2rem">' +
      '<h2>GitHub login is not configured yet</h2>' +
      '<p>Add <code>GITHUB_CLIENT_ID</code> and <code>GITHUB_CLIENT_SECRET</code> to <code>backend/.env</code> and restart the backend.</p>' +
      '<p><a style="color:#22d3ee" href="/api/auth/demo">Open the demo dashboard instead</a> &middot; ' +
      '<a style="color:#22d3ee" href="http://localhost:3000/">Back to home</a></p></body>'
    );
  }
  const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${GITHUB_CLIENT_ID}&scope=read:user%20repo%20workflow`;
  res.redirect(githubAuthUrl);
});

app.get('/api/auth/github/callback', async (req, res) => {
  const { code } = req.query;
  try {
    const tokenResponse = await axios.post('https://github.com/login/oauth/access_token', { client_id: GITHUB_CLIENT_ID, client_secret: GITHUB_CLIENT_SECRET, code }, { headers: { 'Accept': 'application/json' }});
    const { access_token } = tokenResponse.data;
    if (access_token) {
      req.session.accessToken = access_token;
      const userResponse = await axios.get('https://api.github.com/user', { headers: { 'Authorization': `token ${access_token}` }});
      req.session.user = { id: userResponse.data.id, username: userResponse.data.login, avatar_url: userResponse.data.avatar_url };
      res.redirect('http://localhost:3000/dashboard');
    } else {
      res.status(400).send('Failed to obtain access token.');
    }
  } catch (error) {
    console.error('Error during GitHub OAuth callback:', error.response ? error.response.data : error.message);
    res.status(500).send('Authentication failed.');
  }
});

// ========= WEBHOOK HANDLER =========
app.post('/api/webhooks/github', async (req, res) => {
    const event = req.body;
    const eventType = req.headers['x-github-event'];
    console.log(`Received webhook event: ${eventType}`);

    // --- Handler for Workflow Run (Build Failure) ---
    if (eventType === 'workflow_run' && event.action === 'completed' && event.workflow_run.conclusion === 'failure') {
        const workflowRun = event.workflow_run;
        const repoFullName = event.repository.full_name;
        
        console.log(`Processing failed workflow run ${workflowRun.id} for repo ${repoFullName}`);

        try {
            const placeholderToken = process.env.GITHUB_PERSONAL_ACCESS_TOKEN;
            if (!placeholderToken) {
              console.error("No Personal Access Token found in .env to process webhook.");
              return res.status(400).send("Cannot process webhook without authentication context.");
            }

            const jobsUrl = workflowRun.jobs_url;
            const jobsResponse = await axios.get(jobsUrl, {
                headers: { 'Authorization': `token ${placeholderToken}`, 'Accept': 'application/vnd.github.v3+json' }
            });
            const failedJob = jobsResponse.data.jobs.find(job => job.conclusion === 'failure');

            if (!failedJob) {
                console.log('No specific failed job found.');
                return res.status(200).send('No failed job to analyze.');
            }

            const logUrl = `https://api.github.com/repos/${repoFullName}/actions/jobs/${failedJob.id}/logs`;
            const logRedirectResponse = await axios.get(logUrl, {
                headers: { 'Authorization': `token ${placeholderToken}`},
                maxRedirects: 0,
                validateStatus: status => status === 302
            }).catch(err => err.response);

            const actualLogUrl = logRedirectResponse.headers.location;
            const logTextResponse = await fetch(actualLogUrl);
            const logText = await logTextResponse.text();

            const prompt = `
                You are an expert software development assistant. Analyze the following CI/CD error log and provide a concise root cause and a suggested fix.
                Format your response as a JSON object with two keys: "conclusion" and "suggestion".

                Log:
                ---
                ${logText.substring(0, 30000)} 
                ---
            `;

            if (!model) throw new Error('GEMINI_API_KEY is not set; cannot analyze the failure log.');
            const result = await model.generateContent(prompt);
            const responseText = await result.response.text();
            const analysis = JSON.parse(responseText.replace(/```json|```/g, '').trim());

            console.log('AI Analysis:', analysis);

            const newAnalysis = {
                id: analysesDB.length + 1,
                repoId: event.repository.id,
                repoFullName: event.repository.full_name,
                githubRunId: workflowRun.id,
                status: workflowRun.conclusion,
                conclusion: analysis.conclusion,
                suggestion: analysis.suggestion,
                rawLog: logText.substring(0, 30000),
                createdAt: new Date().toISOString(),
            };
            analysesDB.push(newAnalysis);
            console.log(`SUCCESS: Saved analysis for run ${workflowRun.id} to in-memory DB.`);

        } catch (error) {
            console.error('Error processing workflow_run webhook:', error.response ? error.response.data : error.message);
        }
    }
    // --- Handler for Pull Request (Prediction) ---
    else if (eventType === 'pull_request' && (event.action === 'opened' || event.action === 'synchronize')) {
        const pr_summary = event.pull_request;
        console.log(`Processing PR #${pr_summary.number} for prediction.`);

        try {
            // BEST PRACTICE: Fetch the full PR object to ensure all data is present.
            const placeholderToken = process.env.GITHUB_PERSONAL_ACCESS_TOKEN;
            if (!placeholderToken) {
              console.error("No Personal Access Token found to fetch full PR details.");
              return res.status(400).send("Cannot process webhook without authentication context.");
            }

            const pr_response = await axios.get(pr_summary.url, {
                headers: { 'Authorization': `token ${placeholderToken}` }
            });
            const pr = pr_response.data; // Use this full, detailed PR object from now on.

            const features = {
                lines_added: pr.additions,
                lines_deleted: pr.deletions,
                files_changed: pr.changed_files
            };
            
            // ADDED FOR DEBUGGING: Log the exact object we are sending.
            console.log('Sending features to prediction service:', features);

            const predictionResponse = await axios.post('http://localhost:5000/predict', features);
            const { risk_score } = predictionResponse.data;

            console.log(`Received risk score: ${risk_score} for PR #${pr.number}`);

            const newPrediction = {
                id: predictionsDB.length + 1,
                repoId: event.repository.id,
                prId: pr.id,
                prNumber: pr.number,
                prTitle: pr.title,
                riskScore: risk_score,
                status: 'Open',
                createdAt: new Date().toISOString(),
            };
            predictionsDB.push(newPrediction);
            console.log(`SUCCESS: Saved prediction for PR #${pr.number} to in-memory DB.`);

        } catch (error) {
            console.error('Error processing pull_request webhook:', error.response ? error.response.data : error.message);
        }
    }

    res.status(200).send('Webhook received.');
});


// ========= PROTECTED API ROUTES =========
const isAuthenticated = (req, res, next) => {
  if (req.session.user) { next(); } else { res.status(401).json({ message: 'Unauthorized' }); }
};

app.get('/api/user', isAuthenticated, (req, res) => {
  res.json(req.session.user);
});

app.get('/api/repos', isAuthenticated, async (req, res) => {
    if (req.session.demo) return res.json(DEMO_REPOS);
    try {
        const reposResponse = await axios.get('https://api.github.com/user/repos?sort=updated&per_page=100', { headers: { 'Authorization': `token ${req.session.accessToken}` }});
        res.json(reposResponse.data);
    } catch (error) {
        console.error('Error fetching repositories:', error.message);
        res.status(500).send('Failed to fetch repositories.');
    }
});

app.get('/api/analyses/:repoId', isAuthenticated, (req, res) => {
    const { repoId } = req.params;
    const repoAnalyses = analysesDB.filter(analysis => analysis.repoId == parseInt(repoId));
    res.json(repoAnalyses);
});

app.get('/api/predictions/:repoId', isAuthenticated, (req, res) => {
    const { repoId } = req.params;
    const repoPredictions = predictionsDB.filter(p => p.repoId == parseInt(repoId) && p.status === 'Open');
    res.json(repoPredictions);
});

app.listen(PORT, () => {
  console.log(`Backend server listening on http://localhost:${PORT}`);
});
