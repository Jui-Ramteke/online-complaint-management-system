
# 🚀 Online Complaint Management System (OCMS)

**v1.0 Engine | Centralized Grievance Escalation & Workflow Console**

[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](#)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](#)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](#)
[![Gemini API](https://img.shields.io/badge/Gemini%20AI-8E75B2?style=for-the-badge&logo=google&logoColor=white)](#)
[![Java Concepts](https://img.shields.io/badge/OOP_Architecture-ED8B00?style=for-the-badge&logo=java&logoColor=white)](#)


---

## 📖 Comprehensive Overview

The **Online Complaint Management System (OCMS)** is a high-performance, industry-oriented web application designed to streamline grievance reporting, track Service Level Agreements (SLAs), and manage issue resolution workflows. Built originally as a proof-of-work for backend software engineering roles, it leverages a robust N-Tier architecture inspired by advanced Java OOP principles, seamlessly integrated with a modern React frontend.

The system is styled with a highly polished **Clean Minimalism** design aesthetic—utilizing a neutral `#F5F5F7` canvas, crisp white surface cards, `#111827` typography, and signature `#F97316` orange interactive accents.

---

## ✨ In-Depth Feature Breakdown

### 🎓 1. Student / User Portal
* **Dynamic Profile Management:** Users can create and edit their profiles (Name, Email, Phone, Department, Roll Number). Profile data is strictly persisted via `localStorage`, ensuring that all newly registered tickets correctly attribute to the current user seamlessly across sessions.
* **AI-Powered Complaint Registration:** Users simply type their issue, and the system automatically generates unique ticket IDs (e.g., `CMP-2026-1001`), extracts keywords, and assigns the correct ITIL category and priority SLA window.
* **Interactive Lifecycle Tracker:** A real-time 5-stage stepper (Stage 1: Open → Stage 2: Assigned → Stage 3: In Progress → Stage 4: Resolved → Stage 5: Closed). Includes a clickable Stage Inspector Modal displaying timestamps, completion states, and audit notes.
* **Post-Resolution Feedback:** Built-in CSAT (Customer Satisfaction) module with a 1–5 star rating system and qualitative feedback remarks.

### 🛡️ 2. Admin Workflow Desk
* **Centralized Ticket Queue:** A powerful grid to monitor all incoming grievances. Features advanced filtering by category, priority, status, or SLA breach indicators.
* **Stage Workflow Pipeline Bar:** A quick-access pipeline at the top of the desk displaying live ticket counters for each stage, enabling one-click queue filtration.
* **Support Agent Controls:** Admins can assign tickets to specific technical specialists, update state transitions, and maintain a rigorous audit trail of actions taken.
* **AI Resolution Assistant:** Server-side engine drafts professional resolution notes based on the issue's category and standard operating procedures (SOPs).

### 📊 3. SLA & Metrics Analytics
* **Real-Time Dashboards:** Visual metrics displaying ticket status distributions, category resolution rates, and priority heatmaps.
* **SLA Monitoring:** Tracks compliance against strict targets (Critical: 24h, High: 48h, Medium: 72h, Low: 96h) to visually flag breached or at-risk tickets.

### 🧠 4. Offline Fallback & AI Categorization Engine
* **Cloud AI Mode:** When provided with a Google AI Studio key, the system leverages Gemini API for advanced natural language processing of complaint descriptions.
* **100% Offline Rule-Based Engine (Standby Mode):** If the `GEMINI_API_KEY` is missing or the system is run offline, it **seamlessly degrades to a local heuristic analysis engine**. It accurately categorizes tickets, assigns priorities, and drafts resolutions using keyword heuristics—meaning **no setup or API keys are required to download and evaluate this project locally.**

---

## 📸 System Output & Visual Gallery

*(A complete visual walkthrough of the OCMS Platform)*

### Dashboard & Profile Management
| System Dashboard & Global Metrics | Profile Configuration |
| :---: | :---: |
| <img src="images/1.png" width="400" alt="Dashboard View"> <br> *1. System Dashboard Overview* | <img src="images/2.png" width="400" alt="Student Profile"> <br> *2. Make/Edit Profile with LocalStorage Persistence* |

### Grievance Registration & Tracking
| AI-Powered Ticket Registration | Real-Time Stage Tracking |
| :---: | :---: |
| <img src="images/3.png" width="400" alt="Submit Complaint"> <br> *3. Complaint Submission with Auto-Categorize* | <img src="images/4.png" width="400" alt="Ticket Tracking"> <br> *4. 5-Stage Interactive Lifecycle Tracker* |

### Admin Controls & Escalation
| Admin Workflow Desk | Stage Workflow Pipeline |
| :---: | :---: |
| <img src="images/5.png" width="400" alt="Admin Central Queue"> <br> *5. Admin Desk Central Queue & Filters* | <img src="images/6.png" width="400" alt="Stage Workflow Pipeline"> <br> *6. Live Pipeline Counters & Stage Inspector* |

| Ticket Resolution & AI Drafting | SLA Metrics & CSAT |
| :---: | :---: |
| <img src="images/7.png" width="400" alt="Ticket Assignment"> <br> *7. Agent Assignment & Resolution Updates* | <img src="images/8.png" width="400" alt="SLA Metrics Dashboard"> <br> *8. SLA Heatmaps & CSAT Feedback* |

### UI Details & Responsiveness
| Clean Minimalism Aesthetic | Mobile-Responsive Layout |
| :---: | :---: |
| <img src="images/9.png" width="400" alt="Minimalist UI Details"> <br> *9. Typography, Spacing, and Orange Accents* | <img src="images/10.png" width="400" alt="Responsive View"> <br> *10. Cross-Device Responsive Adaptability* |

---

## 🛠️ Architecture & Under the Hood

* **Frontend:** React.js, Tailwind CSS (Custom scrollbars, strict color palettes, `.no-scrollbar` utilities), Lucide React Icons.
* **Backend Runtime:** Node.js (via `tsx server.ts`).
* **State Management:** React Hooks (`useState`, `useEffect`) and robust `localStorage` mapping for offline persistence.
* **Architecture Patterns:**
  * **N-Tier Architecture:** Complete decoupling of Presentation, Business Logic, and Data Access layers.
  * **State Machine Logic:** Enforced rules for complaint state transitions to prevent skipping critical workflow steps.
  * **Strategy Pattern:** Dynamically switches between AI API routing and the local heuristic engine based on environment variables.

---

## 🚀 Complete Local Setup Guide

This project is built to run instantly on your local machine. **No database configuration or API keys are required to start testing.**

### 1. Prerequisites
* **Node.js** (v18 or higher recommended)
* **npm** (comes bundled with Node.js)

### 2. Download and Install
1. Extract the project ZIP file or clone the repository to your local machine.
2. Open a terminal and navigate to the project directory:
   ```bash
   cd online-complaint-management-system

### Installation

1. **Clone or Download the Repository:**
   ```bash
   git clone <your-repo-url>
   cd online-complaint-management-system
   ```

2. **Install Frontend Dependencies:**
   ```bash
   npm install
   ```

3. **(Optional) Configure AI:**
   By default, the application runs via the **Offline Rule-Based Engine**. If you want to enable the Google Gemini AI features:
   * Copy the environment template: `copy .env.example .env` (Windows) or `cp .env.example .env` (Mac/Linux).
   * Add your API Key: `GEMINI_API_KEY=your_api_key_here`

4. **Start the Development Server:**
   ```bash
   npm run dev
   ```

5. **Access the Portal:**
   Open your browser and navigate to `http://localhost:3000`

---

## 👨‍💻 Author

**Jui Ramteke**  

GitHub:

https://github.com/Jui-Ramteke

Linkedin:

https://www.linkedin.com/in/jui-ramteke/

Instagram:

https://www.instagram.com/jui_ramteke_/

---
