
# 🛡️ SMS Fraud Analyzer

**SMS Fraud Analyzer** is a world-class, production-ready cyber-forensics application designed to detect and mitigate SMS-based phishing (Smishing) and fraud using the power of **Google Gemini AI**.

![Design: Glassmorphism](https://img.shields.io/badge/Design-Glassmorphism-blue?style=for-the-badge)
![AI: Google Gemini 3](https://img.shields.io/badge/AI-Google%20Gemini%203-orange?style=for-the-badge)
![Stack: React 19](https://img.shields.io/badge/Stack-React%2019-green?style=for-the-badge)

## 🌟 Key Features

- **📸 One-Shot Visual Scan**: Multimodal AI analysis extracts text and detects threats from screenshots in a single pass.
- **🔍 Live Web Intel**: Uses Gemini's Google Search grounding to verify sender numbers and URLs against real-time global fraud databases.
- **📊 30/70 Forensic Matrix**: Transparent risk scoring (0-100%) with strict category mapping for consistent threat assessment.
- **📜 Forensic Vault**: Secure, local-only storage for all audited reports using `localStorage`.
- **📄 Pro PDF Reports**: Export high-fidelity forensic audits including mitigation steps and danger indices.
- **🔥 Threat Ticker**: Real-time global scam trend updates integrated into the dashboard.

## 🏗️ Technical Architecture

- **Core**: Built using a "No-Build" ESM architecture for maximum performance and instant deployment.
- **AI Engine**: Utilizes `@google/genai` with `gemini-3-flash-preview` for low-latency multimodal reasoning.
- **Styling**: Tailwind CSS with custom Glassmorphism effects and HSL gradient overlays.
- **Charts**: `recharts` for visualizing risk volatility and classification distribution.
- **Logic**: Centralized classification engine ensures score-to-color synchronization across the entire UI.

## 🚀 Getting Started

### Prerequisites
- A modern web browser.
- A **Google Gemini API Key**.

### Running Locally
1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/sms-fraud-analyzer.git
   cd sms-fraud-analyzer
   ```
2. Run a local static server:
   ```bash
   npm start
   # or
   npx serve .
   ```
3. Open `http://localhost:3000` in your browser.

## ⚖️ Forensic Logic
The application employs a strict threshold system:
- **0 - 30% (SAFE)**: Normal patterns, verified transactional message templates.
- **31 - 70% (SUSPICIOUS)**: Unusual urgency, unsolicited marketing, or non-corporate IDs.
- **71 - 100% (HIGH RISK)**: Impersonation, shortened URLs, or reported scam patterns.

## 📜 Principles
> **BY THE PEOPLE • OF THE PEOPLE • FOR THE PEOPLE**

Our mission is to democratize high-end security tools and provide the public with the defensive tech needed to combat modern digital fraud.

## 📄 License
Licensed under the [MIT License](LICENSE).
