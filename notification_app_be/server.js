require("dotenv").config();
const express = require("express");
const axios   = require("axios");
const cors    = require("cors");
const { PriorityInbox } = require("./priority_inbox");

const app = express();
app.use(express.json());
app.use(cors({ origin: "*", methods: ["GET", "POST", "OPTIONS"], allowedHeaders: ["Content-Type", "Authorization"] }));
app.options("*", cors());

const PORT     = process.env.PORT || 5000;
const EXT_BASE = "http://4.224.186.213/evaluation-service";

// ── Token store (in-memory, refreshed automatically) ──────────────────────
let tokenCache = {
  token:     process.env.ACCESS_TOKEN || "",
  expiresAt: 0,   // epoch ms — 0 forces refresh on first 401
};

// Credentials embedded in the JWT (clientID / clientSecret from payload)
const CLIENT_ID     = "b05d1f37-8b1c-4ec4-858d-12622c03f724";
const CLIENT_SECRET = "uAVVSMdsDWhmdfTa";
const AUTH_URL      = `${EXT_BASE}/auth`;

async function refreshToken() {
  console.log("[token] refreshing...");
  const { data } = await axios.post(AUTH_URL, {
    email:        "subhashmanepallisubhash@gmail.com",
    name:         "m subhash",
    rollNo:       "23481a54a2",
    accessCode:   "eJdCuC",
    clientID:     CLIENT_ID,
    clientSecret: CLIENT_SECRET,
  }, { timeout: 8000 });

  // Response shape: { token_type, access_token, expires_in }
  tokenCache.token     = data.access_token;
  tokenCache.expiresAt = Date.now() + (data.expires_in - 60) * 1000; // 60s buffer
  console.log("[token] refreshed, expires in", data.expires_in, "s");
  return tokenCache.token;
}

function isTokenExpired() {
  return Date.now() >= tokenCache.expiresAt;
}

async function getToken() {
  if (isTokenExpired()) await refreshToken();
  return tokenCache.token;
}

// ── Axios instance with auto-retry on 401 ─────────────────────────────────
const api = axios.create({ baseURL: EXT_BASE, timeout: 8000 });

api.interceptors.request.use(async config => {
  config.headers["Authorization"] = `Bearer ${await getToken()}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  async err => {
    const status = err.response?.status;
    if (status === 401 && !err.config._retried) {
      err.config._retried = true;
      tokenCache.expiresAt = 0;           // force refresh
      err.config.headers["Authorization"] = `Bearer ${await getToken()}`;
      return api(err.config);
    }
    return Promise.reject(err);
  }
);

// ── Local fallback data ────────────────────────────────────────────────────
const now = Date.now();
const LOCAL_STORE = [
  { id:"1",  type:"Placement", title:"Google On-Campus Drive",        timestamp: new Date(now -  1*3600000).toISOString() },
  { id:"2",  type:"Result",    title:"Semester 6 Results Declared",   timestamp: new Date(now -  2*3600000).toISOString() },
  { id:"3",  type:"Event",     title:"Tech Fest 2025",                timestamp: new Date(now -  3*3600000).toISOString() },
  { id:"4",  type:"Placement", title:"Microsoft Hiring",              timestamp: new Date(now -  5*3600000).toISOString() },
  { id:"5",  type:"Event",     title:"Hackathon Registration",        timestamp: new Date(now -  6*3600000).toISOString() },
  { id:"6",  type:"Result",    title:"Mid-Sem Marks Updated",         timestamp: new Date(now -  8*3600000).toISOString() },
  { id:"7",  type:"Placement", title:"Amazon SDE Internship",         timestamp: new Date(now - 10*3600000).toISOString() },
  { id:"8",  type:"Event",     title:"Cultural Night",                timestamp: new Date(now - 12*3600000).toISOString() },
  { id:"9",  type:"Result",    title:"Project Evaluation Scores",     timestamp: new Date(now - 14*3600000).toISOString() },
  { id:"10", type:"Event",     title:"Guest Lecture: AI in Industry", timestamp: new Date(now - 16*3600000).toISOString() },
  { id:"11", type:"Placement", title:"Infosys Pool Campus",           timestamp: new Date(now - 20*3600000).toISOString() },
  { id:"12", type:"Event",     title:"Sports Day",                    timestamp: new Date(now - 22*3600000).toISOString() },
  { id:"13", type:"Result",    title:"Attendance Report",             timestamp: new Date(now - 24*3600000).toISOString() },
  { id:"14", type:"Placement", title:"TCS NQT Results",               timestamp: new Date(now - 26*3600000).toISOString() },
  { id:"15", type:"Event",     title:"Workshop: Cloud Computing",     timestamp: new Date(now - 30*3600000).toISOString() },
  { id:"16", type:"Placement", title:"Wipro Elite NTH Drive",         timestamp: new Date(now - 32*3600000).toISOString() },
  { id:"17", type:"Result",    title:"Lab Exam Results Published",    timestamp: new Date(now - 36*3600000).toISOString() },
  { id:"18", type:"Event",     title:"Alumni Meet 2025",              timestamp: new Date(now - 40*3600000).toISOString() },
  { id:"19", type:"Placement", title:"Deloitte UST Hiring",           timestamp: new Date(now - 44*3600000).toISOString() },
  { id:"20", type:"Result",    title:"Backlog Exam Schedule",         timestamp: new Date(now - 48*3600000).toISOString() },
];

// ── Helpers ────────────────────────────────────────────────────────────────
function normalize(n) {
  return { id: n.ID, type: n.Type, title: n.Message, timestamp: n.Timestamp };
}

function applyFilter(list, type) {
  if (!type) return list;
  return list.filter(n => n.type.toLowerCase() === type.toLowerCase());
}

async function fetchExternal(params) {
  const { data } = await api.get("/notifications", { params });
  return (data.notifications || []).map(normalize);
}

// ── Routes ─────────────────────────────────────────────────────────────────

app.get("/.well-known/appspecific/com.chrome.devtools.json", (_req, res) => res.json({}));

app.get("/health", (_req, res) => res.json({ status: "ok", port: PORT }));

// GET /notifications?type=Placement&page=1&pageSize=20
app.get("/notifications", async (req, res) => {
  const { type, page = 1, pageSize = 20 } = req.query;
  try {
    const params = { pageSize };
    if (type) params.type = type;
    if (page) params.page = page;
    const notifications = await fetchExternal(params);
    res.json({ notifications, source: "external" });
  } catch (err) {
    console.error("[/notifications] external failed, using local:", err.message);
    const filtered  = applyFilter(LOCAL_STORE, type);
    const p = parseInt(page), ps = parseInt(pageSize);
    const paginated = filtered.slice((p - 1) * ps, p * ps);
    res.json({ notifications: paginated, source: "local", total: filtered.length });
  }
});

// GET /notifications/priority?n=10&type=Placement
app.get("/notifications/priority", async (req, res) => {
  const { n = 10, type } = req.query;
  const topN = Math.min(parseInt(n) || 10, 50);
  let raw;
  try {
    const params = { pageSize: 100 };
    if (type) params.type = type;
    raw = await fetchExternal(params);
  } catch (err) {
    console.error("[/notifications/priority] external failed, using local:", err.message);
    raw = applyFilter(LOCAL_STORE, type);
  }
  const inbox = new PriorityInbox(topN);
  inbox.load(raw);
  res.json({ top: topN, notifications: inbox.getTop() });
});

// ── Start ──────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Backend running → http://localhost:${PORT}`);
  console.log(`   /health                     → health check`);
  console.log(`   /notifications              → all notifications`);
  console.log(`   /notifications/priority?n=10 → top-N priority`);
});
