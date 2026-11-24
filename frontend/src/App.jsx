import { useEffect, useState } from "react";

import "./App.css";

const API_BASE = "http://localhost:5000";

function App() {
  // ==================================================
  // PHONE
  // ==================================================

  const [phoneNumber, setPhoneNumber] = useState(
  () => localStorage.getItem("sentrixPhoneNumber") || ""
);
  const [numberData, setNumberData] = useState(null);
  const [phoneInfo, setPhoneInfo] = useState(null);

  const [reportType, setReportType] = useState("SPAM");
  const [reportLoading, setReportLoading] = useState(false);
  const [reportMessage, setReportMessage] = useState("");

  const [behaviorData, setBehaviorData] = useState(null);
  const [behaviorLoading, setBehaviorLoading] = useState(false);
  const [behaviorError, setBehaviorError] = useState("");

  const [riskHistory, setRiskHistory] = useState([]);
  const [riskHistoryLoading, setRiskHistoryLoading] = useState(false);
  const [riskHistoryError, setRiskHistoryError] = useState("");

  const [riskTrend, setRiskTrend] = useState(null);
  const [riskTrendLoading, setRiskTrendLoading] = useState(false);
  const [riskTrendError, setRiskTrendError] = useState("");

  // ==================================================
  // SMS
  // ==================================================

  const [senderNumber, setSenderNumber] = useState("");
  const [messageText, setMessageText] = useState("");
  const [messageData, setMessageData] = useState(null);

  // ==================================================
  // CALL
  // ==================================================

  const [callNumber, setCallNumber] = useState("");
  const [callType, setCallType] = useState("INCOMING");
  const [callDuration, setCallDuration] = useState("");
  const [callData, setCallData] = useState(null);

  // ==================================================
  // URL
  // ==================================================

  const [urlInput, setUrlInput] = useState("");
  const [urlResult, setUrlResult] = useState(null);

  // ==================================================
  // DASHBOARD
  // ==================================================

  const [dashboardData, setDashboardData] = useState(null);
  const [crossChannelData, setCrossChannelData] = useState(null);
const [crossChannelLoading, setCrossChannelLoading] = useState(false);
const [crossChannelError, setCrossChannelError] = useState("");
const [threatGraphData, setThreatGraphData] = useState(null);
const [threatGraphLoading, setThreatGraphLoading] = useState(false);
const [threatGraphError, setThreatGraphError] = useState("");
const [threatStoryData, setThreatStoryData] = useState(null);
const [threatStoryLoading, setThreatStoryLoading] = useState(false);
const [threatStoryError, setThreatStoryError] = useState("");
const [threatPredictionData, setThreatPredictionData] = useState(null);
const [threatPredictionLoading, setThreatPredictionLoading] = useState(false);
const [threatPredictionError, setThreatPredictionError] = useState("");

  // ==================================================
  // LOADING
  // ==================================================

  const [loading, setLoading] = useState(false);
  const [messageLoading, setMessageLoading] = useState(false);
  const [callLoading, setCallLoading] = useState(false);
  const [urlLoading, setUrlLoading] = useState(false);

  // ==================================================
  // ERRORS
  // ==================================================

  const [error, setError] = useState("");
  const [messageError, setMessageError] = useState("");
  const [callError, setCallError] = useState("");
  const [urlError, setUrlError] = useState("");

  // ==================================================
  // BACKEND
  // ==================================================

  const [backendStatus, setBackendStatus] = useState("Checking...");

  // ==================================================
  // BACKEND CONNECTION
  // ==================================================
// Backend connection and dashboard loading
useEffect(() => {
  checkBackend();
  loadDashboard();
}, []);

// Save phone number and load its risk history
useEffect(() => {
  if (phoneNumber.trim()) {
    localStorage.setItem("sentrixPhoneNumber", phoneNumber.trim());
    loadRiskHistory();
  }
}, [phoneNumber]);
  const checkBackend = async () => {
    try {
      const response = await fetch(`${API_BASE}/`);

      if (!response.ok) {
        throw new Error("Backend unavailable");
      }

      const data = await response.json();

      console.log("Backend Response:", data);

      setBackendStatus("Connected");
    } catch (err) {
      console.error("Backend Error:", err);

      setBackendStatus("Disconnected");
    }
  };

  // ==================================================
  // DASHBOARD SUMMARY
  // ==================================================

  const loadDashboard = async () => {
    try {
      const response = await fetch(
        `${API_BASE}/api/dashboard-summary`
      );

      if (!response.ok) {
        throw new Error("Dashboard data unavailable");
      }

      const result = await response.json();

      setDashboardData(result.data || null);
    } catch (err) {
      console.error("Dashboard Error:", err);
    }
  };

  // ==================================================
  // PHONE NUMBER ANALYSIS
  // ==================================================

  const analyzeNumber = async () => {
    if (!phoneNumber.trim()) {
      setError("Please enter a phone number.");
      return;
    }

    setLoading(true);
    setError("");
    setNumberData(null);
    setPhoneInfo(null);
    setThreatPredictionData(null);
setThreatPredictionError("");

    try {
      const response = await fetch(
        `${API_BASE}/api/unified-risk/${encodeURIComponent(
          phoneNumber.trim()
        )}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Analysis failed."
        );
      }

      setNumberData(result.data || null);
setPhoneInfo(result.phoneInfo || null);

await loadBehaviorAnalysis();
await loadRiskHistory();
await loadRiskTrend();
await loadCrossChannel();
await loadThreatGraph(); 
await loadThreatStory();
await loadThreatPrediction(phoneNumber);
await loadDashboard();
    } catch (err) {
      console.error("Phone Analysis Error:", err);

      setError(
        err.message || "Unable to analyze this number."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==================================================
  // REPORT NUMBER
  // ==================================================

  const reportNumber = async () => {
    if (!phoneNumber.trim()) {
      setError("Please enter a phone number first.");
      return;
    }

    setReportLoading(true);
    setReportMessage("");
    setError("");

    try {
      const response = await fetch(
        `${API_BASE}/api/report-number`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            phoneNumber: phoneNumber.trim(),
            reportType,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            "Unable to report this number."
        );
      }

      setReportMessage(
        `${reportType} report submitted successfully.`
      );

      await analyzeNumber();
    } catch (err) {
      console.error("Report Number Error:", err);

      setError(
        err.message || "Unable to report this number."
      );
    } finally {
      setReportLoading(false);
    }
  };

  // ==================================================
  // BEHAVIOR ANALYSIS
  // ==================================================

  const loadBehaviorAnalysis = async () => {
    if (!phoneNumber.trim()) {
      setBehaviorError(
        "Please enter a phone number first."
      );
      return;
    }

    setBehaviorLoading(true);
    setBehaviorError("");
    setBehaviorData(null);

    try {
      const response = await fetch(
        `${API_BASE}/api/behavior/${encodeURIComponent(
          phoneNumber.trim()
        )}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            "Behavior analysis failed."
        );
      }

      setBehaviorData(result.data || null);
    } catch (err) {
      console.error("Behavior Analysis Error:", err);

      setBehaviorError(
        err.message ||
          "Unable to load behavior analysis."
      );
    } finally {
      setBehaviorLoading(false);
    }
  };

  // ==================================================
  // LOAD RISK HISTORY
  // ==================================================

  const loadRiskHistory = async () => {
    if (!phoneNumber.trim()) {
      setRiskHistoryError(
        "Please enter a phone number first."
      );
      return;
    }

    setRiskHistoryLoading(true);
    setRiskHistoryError("");

    try {
      const response = await fetch(
        `${API_BASE}/api/risk-history/${encodeURIComponent(
          phoneNumber.trim()
        )}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            "Unable to load risk history."
        );
      }

     console.log("Risk History API Response:", result);
console.log("Risk History Records:", result.data);

setRiskHistory(
  Array.isArray(result.data) ? result.data : []
);
    } catch (err) {
      console.error("Risk History Error:", err);

      setRiskHistoryError(
        err.message ||
          "Unable to load risk history."
      );
    } finally {
      setRiskHistoryLoading(false);
    }
  };

  // ==================================================
  // LOAD RISK TREND
  // ==================================================

  const loadRiskTrend = async () => {
    if (!phoneNumber.trim()) {
      setRiskTrendError(
        "Please enter a phone number first."
      );
      return;
    }

    setRiskTrendLoading(true);
    setRiskTrendError("");

    try {
      const response = await fetch(
        `${API_BASE}/api/risk-trend/${encodeURIComponent(
          phoneNumber.trim()
        )}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            "Unable to load risk trend."
        );
      }

      setRiskTrend(result.data || null);
    } catch (err) {
      console.error("Risk Trend Error:", err);

      setRiskTrendError(
        err.message ||
          "Unable to load risk trend."
      );
    } finally {
      setRiskTrendLoading(false);
    }
  };
  const loadCrossChannel = async () => {
  if (!phoneNumber.trim()) {
    return;
  }

  setCrossChannelLoading(true);
  setCrossChannelError("");

  try {
    const response = await fetch(
      `${API_BASE}/api/cross-channel/${encodeURIComponent(
        phoneNumber.trim()
      )}`
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "Unable to load cross-channel intelligence."
      );
    }

    setCrossChannelData(result.data);
  } catch (error) {
    console.error("Cross-Channel Error:", error);

    setCrossChannelError(
      error.message ||
        "Unable to load cross-channel intelligence."
    );

    setCrossChannelData(null);
  } finally {
    setCrossChannelLoading(false);
  }
};
const loadThreatGraph = async () => {
  if (!phoneNumber.trim()) {
    return;
  }

  setThreatGraphLoading(true);
  setThreatGraphError("");

  try {
    const response = await fetch(
      `${API_BASE}/api/threat-graph/${encodeURIComponent(
        phoneNumber.trim()
      )}`
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "Unable to load threat graph."
      );
    }

    setThreatGraphData(result.data);
  } catch (error) {
    console.error("Threat Graph Error:", error);

    setThreatGraphError(
      error.message || "Unable to load threat graph."
    );

    setThreatGraphData(null);
  } finally {
    setThreatGraphLoading(false);
  }
};
const loadThreatStory = async () => {
  if (!phoneNumber.trim()) return;

  setThreatStoryLoading(true);
  setThreatStoryError("");

  try {
    const response = await fetch(
      `${API_BASE}/api/threat-story/${encodeURIComponent(
        phoneNumber.trim()
      )}`
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "Unable to load threat story."
      );
    }

    setThreatStoryData(result.data);
  } catch (error) {
    console.error("Threat Story Error:", error);

    setThreatStoryError(
      error.message || "Unable to load threat story."
    );

    setThreatStoryData(null);
  } finally {
    setThreatStoryLoading(false);
  }
};
const loadThreatPrediction = async (numberToAnalyze = phoneNumber) => {
  if (!phoneNumber.trim()) return;

  setThreatPredictionLoading(true);
  setThreatPredictionError("");

  try {
    const response = await fetch(
      `${API_BASE}/api/threat-prediction/${encodeURIComponent(
        numberToAnalyze.trim()
      )}`
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "Unable to load threat prediction."
      );
    }

    setThreatPredictionData(result.data);
  } catch (error) {
    console.error("Threat Prediction Error:", error);

    setThreatPredictionError(
      error.message || "Unable to load threat prediction."
    );

    setThreatPredictionData(null);
  } finally {
    setThreatPredictionLoading(false);
  }
};

 // ==================================================
  // SMS ANALYSIS
  // ==================================================

  const analyzeMessage = async () => {
    if (!senderNumber.trim()) {
      setMessageError(
        "Please enter sender number."
      );
      return;
    }

    if (!messageText.trim()) {
      setMessageError(
        "Please enter message text."
      );
      return;
    }

    setMessageLoading(true);
    setMessageError("");
    setMessageData(null);

    try {
      const response = await fetch(
        `${API_BASE}/api/analyze-message`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            senderNumber: senderNumber.trim(),
            messageText: messageText.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            "Message analysis failed."
        );
      }

      setMessageData(result.data || null);

      await loadDashboard();
    } catch (err) {
      console.error(
        "Message Analysis Error:",
        err
      );

      setMessageError(
        err.message ||
          "Unable to analyze this message."
      );
    } finally {
      setMessageLoading(false);
    }
  };

  // ==================================================
  // CALL ANALYSIS
  // ==================================================

  const analyzeCall = async () => {
    if (!callNumber.trim()) {
      setCallError(
        "Please enter caller number."
      );
      return;
    }

    if (callDuration === "") {
      setCallError(
        "Please enter call duration."
      );
      return;
    }

    const duration = Number(callDuration);

    if (
      Number.isNaN(duration) ||
      duration < 0
    ) {
      setCallError(
        "Please enter a valid duration."
      );
      return;
    }

    setCallLoading(true);
    setCallError("");
    setCallData(null);

    try {
      const response = await fetch(
        `${API_BASE}/api/analyze-call`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            callerNumber: callNumber.trim(),
            callType,
            duration,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            "Call analysis failed."
        );
      }

      setCallData(result.data || null);

      await loadDashboard();
    } catch (err) {
      console.error(
        "Call Analysis Error:",
        err
      );

      setCallError(
        err.message ||
          "Unable to analyze this call."
      );
    } finally {
      setCallLoading(false);
    }
  };

  // ==================================================
  // URL ANALYSIS
  // ==================================================

  const handleUrlAnalysis = async () => {
    if (!urlInput.trim()) {
      setUrlError("Please enter a URL.");
      return;
    }

    setUrlLoading(true);
    setUrlError("");
    setUrlResult(null);

    try {
      const response = await fetch(
        `${API_BASE}/api/analyze-url`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            url: urlInput.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            "URL analysis failed."
        );
      }

      setUrlResult(result.data || null);
    } catch (err) {
      console.error(
        "URL Analysis Error:",
        err
      );

      setUrlError(
        err.message ||
          "Unable to analyze this URL."
      );
    } finally {
      setUrlLoading(false);
    }
  };

  // ==================================================
  // HELPERS
  // ==================================================

  const getRiskClass = (level) => {
    if (!level) {
      return "risk-unknown";
    }

    const normalized =
      String(level).toUpperCase();

    if (normalized === "HIGH") {
      return "risk-high";
    }

    if (normalized === "MEDIUM") {
      return "risk-medium";
    }

    if (normalized === "LOW") {
      return "risk-low";
    }

    return "risk-unknown";
  };

  const getRiskScore = () => {
    if (!numberData) {
      return 0;
    }

    return Math.min(
      100,
      Math.max(
        0,
        Number(
          numberData.unifiedRiskScore
        ) || 0
      )
    );
  };

  // ==================================================
  // UI
  // ==================================================

  return (
    <div className="app">

      {/* HEADER */}

      <header className="header">
        <div className="brand-row">

          <div className="brand-left">
            <div className="brand-icon">
              🛡️
            </div>

            <div>
              <div className="logo">
                SentriX AI
              </div>

              <div className="subtitle">
                AI-Powered Communication Threat
                Intelligence
              </div>
            </div>
          </div>

          <div className="status">
            <span className="status-dot">
              ●
            </span>

            {backendStatus}
          </div>

        </div>
      </header>

      {/* MAIN */}

      <main className="container">

        <h1 className="page-title">
          Security Operations Center
        </h1>

        <p className="page-description">
          Analyze suspicious calls, messages,
          URLs, numbers and communication
          behavior from one security dashboard.
        </p>

        {/* ==========================================
            DASHBOARD OVERVIEW
        ========================================== */}

        <section className="section">

          <h2 className="section-title">
            📊 Security Overview
          </h2>

          <div className="grid grid-4">

            <div className="security-card">
              <div className="security-card-title">
                📱 Numbers Tracked
              </div>

              <div className="security-card-value">
                {dashboardData?.totalNumbers ??
                  0}
              </div>
            </div>

            <div className="security-card">
              <div className="security-card-title">
                🔴 High Risk
              </div>

              <div className="security-card-value">
                {dashboardData?.highRisk ??
                  0}
              </div>
            </div>

            <div className="security-card">
              <div className="security-card-title">
                🟠 Medium Risk
              </div>

              <div className="security-card-value">
                {dashboardData?.mediumRisk ??
                  0}
              </div>
            </div>

            <div className="security-card">
              <div className="security-card-title">
                🚨 Fraud Reports
              </div>

              <div className="security-card-value">
                {dashboardData?.totalFraudReports ??
                  0}
              </div>
            </div>

          </div>

        </section>

        {/* ==========================================
            PHONE NUMBER INTELLIGENCE
        ========================================== */}

        <section className="section">

          <h2 className="section-title">
            🔍 Phone Number Intelligence
          </h2>

          <div className="threat-box">

            <div className="search-row">

              <input
                type="text"
                placeholder="+919876543210"
                value={phoneNumber}
                onChange={(e) =>
                  setPhoneNumber(
                    e.target.value
                  )
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    analyzeNumber();
                  }
                }}
              />

              <button
                type="button"
                className="primary-button"
                onClick={analyzeNumber}
                disabled={loading}
              >
                {loading
                  ? "Analyzing..."
                  : "Analyze Number"}
              </button>

              <div className="report-box">

                <select
                  value={reportType}
                  onChange={(e) =>
                    setReportType(
                      e.target.value
                    )
                  }
                >
                  <option value="SPAM">
                    Report as Spam
                  </option>

                  <option value="FRAUD">
                    Report as Fraud
                  </option>
                </select>

                <button
                  type="button"
                  className="secondary-button"
                  onClick={reportNumber}
                  disabled={reportLoading}
                >
                  {reportLoading
                    ? "Reporting..."
                    : "🚨 Report Number"}
                </button>

              </div>

            </div>

            {reportMessage && (
              <div className="success">
                ✅ {reportMessage}
              </div>
            )}

            <div className="behavior-box">

              <button
                type="button"
                className="secondary-button"
                onClick={loadBehaviorAnalysis}
                disabled={behaviorLoading}
              >
                {behaviorLoading
                  ? "Analyzing Behavior..."
                  : "🧠 Analyze Behavior"}
              </button>

            </div>

            {behaviorError && (
              <div className="error-message">
                ⚠️ {behaviorError}
              </div>
            )}

            {behaviorData && (
              <div className="message-result">

                <div className="result-header">

                  <div>
                    <h3>
                      🧠 Behavior Analysis
                    </h3>

                    <p>
                      Communication behavior
                      and activity pattern
                    </p>
                  </div>

                  <div
                    className={`risk-badge ${getRiskClass(
                      behaviorData.behaviorRiskLevel
                    )}`}
                  >
                    {behaviorData.behaviorRiskLevel ||
                      "UNKNOWN"}
                  </div>

                </div>

                <div className="score-card">

                  <div className="main-score">
                    {behaviorData.behaviorRiskScore ??
                      0}

                    <span>/100</span>
                  </div>

                  <div className="score-label">
                    Behavioral Risk Score
                  </div>

                </div>

                <div className="grid grid-4">

                  <div className="card">
                    <span className="info-label">
                      📞 Total Calls
                    </span>

                    <strong>
                      {behaviorData.totalCalls ??
                        0}
                    </strong>
                  </div>

                  <div className="card">
                    <span className="info-label">
                      📵 Missed Calls
                    </span>

                    <strong>
                      {behaviorData.missedCalls ??
                        0}
                    </strong>
                  </div>

                  <div className="card">
                    <span className="info-label">
                      ⏱️ Short Calls
                    </span>

                    <strong>
                      {behaviorData.shortCalls ??
                        0}
                    </strong>
                  </div>

                  <div className="card">
                    <span className="info-label">
                      🔁 Repeated Calls
                    </span>

                    <strong>
                      {behaviorData.repeatedCalls ??
                        0}
                    </strong>
                  </div>

                  <div className="card">
                    <span className="info-label">
                      🚨 Spam Reports
                    </span>

                    <strong>
                      {behaviorData.spamReports ??
                        0}
                    </strong>
                  </div>

                  <div className="card">
                    <span className="info-label">
                      ⚠️ Fraud Reports
                    </span>

                    <strong>
                      {behaviorData.fraudReports ??
                        0}
                    </strong>
                  </div>

                </div>

                <div className="message-section">

                  <h4>
                    ⚠️ Behavioral Indicators
                  </h4>

                  {behaviorData.behaviorReasons &&
                  behaviorData.behaviorReasons.length >
                    0 ? (
                    behaviorData.behaviorReasons.map(
                      (reason, index) => (
                        <div
                          key={index}
                          className="threat-item"
                        >
                          ⚠️ {reason}
                        </div>
                      )
                    )
                  ) : (
                    <div className="threat-item">
                      ✅ No major behavioral
                      indicators detected.
                    </div>
                  )}

                </div>

              </div>
            )}

            {error && (
              <div className="error-message">
                ⚠️ {error}
              </div>
            )}

            {phoneInfo && (
              <div className="phone-info">

                <div className="result-header">

                  <div>
                    <h3>
                      📱 Number Information
                    </h3>

                    <p>
                      Available numbering and
                      validation metadata
                    </p>
                  </div>

                  <div
                    className={
                      phoneInfo.valid
                        ? "risk-badge risk-low"
                        : "risk-badge risk-high"
                    }
                  >
                    {phoneInfo.valid
                      ? "VALID"
                      : "INVALID"}
                  </div>

                </div>

                <div className="grid grid-4">

                  <div className="card">
                    <span className="info-label">
                      📞 Phone Number
                    </span>

                    <strong>
                      {phoneInfo.internationalNumber ||
                        "N/A"}
                    </strong>
                  </div>

                  <div className="card">
                    <span className="info-label">
                      🌍 Country
                    </span>

                    <strong>
                      {phoneInfo.country ||
                        "UNKNOWN"}
                    </strong>
                  </div>

                  <div className="card">
                    <span className="info-label">
                      ☎️ Country Code
                    </span>

                    <strong>
                      {phoneInfo.countryCode
                        ? `+${phoneInfo.countryCode}`
                        : "N/A"}
                    </strong>
                  </div>

                  <div className="card">
                    <span className="info-label">
                      🔢 National Number
                    </span>

                    <strong>
                      {phoneInfo.nationalNumber ||
                        "N/A"}
                    </strong>
                  </div>

                </div>

                <p className="location-note">
                  📍 Number metadata can indicate
                  numbering and country information.
                  It does not provide live GPS
                  location or an exact private
                  address.
                </p>

              </div>
            )}

            {numberData && (
              <div className="analysis-result">

                <div className="result-header">

                  <div>
                    <h3>
                      🛡️ Unified Security Analysis
                    </h3>

                    <p>
                      Combined communication
                      threat assessment
                    </p>
                  </div>

                  <div
                    className={`risk-badge ${getRiskClass(
                      numberData.riskLevel
                    )}`}
                  >
                    {numberData.riskLevel ||
                      "UNKNOWN"}
                  </div>

                </div>

                <div className="score-card">

                  <div className="main-score">
                    {numberData.unifiedRiskScore ??
                      0}

                    <span>/100</span>
                  </div>

                  <div className="score-label">
                    Overall Risk Score
                  </div>

                  <div className="risk-meter">

                    <div
                      className="risk-meter-fill"
                      style={{
                        width: `${getRiskScore()}%`,
                      }}
                    />

                  </div>

                </div>

                <div className="risk-breakdown">

                  <div className="risk-item">

                    <div className="risk-item-left">

                      <div className="risk-signal-icon">
                        📞
                      </div>

                      <div>
                        <span className="risk-signal-name">
                          Call Risk
                        </span>

                        <small>
                          Call intelligence
                        </small>
                      </div>

                    </div>

                    <strong>
                      {numberData.callRiskScore ??
                        0}
                    </strong>

                  </div>

                  <div className="risk-item">

                    <div className="risk-item-left">

                      <div className="risk-signal-icon">
                        💬
                      </div>

                      <div>
                        <span className="risk-signal-name">
                          Message Risk
                        </span>

                        <small>
                          SMS intelligence
                        </small>
                      </div>

                    </div>

                    <strong>
                      {numberData.messageRiskScore ??
                        0}
                    </strong>

                  </div>

                  <div className="risk-item">

                    <div className="risk-item-left">

                      <div className="risk-signal-icon">
                        🚨
                      </div>

                      <div>
                        <span className="risk-signal-name">
                          Community Risk
                        </span>

                        <small>
                          Report intelligence
                        </small>
                      </div>

                    </div>

                    <strong>
                      {numberData.communityRiskScore ??
                        0}
                    </strong>

                  </div>

                  <div className="risk-item">

                    <div className="risk-item-left">

                      <div className="risk-signal-icon">
                        🧠
                      </div>

                      <div>
                        <span className="risk-signal-name">
                          Behavior Risk
                        </span>

                        <small>
                          Behavioral signals
                        </small>
                      </div>

                    </div>

                    <strong>
                      {numberData.behaviorRiskScore ??
                        0}
                    </strong>

                  </div>

                </div>

                <div className="message-section">

                  <h3>
                    ⚠️ Risk Explanation
                  </h3>

                  {numberData.riskReasons &&
                  numberData.riskReasons.length >
                    0 ? (
                    numberData.riskReasons.map(
                      (reason, index) => (
                        <div
                          key={index}
                          className="threat-item"
                        >
                          ⚠️ {reason}
                        </div>
                      )
                    )
                  ) : (
                    <div className="threat-item">
                      ✅ No major suspicious
                      indicators detected.
                    </div>
                  )}

                </div>

              </div>
            )}

          </div>

        </section>

        {/* ==================================================
            RISK HISTORY
        ================================================== */}

        <div className="risk-history-section">

          <div className="section-header">

            <div>
              <h3>📈 Risk History</h3>

              <p>
                Historical risk assessment for
                this number
              </p>
            </div>

            <button
              type="button"
              className="secondary-button"
              onClick={loadRiskHistory}
              disabled={riskHistoryLoading}
            >
              {riskHistoryLoading
                ? "Loading History..."
                : "🔄 Refresh History"}
            </button>

          </div>

          {/* RISK TREND */}

          {riskTrend && (
            <div
              className={`risk-trend-card ${
                riskTrend.trend
                  ? riskTrend.trend.toLowerCase()
                  : "stable"
              }`}
            >

              <div className="risk-trend-icon">

                {riskTrend.trend ===
                "INCREASED"
                  ? "📈"
                  : riskTrend.trend ===
                    "DECREASED"
                  ? "📉"
                  : "➖"}

              </div>

              <div className="risk-trend-content">

                <h4>
                  Risk Trend
                </h4>

                <div className="risk-trend-score">

                  {riskTrend.previousScore ??
                    0}

                  <span> → </span>

                  {riskTrend.currentScore ??
                    0}

                  <span>/100</span>

                </div>

                <p>
                  {riskTrend.trendMessage ||
                    riskTrend.message ||
                    "Risk trend information is currently unavailable."}
                </p>

              </div>

              <div className="risk-trend-label">

                {riskTrend.trend ||
                  "NO_DATA"}

              </div>

            </div>
          )}

          {riskTrendError && (
            <div className="error-message">
              ⚠️ {riskTrendError}
            </div>
          )}

          {riskHistoryError && (
            <div className="error-message">
              ⚠️ {riskHistoryError}
            </div>
          )}

          {riskHistory.length === 0 &&
          !riskHistoryLoading ? (
            <div className="empty-state">
              No risk history available for
              this number yet.
            </div>
          ) : (
            <div className="risk-history-list">

              {riskHistory.map(
                (item, index) => (
                  <div
                    className="risk-history-item"
                    key={item._id || index}
                  >

                    <div className="risk-history-left">

                      <div
                        className={`risk-history-dot ${getRiskClass(
                          item.riskLevel
                        )}`}
                      ></div>

                      <div>

                        <div className="risk-history-title">
                          Risk Score:{" "}
                          {item.riskScore ??
                            0}
                          /100
                        </div>

                        <div className="risk-history-date">
                          {item.createdAt
                            ? new Date(
                                item.createdAt
                              ).toLocaleString()
                            : "Unknown time"}
                        </div>

                      </div>

                    </div>

                    <div
                      className={`risk-badge ${getRiskClass(
                        item.riskLevel
                      )}`}
                    >
                      {item.riskLevel ||
                        "UNKNOWN"}
                    </div>

                  </div>
                )
              )}

            </div>
          )}

        </div>
        {/* ==========================================
   CROSS-CHANNEL THREAT INTELLIGENCE
========================================== */}

<section className="section">
  <div className="section-header">
    <div>
      <h2 className="section-title">
        🔗 Cross-Channel Threat Intelligence
      </h2>

      <p>
        Correlation across calls, SMS, suspicious URLs and community reports
      </p>
    </div>

    <button
      type="button"
      className="secondary-button"
      onClick={loadCrossChannel}
      disabled={crossChannelLoading}
    >
      {crossChannelLoading
        ? "Analyzing..."
        : "🔄 Refresh Correlation"}
    </button>
  </div>

  <div className="threat-box">

    {/* Loading */}
    {crossChannelLoading && (
      <div className="empty-state">
        🔍 Analyzing cross-channel activity...
      </div>
    )}

    {/* Error */}
    {crossChannelError && !crossChannelLoading && (
      <div className="error-message">
        ⚠️ {crossChannelError}
      </div>
    )}

    {/* Result */}
    {crossChannelData && !crossChannelLoading && (
      <>
        <div className="result-header">
          <div>
            <h3>🧠 Communication Correlation</h3>

            <p>
              Combined intelligence from multiple communication channels
            </p>
          </div>

          <div
            className={`risk-badge ${getRiskClass(
              crossChannelData.correlationLevel
            )}`}
          >
            {crossChannelData.correlationLevel || "UNKNOWN"}
          </div>
        </div>

        {/* Correlation Score */}
        <div className="score-card">
          <div className="main-score">
            {crossChannelData.correlationScore ?? 0}
            <span>/100</span>
          </div>

          <div className="score-label">
            Cross-Channel Correlation Score
          </div>
        </div>

        {/* Activity Statistics */}
        <div className="grid grid-4">

          <div className="card">
            <div className="info-label">
              📞 Call Activity
            </div>

            <h3>
              {crossChannelData.callActivity ?? 0}
            </h3>

            <p>Call events detected</p>
          </div>

          <div className="card">
            <div className="info-label">
              💬 SMS Activity
            </div>

            <h3>
              {crossChannelData.smsActivity ?? 0}
            </h3>

            <p>SMS events detected</p>
          </div>

          <div className="card">
            <div className="info-label">
              🔗 Suspicious URLs
            </div>

            <h3>
              {crossChannelData.urlActivity ?? 0}
            </h3>

            <p>URL indicators detected</p>
          </div>

          <div className="card">
            <div className="info-label">
              👥 Community Reports
            </div>

            <h3>
              {crossChannelData.communityReports ?? 0}
            </h3>

            <p>Reports associated with number</p>
          </div>

        </div>

        {/* Threat Pattern */}
        <div className="message-section">

          <h4>🚨 Detected Threat Pattern</h4>

          <div className="threat-item">
            {crossChannelData.threatPattern ||
              "NO_CORRELATED_THREAT"}
          </div>

        </div>

        {/* Channels */}
        <div className="message-section">

          <h4>📡 Channels Detected</h4>

          {crossChannelData.channelsDetected &&
          crossChannelData.channelsDetected.length > 0 ? (
            <div className="threat-list">

              {crossChannelData.channelsDetected.map(
                (channel, index) => (
                  <div
                    className="threat-item"
                    key={`${channel}-${index}`}
                  >
                    {channel}
                  </div>
                )
              )}

            </div>
          ) : (
            <div className="empty-state">
              No communication channels detected yet.
            </div>
          )}

        </div>

        {/* Correlation Reasons */}
        <div className="message-section">

          <h4>⚠️ Correlation Reasons</h4>

          {crossChannelData.correlationReasons &&
          crossChannelData.correlationReasons.length > 0 ? (
            <div className="threat-list">

              {crossChannelData.correlationReasons.map(
                (reason, index) => (
                  <div
                    className="threat-item"
                    key={index}
                  >
                    🔹 {reason}
                  </div>
                )
              )}

            </div>
          ) : (
            <div className="empty-state">
              No correlation reasons available.
            </div>
          )}

        </div>
      </>
    )}

    {/* No data */}
    {!crossChannelData &&
      !crossChannelLoading &&
      !crossChannelError && (
        <div className="empty-state">
          Analyze a phone number to generate cross-channel
          threat intelligence.
        </div>
      )}

  </div>
</section>
{/* ==========================================
   THREAT GRAPH
========================================== */}

<section className="section">
  <div className="section-header">
    <div>
      <h2 className="section-title">
        🕸️ Threat Graph
      </h2>

      <p>
        Visual relationship between communication indicators
      </p>
    </div>

    <button
      type="button"
      className="secondary-button"
      onClick={loadThreatGraph}
      disabled={threatGraphLoading}
    >
      {threatGraphLoading
        ? "Generating..."
        : "🔄 Refresh Graph"}
    </button>
  </div>

  <div className="threat-box">

    {/* Loading */}
    {threatGraphLoading && (
      <div className="empty-state">
        🧠 Building threat relationship graph...
      </div>
    )}

    {/* Error */}
    {threatGraphError && !threatGraphLoading && (
      <div className="error-message">
        ⚠️ {threatGraphError}
      </div>
    )}

    {/* Graph Result */}
    {threatGraphData && !threatGraphLoading && (
      <>
        <div className="result-header">
          <div>
            <h3>🔍 Threat Relationship Map</h3>

            <p>
              Connected indicators identified from available
              communication intelligence.
            </p>
          </div>

          <div
            className={`risk-badge ${getRiskClass(
              threatGraphData.graphRiskLevel
            )}`}
          >
            {threatGraphData.graphRiskLevel || "UNKNOWN"}
          </div>
        </div>

        {/* Graph Risk */}
        <div className="score-card">
          <div className="main-score">
            {threatGraphData.graphRiskScore ?? 0}
            <span>/100</span>
          </div>

          <div className="score-label">
            Threat Graph Risk Score
          </div>
        </div>

        {/* Nodes */}
        <div className="message-section">
          <h4>🧩 Intelligence Nodes</h4>

          {threatGraphData.nodes &&
          threatGraphData.nodes.length > 0 ? (
            <div className="threat-list">

              {threatGraphData.nodes.map((node) => (
                <div
                  className="threat-item"
                  key={node.id}
                >
                  <strong>
                    {node.type}
                  </strong>

                  <span>
                    {" — "}
                    {node.label}
                  </span>
                </div>
              ))}

            </div>
          ) : (
            <div className="empty-state">
              No intelligence nodes available.
            </div>
          )}
        </div>

        {/* Relationships */}
        <div className="message-section">
          <h4>🔗 Relationships</h4>

          {threatGraphData.relationships &&
          threatGraphData.relationships.length > 0 ? (
            <div className="threat-list">

              {threatGraphData.relationships.map(
                (relationship, index) => (
                  <div
                    className="threat-item"
                    key={`${relationship.source}-${relationship.target}-${index}`}
                  >
                    🔹{" "}
                    <strong>
                      {relationship.source}
                    </strong>

                    {" → "}

                    <strong>
                      {relationship.target}
                    </strong>

                    {" : "}

                    {relationship.relation}
                  </div>
                )
              )}

            </div>
          ) : (
            <div className="empty-state">
              No relationships detected.
            </div>
          )}
        </div>
      </>
    )}

    {/* No Data */}
    {!threatGraphData &&
      !threatGraphLoading &&
      !threatGraphError && (
        <div className="empty-state">
          Analyze a phone number to generate the threat graph.
        </div>
      )}

  </div>
</section>
{/* ==========================================
   THREAT STORY
========================================== */}

<section className="section">
  <div className="section-header">
    <div>
      <h2 className="section-title">
        📖 Threat Story
      </h2>

      <p>
        AI-generated chronological summary of the available
        communication threat evidence.
      </p>
    </div>

    <button
      type="button"
      className="secondary-button"
      onClick={loadThreatStory}
      disabled={threatStoryLoading}
    >
      {threatStoryLoading
        ? "Generating..."
        : "🔄 Refresh Story"}
    </button>
  </div>

  <div className="threat-box">

    {threatStoryLoading && (
      <div className="empty-state">
        🧠 Generating threat story from available evidence...
      </div>
    )}

    {threatStoryError && !threatStoryLoading && (
      <div className="error-message">
        ⚠️ {threatStoryError}
      </div>
    )}

    {threatStoryData && !threatStoryLoading && (
      <>
        <div className="result-header">
          <div>
            <h3>🕵️ Communication Threat Narrative</h3>
            <p>
              Evidence-based summary generated from
              available communication intelligence.
            </p>
          </div>

          <div
            className={`risk-badge ${getRiskClass(
              threatStoryData.riskLevel
            )}`}
          >
            {threatStoryData.riskLevel || "UNKNOWN"}
          </div>
        </div>

        <div className="score-card">
          <div className="main-score">
            {threatStoryData.riskScore ?? 0}
            <span>/100</span>
          </div>

          <div className="score-label">
            Threat Story Risk Score
          </div>
        </div>

        <div className="message-section">
          <h4>📖 Story Summary</h4>
          <p>
            {threatStoryData.summary ||
              "No threat summary is available."}
          </p>
        </div>

        <div className="message-section">
          <h4>🚨 Threat Indicators</h4>

          {threatStoryData.indicators &&
          threatStoryData.indicators.length > 0 ? (
            <div className="threat-list">
              {threatStoryData.indicators.map(
                (indicator, index) => (
                  <div
                    className="threat-item"
                    key={index}
                  >
                    ⚠️ {indicator}
                  </div>
                )
              )}
            </div>
          ) : (
            <div className="empty-state">
              No strong threat indicators detected.
            </div>
          )}
        </div>

        <div className="message-section">
          <h4>🕒 Evidence Timeline</h4>

          {threatStoryData.events &&
          threatStoryData.events.length > 0 ? (
            <div className="threat-list">
              {threatStoryData.events.map(
                (event, index) => (
                  <div
                    className="threat-item"
                    key={index}
                  >
                    <strong>{event.type}</strong>
                    {" — "}
                    <strong>{event.title}</strong>

                    <div>
                      {event.description}
                    </div>
                  </div>
                )
              )}
            </div>
          ) : (
            <div className="empty-state">
              No timeline events available.
            </div>
          )}
        </div>

        <div className="message-section">
          <h4>📊 Evidence Summary</h4>

          <div className="threat-list">
            <div className="threat-item">
              📞 Calls:{" "}
              {threatStoryData.evidence?.calls ?? 0}
            </div>

            <div className="threat-item">
              💬 Messages:{" "}
              {threatStoryData.evidence?.messages ?? 0}
            </div>

            <div className="threat-item">
              🔗 Suspicious URLs:{" "}
              {threatStoryData.evidence?.suspiciousUrls ?? 0}
            </div>

            <div className="threat-item">
              👥 Community Reports:{" "}
              {threatStoryData.evidence?.communityReports ?? 0}
            </div>
          </div>
        </div>

        {threatStoryData.crossChannelPattern && (
          <div className="message-section">
            <h4>🔗 Cross-Channel Pattern</h4>

            <div className="threat-item">
              {threatStoryData.crossChannelPattern}
            </div>
          </div>
        )}
      </>
    )}

    {!threatStoryData &&
      !threatStoryLoading &&
      !threatStoryError && (
        <div className="empty-state">
          Analyze a phone number to generate the threat story.
        </div>
      )}

  </div>
</section>
{/* =========================================================
    THREAT PREDICTION
========================================================= */}

<section className="section">
  <div className="section-header">
    <div>
      <h2>🔮 Threat Prediction</h2>
      <p>Evidence-based prediction of the likely threat type</p>
    </div>

    <button
      className="secondary-btn"
      onClick={loadThreatPrediction}
      disabled={threatPredictionLoading}
    >
      {threatPredictionLoading ? "Analyzing..." : "Refresh Prediction"}
    </button>
  </div>

  {threatPredictionLoading && (
    <div className="loading">
      Generating threat prediction...
    </div>
  )}

  {threatPredictionError && (
    <div className="error-box">
      {threatPredictionError}
    </div>
  )}

  {threatPredictionData && !threatPredictionLoading && (
    <>
      <div className="grid">
        <div className="card">
          <h3>Predicted Threat</h3>
          <div className="prediction-threat">
  {threatPredictionData.predictedThreat
    ?.replaceAll("_", " ")}
</div>

<p className="prediction-description">
  Based on currently available communication evidence.
</p>

        </div>

        <div className="card">
          <h3>Probability</h3>
         <div className="score-card">
  <div className="prediction-probability">
    {threatPredictionData.probability}%
  </div>

  <div className="prediction-bar">
    <div
      className="prediction-bar-fill"
      style={{
        width: `${Math.max(
          0,
          Math.min(100, Number(threatPredictionData.probability) || 0)
        )}%`,
      }}
    />
  </div>

  <p className="muted-text" style={{ marginTop: "10px" }}>
    Estimated threat probability
  </p>
</div>

        </div>

        <div className="card">
          <h3>Confidence</h3>
          <div
  className={`risk-badge ${
    threatPredictionData.confidenceLevel === "HIGH"
      ? "risk-high"
      : threatPredictionData.confidenceLevel === "MEDIUM"
      ? "risk-medium"
      : "risk-low"
  }`}
>
  {threatPredictionData.confidenceLevel}
</div>

        </div>

        <div className="card">
          <h3>Current Risk Score</h3>
          <div className="prediction-risk-score">
  <div className="prediction-risk-score-value">
    {threatPredictionData.currentRiskScore}
    <span>/100</span>
  </div>

  <div className="prediction-bar">
    <div
      className="prediction-bar-fill"
      style={{
        width: `${Math.max(
          0,
          Math.min(
            100,
            Number(threatPredictionData.currentRiskScore) || 0
          )
        )}%`,
      }}
    />
  </div>

  <p className="prediction-risk-caption">
    Current assessed risk score
  </p>
</div>

        </div>
      </div>

      <div className="message-section">
        <h3>🔍 Detection Indicators</h3>

        {threatPredictionData.indicators?.length > 0 ? (
          <ul className="threat-list">
  {threatPredictionData.indicators.map((indicator, index) => (
    <li key={`${indicator}-${index}`} className="threat-indicator">
      <span className="indicator-dot" aria-hidden="true" />
      <span>{indicator.replaceAll("_", " ")}</span>
    </li>
  ))}
</ul>

        ) : (
          <p>No strong indicators detected.</p>
        )}
      </div>

      <div className="message-section">
        <h3>🧠 Why This Prediction?</h3>

        {threatPredictionData.reasons?.length > 0 ? (
          <ul className="threat-list">
  {threatPredictionData.reasons.map((reason, index) => (
    <li key={`${reason}-${index}`} className="prediction-reason">
      <span className="reason-number">{index + 1}</span>
      <span>{reason}</span>
    </li>
  ))}
</ul>

        ) : (
          <p>
            Prediction is based on currently available
            communication evidence.
          </p>
        )}
      </div>

      <div className="message-section">
        <h3>🛡️ Recommended Action</h3>

        <div className="prediction-action">
  <div className="prediction-action-heading">
    <span className="prediction-action-icon">!</span>
    <span>Recommended Safety Action</span>
  </div>

  <p className="prediction-action-text">
    {threatPredictionData.recommendedAction}
  </p>

  <p className="prediction-action-note">
    Verify the sender independently before taking any action.
  </p>
</div>

      </div>

      <div className="message-section">
        <p className="muted-text">
          ⚠️ This prediction is an AI-assisted risk assessment
          based on available evidence. It is not a certainty or
          confirmation of criminal activity.
        </p>
      </div>
    </>
  )}
</section>
{/* =========================================================
    EMERGENCY HELP & REPORTING
========================================================= */}

<section className="section">
  <div className="section-header">
    <div>
      <h2>🚨 Emergency Help & Reporting</h2>
      <p>Quick access to cyber fraud assistance and emergency support.</p>
    </div>
  </div>

  <div className="grid">
    <div className="card">
      <h3>📞 Financial Cyber Fraud</h3>
      <p>
        If money has been lost due to online fraud, contact the
        national cyber fraud helpline immediately.
      </p>

      <a className="secondary-btn" href="tel:1930">
        Call 1930
      </a>
    </div>

    <div className="card">
      <h3>🚑 Emergency Assistance</h3>
      <p>
        For an immediate threat to personal safety, contact
        India's emergency response number.
      </p>

      <a className="secondary-btn" href="tel:112">
        Call 112
      </a>
    </div>

    <div className="card">
      <h3>📝 Report Cybercrime</h3>
      <p>
        Open the official National Cyber Crime Reporting Portal
        to report an incident.
      </p>

      <a
        className="secondary-btn"
        href="https://cybercrime.gov.in/"
        target="_blank"
        rel="noopener noreferrer"
      >
        Open Cybercrime Portal ↗
      </a>
    </div>
  </div>

  <div className="message-section">
    <h3>🛡️ Important Safety Advice</h3>
    <ul>
      <li>Never share your OTP, PIN, password, or CVV.</li>
      <li>Keep screenshots, transaction IDs, and relevant messages as evidence.</li>
      <li>Contact your bank immediately if an unauthorized transaction occurs.</li>
      <li>Use official helplines and verified government websites.</li>
    </ul>
    <p className="muted-text">
      SentriX AI provides assistance and risk assessments; it does
      not automatically contact authorities or submit complaints.
    </p>
  </div>
</section>




        {/* ==========================================
            SMS THREAT ANALYZER
        ========================================== */}

        <section className="section">

          <h2 className="section-title">
            💬 SMS Threat Analyzer
          </h2>

          <div className="threat-box">

            <div className="sms-form">

              <label>
                Sender Number
              </label>

              <input
                type="text"
                placeholder="+919876543210"
                value={senderNumber}
                onChange={(e) =>
                  setSenderNumber(
                    e.target.value
                  )
                }
              />

              <label>
                Message
              </label>

              <textarea
                rows="5"
                placeholder="Paste suspicious SMS here..."
                value={messageText}
                onChange={(e) =>
                  setMessageText(
                    e.target.value
                  )
                }
              />

              <button
                type="button"
                className="primary-button"
                onClick={analyzeMessage}
                disabled={messageLoading}
              >
                {messageLoading
                  ? "Analyzing Message..."
                  : "🔍 Analyze Message"}
              </button>

            </div>

            {messageError && (
              <div className="error-message">
                ⚠️ {messageError}
              </div>
            )}

            {messageData && (
              <div className="message-result">

                <div className="result-header">

                  <div>
                    <h3>
                      🧠 Message Analysis
                    </h3>

                    <p>
                      Suspicious message
                      detection
                    </p>
                  </div>

                  <div
                    className={`risk-badge ${getRiskClass(
                      messageData.riskLevel
                    )}`}
                  >
                    {messageData.riskLevel ||
                      "UNKNOWN"}
                  </div>

                </div>

                <div className="score-card">

                  <div className="main-score">
                    {messageData.riskScore ??
                      0}

                    <span>/100</span>
                  </div>

                  <div className="score-label">
                    Message Risk Score
                  </div>

                </div>

                <div className="grid grid-3">

                  <div className="card">

                    <span className="info-label">
                      🚨 Threat Type
                    </span>

                    <strong>
                      {messageData.threatType ||
                        "UNKNOWN"}
                    </strong>

                  </div>

                  <div className="card">

                    <span className="info-label">
                      📞 Sender
                    </span>

                    <strong>
                      {messageData.senderNumber ||
                        senderNumber}
                    </strong>

                  </div>

                  <div className="card">

                    <span className="info-label">
                      🔗 URLs Found
                    </span>

                    <strong>
                      {messageData
                        .suspiciousUrls
                        ?.length || 0}
                    </strong>

                  </div>

                </div>

                {messageData.suspiciousUrls &&
                  messageData.suspiciousUrls.length >
                    0 && (
                    <div className="message-section">

                      <h4>
                        🔗 Suspicious URLs
                      </h4>

                      {messageData.suspiciousUrls.map(
                        (url, index) => (
                          <div
                            key={index}
                            className="threat-item"
                          >
                            🔗 {url}
                          </div>
                        )
                      )}

                    </div>
                  )}

                <div className="message-section">

                  <h4>
                    ⚠️ Analysis Reasons
                  </h4>

                  {messageData.analysisReason &&
                  messageData.analysisReason.length >
                    0 ? (
                    messageData.analysisReason.map(
                      (reason, index) => (
                        <div
                          key={index}
                          className="threat-item"
                        >
                          ⚠️ {reason}
                        </div>
                      )
                    )
                  ) : (
                    <div className="threat-item">
                      ✅ No suspicious
                      indicators detected.
                    </div>
                  )}

                </div>

              </div>
            )}

          </div>

        </section>

        {/* ==========================================
            URL THREAT ANALYZER
        ========================================== */}

        <section className="section">

          <h2 className="section-title">
            🔗 URL Threat Analyzer
          </h2>

          <div className="threat-box">

            <div className="sms-form">

              <label>
                Suspicious URL
              </label>

              <input
                type="text"
                placeholder="https://example.com/login"
                value={urlInput}
                onChange={(e) =>
                  setUrlInput(
                    e.target.value
                  )
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleUrlAnalysis();
                  }
                }}
              />

              <button
                type="button"
                className="primary-button"
                onClick={handleUrlAnalysis}
                disabled={urlLoading}
              >
                {urlLoading
                  ? "Analyzing URL..."
                  : "🔍 Analyze URL"}
              </button>

            </div>

            {urlError && (
              <div className="error-message">
                ⚠️ {urlError}
              </div>
            )}

            {urlResult && (
              <div className="message-result">

                <div className="result-header">

                  <div>
                    <h3>
                      🧠 URL Analysis
                    </h3>

                    <p>
                      Suspicious URL threat
                      assessment
                    </p>
                  </div>

                  <div
                    className={`risk-badge ${getRiskClass(
                      urlResult.riskLevel
                    )}`}
                  >
                    {urlResult.riskLevel ||
                      "UNKNOWN"}
                  </div>

                </div>

                <div className="score-card">

                  <div className="main-score">
                    {urlResult.riskScore ??
                      0}

                    <span>/100</span>
                  </div>

                  <div className="score-label">
                    URL Risk Score
                  </div>

                </div>

                <div className="grid grid-3">

                  <div className="card">

                    <span className="info-label">
                      🚨 Threat Type
                    </span>

                    <strong>
                      {urlResult.threatType ||
                        "UNKNOWN"}
                    </strong>

                  </div>

                  <div className="card">

                    <span className="info-label">
                      🌐 Domain
                    </span>

                    <strong>
                      {urlResult.domain ||
                        "UNKNOWN"}
                    </strong>

                  </div>

                  <div className="card">

                    <span className="info-label">
                      🔒 Protocol
                    </span>

                    <strong>
                      {urlResult.protocol ||
                        "UNKNOWN"}
                    </strong>

                  </div>

                </div>

                {urlResult.indicators &&
                  urlResult.indicators.length >
                    0 && (
                    <div className="message-section">

                      <h4>
                        🚨 Threat Indicators
                      </h4>

                      {urlResult.indicators.map(
                        (indicator, index) => (
                          <div
                            key={index}
                            className="threat-item"
                          >
                            ⚠️ {indicator}
                          </div>
                        )
                      )}

                    </div>
                  )}

                <div className="message-section">

                  <h4>
                    ⚠️ Analysis Reasons
                  </h4>

                  {urlResult.reasons &&
                  urlResult.reasons.length >
                    0 ? (
                    urlResult.reasons.map(
                      (reason, index) => (
                        <div
                          key={index}
                          className="threat-item"
                        >
                          ⚠️ {reason}
                        </div>
                      )
                    )
                  ) : (
                    <div className="threat-item">
                      ✅ No suspicious
                      indicators detected.
                    </div>
                  )}

                </div>

                <div className="message-section">

                  <h4>
                    🛡️ Safety Note
                  </h4>

                  <div className="threat-item">
                    This assessment is based on
                    observable URL
                    characteristics. It is not a
                    guarantee that a URL is safe or
                    malicious.
                  </div>

                </div>

              </div>
            )}

          </div>

        </section>

        {/* ==========================================
            CALL THREAT ANALYZER
        ========================================== */}

        <section className="section">

          <h2 className="section-title">
            📞 Call Threat Analyzer
          </h2>

          <div className="threat-box">

            <div className="sms-form">

              <label>
                Caller Number
              </label>

              <input
                type="text"
                placeholder="+919876543210"
                value={callNumber}
                onChange={(e) =>
                  setCallNumber(
                    e.target.value
                  )
                }
              />

              <label>
                Call Type
              </label>

              <select
                value={callType}
                onChange={(e) =>
                  setCallType(
                    e.target.value
                  )
                }
              >

                <option value="INCOMING">
                  Incoming Call
                </option>

                <option value="MISSED">
                  Missed Call
                </option>

                <option value="OUTGOING">
                  Outgoing Call
                </option>

              </select>

              <label>
                Call Duration (seconds)
              </label>

              <input
                type="number"
                min="0"
                placeholder="Example: 15"
                value={callDuration}
                onChange={(e) =>
                  setCallDuration(
                    e.target.value
                  )
                }
              />

              <button
                type="button"
                className="primary-button"
                onClick={analyzeCall}
                disabled={callLoading}
              >
                {callLoading
                  ? "Analyzing Call..."
                  : "🔍 Analyze Call"}
              </button>

            </div>

            {callError && (
              <div className="error-message">
                ⚠️ {callError}
              </div>
            )}

            {callData && (
              <div className="message-result">

                <div className="result-header">

                  <div>
                    <h3>
                      📞 Call Analysis
                    </h3>

                    <p>
                      Behavioral analysis of
                      call activity
                    </p>
                  </div>

                  <div
                    className={`risk-badge ${getRiskClass(
                      callData.riskLevel
                    )}`}
                  >
                    {callData.riskLevel ||
                      "UNKNOWN"}
                  </div>

                </div>

                <div className="score-card">

                  <div className="main-score">
                    {callData.riskScore ??
                      0}

                    <span>/100</span>
                  </div>

                  <div className="score-label">
                    Call Risk Score
                  </div>

                </div>

                <div className="grid grid-4">

                  <div className="card">

                    <span className="info-label">
                      📞 Caller
                    </span>

                    <strong>
                      {callData.callerNumber ||
                        callNumber}
                    </strong>

                  </div>

                  <div className="card">

                    <span className="info-label">
                      📲 Call Type
                    </span>

                    <strong>
                      {callData.callType ||
                        callType}
                    </strong>

                  </div>

                  <div className="card">

                    <span className="info-label">
                      ⏱️ Duration
                    </span>

                    <strong>
                      {callData.duration ??
                        callDuration}{" "}
                      sec
                    </strong>

                  </div>

                  <div className="card">

                    <span className="info-label">
                      🔁 Frequency
                    </span>

                    <strong>
                      {callData.callFrequency ??
                        1}
                    </strong>

                  </div>

                </div>

                <div className="message-section">

                  <h4>
                    🚨 Suspicious Pattern
                  </h4>

                  <div className="threat-item">
                    {callData.suspiciousPattern
                      ? "⚠️ Suspicious calling pattern detected."
                      : "✅ No suspicious calling pattern detected."}
                  </div>

                </div>

                <div className="message-section">

                  <h4>
                    ⚠️ Analysis Reasons
                  </h4>

                  {callData.analysisReason &&
                  callData.analysisReason.length >
                    0 ? (
                    callData.analysisReason.map(
                      (reason, index) => (
                        <div
                          key={index}
                          className="threat-item"
                        >
                          ⚠️ {reason}
                        </div>
                      )
                    )
                  ) : (
                    <div className="threat-item">
                      ✅ No major suspicious
                      indicators detected.
                    </div>
                  )}

                </div>

              </div>
            )}

          </div>

        </section>

        {/* ==========================================
            AI RISK ENGINE
        ========================================== */}

        <section className="section">

          <h2 className="section-title">
            🧠 AI Risk Engine
          </h2>

          <div className="threat-box">

            <div className="result-header">

              <div>
                <h3>
                  Unified Threat Assessment
                </h3>

                <p>
                  Multiple security signals
                  combined into one risk
                  assessment.
                </p>
              </div>

              <div
                className={`risk-badge ${getRiskClass(
                  numberData?.riskLevel
                )}`}
              >
                {numberData?.riskLevel ||
                  "UNKNOWN"}
              </div>

            </div>

            <div className="score-card">

              <div className="main-score">
                {numberData?.unifiedRiskScore ??
                  0}

                <span>/100</span>
              </div>

              <div className="score-label">
                Unified Threat Score
              </div>

            </div>

            <div className="risk-breakdown">

              <div className="risk-item">

                <div className="risk-item-left">

                  <div className="risk-signal-icon">
                    📞
                  </div>

                  <div>
                    <span className="risk-signal-name">
                      Call Intelligence
                    </span>

                    <small>
                      Call behavior signals
                    </small>
                  </div>

                </div>

                <strong>
                  {numberData?.callRiskScore ??
                    0}
                </strong>

              </div>

              <div className="risk-item">

                <div className="risk-item-left">

                  <div className="risk-signal-icon">
                    💬
                  </div>

                  <div>
                    <span className="risk-signal-name">
                      Message Intelligence
                    </span>

                    <small>
                      SMS threat signals
                    </small>
                  </div>

                </div>

                <strong>
                  {numberData?.messageRiskScore ??
                    0}
                </strong>

              </div>

              <div className="risk-item">

                <div className="risk-item-left">

                  <div className="risk-signal-icon">
                    🚨
                  </div>

                  <div>
                    <span className="risk-signal-name">
                      Community Intelligence
                    </span>

                    <small>
                      Report-based signals
                    </small>
                  </div>

                </div>

                <strong>
                  {numberData?.communityRiskScore ??
                    0}
                </strong>

              </div>

              <div className="risk-item">

                <div className="risk-item-left">

                  <div className="risk-signal-icon">
                    🧠
                  </div>

                  <div>
                    <span className="risk-signal-name">
                      Behavior Intelligence
                    </span>

                    <small>
                      Repeated activity signals
                    </small>
                  </div>

                </div>

                <strong>
                  {numberData?.behaviorRiskScore ??
                    0}
                </strong>

              </div>

            </div>

          </div>

        </section>

        {/* ==========================================
            THREAT INTELLIGENCE
        ========================================== */}

        <section className="section">

          <h2 className="section-title">
            🚨 Threat Intelligence
          </h2>

          <div className="threat-intelligence">

            {numberData?.riskReasons &&
            numberData.riskReasons.length >
              0 ? (
              numberData.riskReasons.map(
                (reason, index) => (
                  <div
                    className="threat-row"
                    key={index}
                  >

                    <span className="threat-row-icon">
                      ⚠️
                    </span>

                    <div className="threat-row-text">

                      <strong>
                        Security Signal
                      </strong>

                      <p>
                        {reason}
                      </p>

                    </div>

                    <span className="risk-badge risk-medium">
                      SIGNAL
                    </span>

                  </div>
                )
              )
            ) : (
              <>
                <div className="threat-row">

                  <span className="threat-row-icon">
                    🔍
                  </span>

                  <div className="threat-row-text">

                    <strong>
                      No analyzed threat signals
                    </strong>

                    <p>
                      Run a phone, SMS, URL or
                      call analysis to generate
                      security intelligence.
                    </p>

                  </div>

                </div>

                <div className="threat-row">

                  <span className="threat-row-icon">
                    🛡️
                  </span>

                  <div className="threat-row-text">

                    <strong>
                      SentriX monitoring ready
                    </strong>

                    <p>
                      Security analysis engine is
                      available.
                    </p>

                  </div>

                </div>
              </>
            )}

          </div>

        </section>

        {/* ==========================================
            THREAT ANALYTICS
        ========================================== */}

        <section className="section">

          <h2 className="section-title">
            📈 Threat Analytics
          </h2>

          <div className="grid grid-4">

            <div className="security-card">

              <div className="security-card-title">
                Overall Score
              </div>

              <div className="security-card-value">
                {numberData?.unifiedRiskScore ??
                  0}
              </div>

              <div className="risk-label">
                Unified assessment
              </div>

            </div>

            <div className="security-card">

              <div className="security-card-title">
                Message Score
              </div>

              <div className="security-card-value">
                {messageData?.riskScore ?? 0}
              </div>

              <div className="risk-label">
                Latest SMS analysis
              </div>

            </div>

            <div className="security-card">

              <div className="security-card-title">
                Call Score
              </div>

              <div className="security-card-value">
                {callData?.riskScore ?? 0}
              </div>

              <div className="risk-label">
                Latest call analysis
              </div>

            </div>

            <div className="security-card">

              <div className="security-card-title">
                Threat Level
              </div>

              <div className="security-card-value">
                {numberData?.riskLevel ||
                  "UNKNOWN"}
              </div>

              <div className="risk-label">
                Current assessment
              </div>

            </div>

          </div>

        </section>

        {/* ==========================================
            EVIDENCE TIMELINE
        ========================================== */}

        <section className="section">

          <h2 className="section-title">
            🕒 Evidence Timeline
          </h2>

          <div className="threat-intelligence">

            <div className="threat-row">

              <span className="threat-row-icon">
                🟢
              </span>

              <div className="threat-row-text">

                <strong>
                  Analysis interface ready
                </strong>

                <p>
                  SentriX security dashboard
                  initialized.
                </p>

              </div>

            </div>

            {phoneInfo && (
              <div className="threat-row">

                <span className="threat-row-icon">
                  📱
                </span>

                <div className="threat-row-text">

                  <strong>
                    Phone intelligence captured
                  </strong>

                  <p>
                    Number validation and
                    numbering metadata analyzed.
                  </p>

                </div>

              </div>
            )}

            {messageData && (
              <div className="threat-row">

                <span className="threat-row-icon">
                  💬
                </span>

                <div className="threat-row-text">

                  <strong>
                    SMS analysis completed
                  </strong>

                  <p>
                    Message threat indicators
                    analyzed.
                  </p>

                </div>

              </div>
            )}

            {urlResult && (
              <div className="threat-row">

                <span className="threat-row-icon">
                  🔗
                </span>

                <div className="threat-row-text">

                  <strong>
                    URL analysis completed
                  </strong>

                  <p>
                    URL structure and suspicious
                    indicators analyzed.
                  </p>

                </div>

                <span
                  className={`risk-badge ${getRiskClass(
                    urlResult.riskLevel
                  )}`}
                >
                  {urlResult.riskLevel ||
                    "UNKNOWN"}
                </span>

              </div>
            )}

            {callData && (
              <div className="threat-row">

                <span className="threat-row-icon">
                  📞
                </span>

                <div className="threat-row-text">

                  <strong>
                    Call analysis completed
                  </strong>

                  <p>
                    Call behavior and frequency
                    analyzed.
                  </p>

                </div>

                <span
                  className={`risk-badge ${getRiskClass(
                    callData.riskLevel
                  )}`}
                >
                  {callData.riskLevel ||
                    "UNKNOWN"}
                </span>

              </div>
            )}

            {numberData && (
              <div className="threat-row">

                <span className="threat-row-icon">
                  🛡️
                </span>

                <div className="threat-row-text">

                  <strong>
                    Unified threat assessment
                    completed
                  </strong>

                  <p>
                    Multiple security signals
                    were combined into the
                    current risk assessment.
                  </p>

                </div>

                <span
                  className={`risk-badge ${getRiskClass(
                    numberData.riskLevel
                  )}`}
                >
                  {numberData.riskLevel ||
                    "UNKNOWN"}
                </span>

              </div>
            )}

          </div>

        </section>

      </main>

      {/* FOOTER */}

      <footer className="footer">
        SentriX AI • AI-Powered Communication
        Threat Intelligence
      </footer>

    </div>
  );
}

export default App;