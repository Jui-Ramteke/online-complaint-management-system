import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json());

// Data directory setup
const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const COMPLAINTS_FILE = path.join(DATA_DIR, "complaints.json");
const FEEDBACK_FILE = path.join(DATA_DIR, "feedback.json");

// Default initial complaints data for seed
const initialComplaints = [
  {
    id: "CMP-2026-1001",
    title: "Portal Timeout During Exam Fee Payment",
    description: "I attempted to pay my semester exam fee via the online student portal. The transaction timed out on the payment gateway, amount was debited from my bank account, but complaint/receipt was not generated.",
    category: "Billing",
    priority: "High",
    status: "In Progress",
    createdBy: "std_rahul_99",
    userEmail: "rahul.v@student.edu",
    assignedTo: "agent_suresh",
    resolutionNote: "Contacted finance department to verify payment reference TXN889211. Transaction reconciliation under process.",
    createdAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
    slaHours: 48,
    statusHistory: [
      {
        id: "HIS-101",
        status: "Open",
        updatedBy: "std_rahul_99",
        timestamp: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
        note: "Complaint submitted by student."
      },
      {
        id: "HIS-102",
        status: "Assigned",
        updatedBy: "admin_central",
        timestamp: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
        note: "Assigned to Accounts Support Specialist Suresh."
      },
      {
        id: "HIS-103",
        status: "In Progress",
        updatedBy: "agent_suresh",
        timestamp: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
        note: "Initiated payment gateway audit with HDFC Bank Merchant desk."
      }
    ]
  },
  {
    id: "CMP-2026-1002",
    title: "Lab 3 WiFi Router Dropping Signal Frequently",
    description: "The access point in Computer Science Lab 3 continuously drops connection every 10 minutes, interrupting practical programming submissions and online IDE access.",
    category: "Infrastructure",
    priority: "Medium",
    status: "Open",
    createdBy: "std_ananya_21",
    userEmail: "ananya.k@student.edu",
    assignedTo: "Unassigned",
    resolutionNote: "",
    createdAt: new Date(Date.now() - 14 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 14 * 3600 * 1000).toISOString(),
    slaHours: 72,
    statusHistory: [
      {
        id: "HIS-201",
        status: "Open",
        updatedBy: "std_ananya_21",
        timestamp: new Date(Date.now() - 14 * 3600 * 1000).toISOString(),
        note: "Complaint submitted."
      }
    ]
  },
  {
    id: "CMP-2026-1003",
    title: "Database Server Connection Refused on ERP",
    description: "Critical server error: 'Connection refused to PostgreSQL database on port 5432' when faculty try to submit internal assignment grades.",
    category: "Technical",
    priority: "Critical",
    status: "Resolved",
    createdBy: "fac_dr_mehta",
    userEmail: "p.mehta@university.edu",
    assignedTo: "admin_devops",
    resolutionNote: "Restarted PostgreSQL service on server cluster nodes and expanded connection pool max limits from 100 to 300.",
    createdAt: new Date(Date.now() - 50 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    slaHours: 24,
    statusHistory: [
      {
        id: "HIS-301",
        status: "Open",
        updatedBy: "fac_dr_mehta",
        timestamp: new Date(Date.now() - 50 * 3600 * 1000).toISOString(),
        note: "Complaint submitted."
      },
      {
        id: "HIS-302",
        status: "In Progress",
        updatedBy: "admin_devops",
        timestamp: new Date(Date.now() - 40 * 3600 * 1000).toISOString(),
        note: "P1 Incident response team investigating DB socket overflow."
      },
      {
        id: "HIS-303",
        status: "Resolved",
        updatedBy: "admin_devops",
        timestamp: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
        note: "Database cluster restarted and pool capacity expanded."
      }
    ]
  },
  {
    id: "CMP-2026-1004",
    title: "Library ID Card Scanner Not Reading Barcodes",
    description: "The optical scanner at the digital entry turnstile fails to scan student ID cards with worn barcodes, causing long queues during peak hours.",
    category: "Service",
    priority: "Low",
    status: "Closed",
    createdBy: "std_rohit_44",
    userEmail: "rohit.m@student.edu",
    assignedTo: "lib_admin_priya",
    resolutionNote: "Replaced turnstile laser barcode module with upgraded omnidirectional QR/Barcode scanner.",
    createdAt: new Date(Date.now() - 90 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 3600 * 1000).toISOString(),
    slaHours: 96,
    statusHistory: [
      {
        id: "HIS-401",
        status: "Open",
        updatedBy: "std_rohit_44",
        timestamp: new Date(Date.now() - 90 * 3600 * 1000).toISOString(),
        note: "Complaint submitted."
      },
      {
        id: "HIS-402",
        status: "Resolved",
        updatedBy: "lib_admin_priya",
        timestamp: new Date(Date.now() - 18 * 3600 * 1000).toISOString(),
        note: "Hardware replaced and calibrated."
      },
      {
        id: "HIS-403",
        status: "Closed",
        updatedBy: "std_rohit_44",
        timestamp: new Date(Date.now() - 10 * 3600 * 1000).toISOString(),
        note: "User confirmed fix and closed complaint."
      }
    ]
  }
];

const initialFeedback = [
  {
    id: "FB-1001",
    complaintId: "CMP-2026-1004",
    rating: 5,
    comments: "Excellent prompt support by Priya! The new scanner works flawlessly.",
    submittedAt: new Date(Date.now() - 9 * 3600 * 1000).toISOString()
  }
];

// Helper to read & write JSON files
function readJSON(file: string, defaultData: any) {
  try {
    if (!fs.existsSync(file)) {
      fs.writeFileSync(file, JSON.stringify(defaultData, null, 2));
      return defaultData;
    }
    const raw = fs.readFileSync(file, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Error reading ${file}:`, err);
    return defaultData;
  }
}

function writeJSON(file: string, data: any) {
  try {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error(`Error writing ${file}:`, err);
  }
}

// Initialize persistence storage
readJSON(COMPLAINTS_FILE, initialComplaints);
readJSON(FEEDBACK_FILE, initialFeedback);

// Gemini Client initialization
const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

// REST API Routes

// Health Check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// GET all complaints (with filtering options)
app.get("/api/complaints", (req, res) => {
  let complaints = readJSON(COMPLAINTS_FILE, initialComplaints);
  const { category, priority, status, search } = req.query;

  if (category && category !== "ALL") {
    complaints = complaints.filter((c: any) => c.category === category);
  }
  if (priority && priority !== "ALL") {
    complaints = complaints.filter((c: any) => c.priority === priority);
  }
  if (status && status !== "ALL") {
    complaints = complaints.filter((c: any) => c.status === status);
  }
  if (search) {
    const q = (search as string).toLowerCase();
    complaints = complaints.filter(
      (c: any) =>
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.createdBy.toLowerCase().includes(q)
    );
  }

  res.json(complaints);
});

// GET single complaint by ID
app.get("/api/complaints/:id", (req, res) => {
  const complaints = readJSON(COMPLAINTS_FILE, initialComplaints);
  const complaint = complaints.find((c: any) => c.id === req.params.id);
  if (!complaint) {
    return res.status(404).json({ error: "Complaint not found" });
  }
  res.json(complaint);
});

// POST Create new complaint
app.post("/api/complaints", (req, res) => {
  const { title, description, category, priority, createdBy, userEmail } = req.body;

  if (!title || !description) {
    return res.status(400).json({ error: "Title and description are required." });
  }

  const complaints = readJSON(COMPLAINTS_FILE, initialComplaints);
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const id = `CMP-2026-${randomNum}`;

  const slaMapping: Record<string, number> = {
    Critical: 24,
    High: 48,
    Medium: 72,
    Low: 96,
  };

  const selectedPriority = priority || "Medium";
  const selectedCategory = category || "Technical";

  const newComplaint = {
    id,
    title,
    description,
    category: selectedCategory,
    priority: selectedPriority,
    status: "Open",
    createdBy: createdBy || "std_guest",
    userEmail: userEmail || "student@university.edu",
    assignedTo: "Unassigned",
    resolutionNote: "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    slaHours: slaMapping[selectedPriority] || 72,
    statusHistory: [
      {
        id: `HIS-${Date.now()}`,
        status: "Open",
        updatedBy: createdBy || "std_guest",
        timestamp: new Date().toISOString(),
        note: "Complaint submitted successfully.",
      },
    ],
  };

  complaints.unshift(newComplaint);
  writeJSON(COMPLAINTS_FILE, complaints);

  res.status(201).json(newComplaint);
});

// PUT Update complaint (status, priority, assignee, resolution note)
app.put("/api/complaints/:id", (req, res) => {
  const { status, priority, assignedTo, resolutionNote, updatedBy, note } = req.body;
  const complaints = readJSON(COMPLAINTS_FILE, initialComplaints);
  const index = complaints.findIndex((c: any) => c.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: "Complaint not found" });
  }

  const complaint = complaints[index];
  const prevStatus = complaint.status;

  if (status) complaint.status = status;
  if (priority) {
    complaint.priority = priority;
    const slaMapping: Record<string, number> = { Critical: 24, High: 48, Medium: 72, Low: 96 };
    complaint.slaHours = slaMapping[priority] || complaint.slaHours;
  }
  if (assignedTo !== undefined) complaint.assignedTo = assignedTo;
  if (resolutionNote !== undefined) complaint.resolutionNote = resolutionNote;

  complaint.updatedAt = new Date().toISOString();

  // Audit history log
  complaint.statusHistory.push({
    id: `HIS-${Date.now()}`,
    status: complaint.status,
    updatedBy: updatedBy || "admin_system",
    timestamp: new Date().toISOString(),
    note: note || `Status changed from ${prevStatus} to ${complaint.status}.`,
  });

  complaints[index] = complaint;
  writeJSON(COMPLAINTS_FILE, complaints);

  res.json(complaint);
});

// GET all feedback
app.get("/api/feedback", (_req, res) => {
  const feedbackList = readJSON(FEEDBACK_FILE, initialFeedback);
  res.json(feedbackList);
});

// POST feedback for a complaint
app.post("/api/complaints/:id/feedback", (req, res) => {
  const { rating, comments } = req.body;
  if (!rating) {
    return res.status(400).json({ error: "Rating is required" });
  }

  const feedbackList = readJSON(FEEDBACK_FILE, initialFeedback);
  const newFeedback = {
    id: `FB-${Date.now()}`,
    complaintId: req.params.id,
    rating: Number(rating),
    comments: comments || "",
    submittedAt: new Date().toISOString(),
  };

  feedbackList.unshift(newFeedback);
  writeJSON(FEEDBACK_FILE, feedbackList);

  res.status(201).json(newFeedback);
});

// AI Server Route: Auto-Categorize & Estimate Priority using Gemini API
function getFallbackCategorization(description: string) {
  const descLower = description.toLowerCase();
  let category = "Technical";
  if (descLower.includes("pay") || descLower.includes("fee") || descLower.includes("bill") || descLower.includes("refund") || descLower.includes("scholarship")) {
    category = "Billing";
  } else if (descLower.includes("hostel") || descLower.includes("water") || descLower.includes("power") || descLower.includes("wifi") || descLower.includes("ac") || descLower.includes("electricity") || descLower.includes("building") || descLower.includes("pipe") || descLower.includes("door")) {
    category = "Infrastructure";
  } else if (descLower.includes("food") || descLower.includes("canteen") || descLower.includes("bus") || descLower.includes("library") || descLower.includes("clean") || descLower.includes("staff") || descLower.includes("service")) {
    category = "Service";
  } else if (descLower.includes("hardware") || descLower.includes("lab") || descLower.includes("pc") || descLower.includes("projector") || descLower.includes("product")) {
    category = "Product";
  }

  let priority = "Medium";
  if (descLower.includes("urgent") || descLower.includes("emergency") || descLower.includes("critical") || descLower.includes("fire") || descLower.includes("leak") || descLower.includes("danger") || descLower.includes("server down")) {
    priority = "Critical";
  } else if (descLower.includes("high") || descLower.includes("broken") || descLower.includes("fail") || descLower.includes("slow") || descLower.includes("block")) {
    priority = "High";
  } else if (descLower.includes("minor") || descLower.includes("low") || descLower.includes("suggestion") || descLower.includes("small")) {
    priority = "Low";
  }

  const cleanDesc = description.trim().replace(/^[^a-zA-Z0-9]+/, "");
  const suggestedTitle = cleanDesc.slice(0, 55) + (cleanDesc.length > 55 ? "..." : "");

  return {
    category,
    priority,
    suggestedTitle,
    reasoning: "Rule-based local categorization engine (no API key required)",
  };
}

app.post("/api/ai/categorize", async (req, res) => {
  const { description } = req.body;
  if (!description) {
    return res.status(400).json({ error: "Description is required" });
  }

  if (!ai) {
    // Local fallback when API key is not provided
    return res.json(getFallbackCategorization(description));
  }

  try {
    const prompt = `Analyze the following user complaint for an enterprise Complaint Management System.
Complaint text: "${description}"

Determine the best matching category from: ["Technical", "Billing", "Service", "Product", "Infrastructure", "Other"].
Determine priority from: ["Low", "Medium", "High", "Critical"].
Generate a concise, professional title (under 8 words).
Provide brief reasoning (1 sentence).

Return strictly JSON with key names: category, priority, suggestedTitle, reasoning.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    if (!parsed.category || !parsed.priority) {
      return res.json(getFallbackCategorization(description));
    }
    res.json(parsed);
  } catch (error: any) {
    console.warn("Gemini AI Categorization notice (using local fallback):", error?.message || error);
    res.json(getFallbackCategorization(description));
  }
});

// AI Server Route: Generate Draft Resolution Note for Support Staff
app.post("/api/ai/resolution-assistant", async (req, res) => {
  const { title, description, category, priority } = req.body;

  const fallbackNote = `Issue identified in ${category || 'Technical'} module regarding "${title || 'reported concern'}". Performed system diagnostics and verified resolution. Customer notified for confirmation.`;

  if (!ai) {
    return res.json({ draftNote: fallbackNote });
  }

  try {
    const prompt = `You are an expert IT Support Specialist drafting a professional resolution note for an issue ticket.
Title: "${title}"
Category: "${category}"
Priority: "${priority}"
Issue Details: "${description}"

Write a concise, professional, clear 2-3 sentence resolution note that explains the root cause fix and confirmation step taken.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });

    res.json({ draftNote: response.text?.trim() || fallbackNote });
  } catch (error: any) {
    console.warn("Gemini Resolution Assistant notice (using local fallback):", error?.message || error);
    res.json({ draftNote: fallbackNote });
  }
});

// Vite & Static file handler setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
