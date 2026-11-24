const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const { parsePhoneNumberFromString } = require("libphonenumber-js");

require("dotenv").config();

const NumberReport = require("./models/NumberReport");
const MessageAnalysis = require("./models/MessageAnalysis");
const CallAnalysis = require("./models/CallAnalysis");
const BehaviorAnalysis = require("./models/BehaviorAnalysis");
const UnifiedRisk = require("./models/UnifiedRisk");
const RiskHistory = require("./models/RiskHistory");
const CrossChannelAnalysis = require("./models/CrossChannelAnalysis");
const ThreatGraph = require("./models/ThreatGraph");
const URLAnalysis = require("./models/URLAnalysis");
const app = express();

app.use(cors());
app.use(express.json());

/* =========================================================
   MONGODB CONNECTION
========================================================= */

const MONGO_URI =
    process.env.MONGO_URI ||
    "mongodb://127.0.0.1:27017/callshield";

mongoose
    .connect(MONGO_URI)
    .then(() => {
        console.log("MongoDB connected successfully ✅");
    })
    .catch((error) => {
        console.error("MongoDB connection error:", error);
    });

/* =========================================================
   HELPER FUNCTIONS
========================================================= */
function normalizePhoneNumber(phoneNumber) {
    if (!phoneNumber || typeof phoneNumber !== "string") {
        return "";
    }

    try {
        const input = phoneNumber.trim();

        const parsedNumber = input.startsWith("+")
            ? parsePhoneNumberFromString(input)
            : parsePhoneNumberFromString(input, "IN");

        if (parsedNumber && parsedNumber.isValid()) {
            if (parsedNumber.country === "IN") {
                return parsedNumber.nationalNumber;
            }

            return parsedNumber.number.replace(/\D/g, "");
        }

        return input.replace(/\D/g, "");
    } catch (error) {
        return phoneNumber.replace(/\D/g, "");
    }
}
function getPhoneInfo(phoneNumber) {
    try {
        let parsedNumber;

        if (phoneNumber.trim().startsWith("+")) {
            parsedNumber = parsePhoneNumberFromString(
                phoneNumber.trim()
            );
        } else {
            parsedNumber = parsePhoneNumberFromString(
                phoneNumber.trim(),
                "IN"
            );
        }

        if (!parsedNumber) {
            return null;
        }

        return {
            valid: parsedNumber.isValid(),
            internationalNumber: parsedNumber.number,
            countryCode: parsedNumber.countryCallingCode,
            country: parsedNumber.country || "UNKNOWN",
            nationalNumber: parsedNumber.nationalNumber
        };
    } catch (error) {
        return null;
    }
}

function getRiskLevel(score) {
    if (score >= 70) {
        return "HIGH";
    }

    if (score >= 30) {
        return "MEDIUM";
    }

    if (score > 0) {
        return "LOW";
    }

    return "UNKNOWN";
}

/* =========================================================
   HOME ROUTE
========================================================= */


    app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "SentriX AI backend is running successfully 🚀",
        service: "AI-Powered Communication Threat Intelligence",
        status: "ONLINE"
    });
});
    

/* =========================================================
   1. ANALYZE PHONE NUMBER
========================================================= */

app.post("/api/analyze-number", async (req, res) => {
    try {
        const { phoneNumber } = req.body;

        if (!phoneNumber || !phoneNumber.trim()) {
            return res.status(400).json({
                success: false,
                message: "Phone number is required."
            });
        }

        const normalizedNumber = phoneNumber
            .replace(/\s+/g, "")
            .replace(/-/g, "");

        if (normalizedNumber.replace(/\D/g, "").length < 10) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid phone number."
            });
        }

        const phoneInfo = getPhoneInfo(normalizedNumber);

        let report = await NumberReport.findOne({
            phoneNumber: normalizedNumber.replace(/\D/g, "")
        });

        if (!report) {
            report = await NumberReport.create({
               phoneNumber: normalizedNumber,
                riskLevel: "UNKNOWN",
                riskScore: 0
            });
        }

        return res.json({
            success: true,
            message: "Phone number analyzed successfully.",
            phoneInfo,
            data: report
        });
    } catch (error) {
        console.error("Analyze Number Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to analyze phone number."
        });
    }
});

/* =========================================================
   2. REPORT PHONE NUMBER
========================================================= */

app.post("/api/report-number", async (req, res) => {
    try {
        const { phoneNumber, reportType } = req.body;

        if (!phoneNumber || !phoneNumber.trim()) {
            return res.status(400).json({
                success: false,
                message: "Phone number is required."
            });
        }

        if (!["SPAM", "FRAUD"].includes(reportType)) {
            return res.status(400).json({
                success: false,
                message: "Report type must be SPAM or FRAUD."
            });
        }

        const normalizedNumber = normalizePhoneNumber(phoneNumber);

        if (normalizedNumber.length < 10) {
            return res.status(400).json({
                success: false,
                message: "Invalid phone number."
            });
        }

        let report = await NumberReport.findOne({
            phoneNumber: normalizedNumber
        });

        if (!report) {
            report = new NumberReport({
                phoneNumber: normalizedNumber
            });
        }

        report.totalReports += 1;

        if (reportType === "SPAM") {
            report.spamReports += 1;
        }

        if (reportType === "FRAUD") {
            report.fraudReports += 1;
        }

        report.riskScore = Math.min(
            100,
            report.spamReports * 10 +
                report.fraudReports * 20
        );

        report.riskLevel = getRiskLevel(report.riskScore);

        await report.save();

        res.json({
            success: true,
            message: "Number report saved successfully.",
            data: report
        });
    } catch (error) {
        console.error("Report Number Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to save number report."
        });
    }
});

/* =========================================================
   3. GET NUMBER INFORMATION
========================================================= */

app.get("/api/number/:phoneNumber", async (req, res) => {
    try {
        const phoneNumber = req.params.phoneNumber;

        const normalizedNumber = normalizePhoneNumber(phoneNumber);

        const report = await NumberReport.findOne({
            phoneNumber: normalizedNumber
        });

        if (!report) {
            return res.json({
                success: true,
                message: "No community report found.",
                data: {
                    phoneNumber: normalizedNumber,
                    riskLevel: "UNKNOWN",
                    riskScore: 0,
                    totalReports: 0,
                    spamReports: 0,
                    fraudReports: 0
                }
            });
        }

        res.json({
            success: true,
            message: "Number information retrieved successfully.",
            data: report
        });
    } catch (error) {
        console.error("Get Number Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve number information."
        });
    }
});

/* =========================================================
   4. DASHBOARD SUMMARY
========================================================= */

app.get("/api/dashboard-summary", async (req, res) => {
    try {
        const totalNumbers = await NumberReport.countDocuments();

        const highRisk = await NumberReport.countDocuments({
            riskLevel: "HIGH"
        });

        const mediumRisk = await NumberReport.countDocuments({
            riskLevel: "MEDIUM"
        });

        const lowRisk = await NumberReport.countDocuments({
            riskLevel: "LOW"
        });

        const totalSpamReports = await NumberReport.aggregate([
            {
                $group: {
                    _id: null,
                    total: {
                        $sum: "$spamReports"
                    }
                }
            }
        ]);

        const totalFraudReports = await NumberReport.aggregate([
            {
                $group: {
                    _id: null,
                    total: {
                        $sum: "$fraudReports"
                    }
                }
            }
        ]);

        res.json({
            success: true,
            data: {
                totalNumbers,
                highRisk,
                mediumRisk,
                lowRisk,
                totalSpamReports:
                    totalSpamReports[0]?.total || 0,
                totalFraudReports:
                    totalFraudReports[0]?.total || 0
            }
        });
    } catch (error) {
        console.error("Dashboard Summary Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load dashboard summary."
        });
    }
});

/* =========================================================
   5. SMS / MESSAGE ANALYZER
========================================================= */

app.post("/api/analyze-message", async (req, res) => {
    try {
        const {
            senderNumber,
            messageText
        } = req.body;

        if (!senderNumber || !senderNumber.trim()) {
            return res.status(400).json({
                success: false,
                message: "Sender number is required."
            });
        }
        const normalizedNumber = normalizePhoneNumber(senderNumber);

if (normalizedNumber.length < 10) {
    return res.status(400).json({
        success: false,
        message: "Invalid sender phone number."
    });
}

        if (!messageText || !messageText.trim()) {
            return res.status(400).json({
                success: false,
                message: "Message text is required."
            });
        }

        const suspiciousWords = [
            "urgent",
            "verify",
            "blocked",
            "account",
            "bank",
            "otp",
            "password",
            "click",
            "winner",
            "prize",
            "refund",
            "kyc"
        ];

        const lowerMessage = messageText.toLowerCase();

        const detectedWords = suspiciousWords.filter(
            (word) => lowerMessage.includes(word)
        );

        const urlMatches =
    messageText.match(/https?:\/\/[^\s]+/gi) || [];

        let riskScore =
            detectedWords.length * 8;

        if (urlMatches.length > 0) {
            riskScore += 25;
        }

        riskScore = Math.min(100, riskScore);

        const riskLevel = getRiskLevel(riskScore);

        let threatType = "NORMAL";

        if (
            lowerMessage.includes("otp") ||
            lowerMessage.includes("password") ||
            lowerMessage.includes("kyc")
        ) {
            threatType = "PHISHING";
        } else if (
            lowerMessage.includes("winner") ||
            lowerMessage.includes("prize")
        ) {
            threatType = "SCAM";
        } else if (urlMatches.length > 0) {
            threatType = "SUSPICIOUS_LINK";
        }

        const analysisReason = [];

        if (detectedWords.length > 0) {
            analysisReason.push(
                `Suspicious keywords detected: ${detectedWords.join(", ")}`
            );
        }

        if (urlMatches.length > 0) {
            analysisReason.push(
                "Message contains one or more URLs."
            );
        }

        if (analysisReason.length === 0) {
            analysisReason.push(
                "No major suspicious indicators detected."
            );
        }

        const analysis =
            await MessageAnalysis.create({
               senderNumber: normalizePhoneNumber(senderNumber),
                messageText: messageText.trim(),
                riskLevel,
                riskScore,
                threatType,
                suspiciousUrls: urlMatches,
                analysisReason
            });

        res.json({
            success: true,
            message: "Message analyzed successfully.",
            data: analysis
        });
    } catch (error) {
        console.error("Message Analysis Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to analyze message."
        });
    }
});

/* =========================================================
   6. CALL ANALYZER
========================================================= */
app.post("/api/analyze-call",
 async (req, res) => {
    try {
        const {
            callerNumber,
            callType,
            duration
        } = req.body;

        if (!callerNumber || !callerNumber.trim()) {
            return res.status(400).json({
                success: false,
                message: "Caller number is required."
            });
        }

        const finalCallType =
            ["INCOMING", "OUTGOING", "MISSED"].includes(
                callType
            )
                ? callType
                : "INCOMING";

        const finalDuration =
            typeof duration === "number"
                ? duration
                : Number(duration) || 0;

       const normalizedNumber = normalizePhoneNumber(callerNumber);

if (normalizedNumber.length < 10) {
    return res.status(400).json({
        success: false,
        message: "Invalid caller phone number."
    });
}

        const previousCallCount =
            await CallAnalysis.countDocuments({
                callerNumber: normalizedNumber
            });

        const callFrequency =
            previousCallCount + 1;

        const communityReport =
            await NumberReport.findOne({
                phoneNumber: normalizedNumber
            });

        let riskScore = 0;
        const analysisReason = [];
        let suspiciousPattern = false;

        if (callFrequency >= 5) {
            riskScore += 40;
            suspiciousPattern = true;

            analysisReason.push(
                "Repeated calls detected from the same number."
            );
        }

        if (
            finalDuration > 0 &&
            finalDuration < 5 &&
            callFrequency >= 3
        ) {
            riskScore += 25;
            suspiciousPattern = true;

            analysisReason.push(
                "Multiple very short calls detected."
            );
        }

        if (communityReport) {
            if (communityReport.spamReports > 0) {
                const spamScore = Math.min(
                    20,
                    communityReport.spamReports * 5
                );

                riskScore += spamScore;

                analysisReason.push(
                    "Community spam reports are associated with this number."
                );
            }

            if (communityReport.fraudReports > 0) {
                const fraudScore = Math.min(
                    30,
                    communityReport.fraudReports * 10
                );

                riskScore += fraudScore;

                analysisReason.push(
                    "Community fraud reports are associated with this number."
                );
            }
        }

        riskScore = Math.min(100, riskScore);

        const riskLevel = getRiskLevel(riskScore);

        if (analysisReason.length === 0) {
            analysisReason.push(
                "No major suspicious call pattern detected."
            );
        }

        const analysis =
            await CallAnalysis.create({
                callerNumber: normalizedNumber,
                callType: finalCallType,
                duration: finalDuration,
                riskLevel,
                riskScore,
                callFrequency,
                suspiciousPattern,
                analysisReason
            });

        res.json({
            success: true,
            message: "Call analyzed successfully.",
            data: analysis
        });
    } catch (error) {
        console.error("Call Analysis Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to analyze call."
        });
    }
});

/* =========================================================
   7. BEHAVIOR ANALYSIS
========================================================= */

app.get("/api/behavior/:phoneNumber", async (req, res) => {
    try {
        const normalizedNumber = normalizePhoneNumber(req.params.phoneNumber);

if (normalizedNumber.length < 10) {
    return res.status(400).json({
        success: false,
        message: "Invalid phone number."
    });
}

        const calls = await CallAnalysis.find({
            callerNumber: normalizedNumber
        });

        const report = await NumberReport.findOne({
            phoneNumber: normalizedNumber
        });

        const totalCalls = calls.length;

        const missedCalls = calls.filter(
            (call) => call.callType === "MISSED"
        ).length;

        const shortCalls = calls.filter(
            (call) =>
                call.duration > 0 &&
                call.duration < 5
        ).length;

        const repeatedCalls = calls.filter(
            (call) => call.callFrequency >= 3
        ).length;

        const spamReports =
            report?.spamReports || 0;

        const fraudReports =
            report?.fraudReports || 0;

        let behaviorRiskScore = 0;

        const behaviorReasons = [];

        if (missedCalls >= 3) {
            behaviorRiskScore += 15;

            behaviorReasons.push(
                "Multiple missed calls detected."
            );
        }

        if (shortCalls >= 3) {
            behaviorRiskScore += 20;

            behaviorReasons.push(
                "Repeated short-duration calls detected."
            );
        }

        if (repeatedCalls >= 2) {
            behaviorRiskScore += 25;

            behaviorReasons.push(
                "Repeated calling behavior detected."
            );
        }

        if (spamReports > 0) {
            behaviorRiskScore += Math.min(
                20,
                spamReports * 5
            );

            behaviorReasons.push(
                "Community spam reports detected."
            );
        }

        if (fraudReports > 0) {
            behaviorRiskScore += Math.min(
                30,
                fraudReports * 10
            );

            behaviorReasons.push(
                "Community fraud reports detected."
            );
        }

        behaviorRiskScore = Math.min(
            100,
            behaviorRiskScore
        );

        const behaviorRiskLevel =
            getRiskLevel(behaviorRiskScore);

        if (behaviorReasons.length === 0) {
            behaviorReasons.push(
                "No significant suspicious behavior detected."
            );
        }

        const behavior =
            await BehaviorAnalysis.findOneAndUpdate(
                {
                    phoneNumber: normalizedNumber
                },
                {
                    phoneNumber: normalizedNumber,
                    totalCalls,
                    missedCalls,
                    shortCalls,
                    repeatedCalls,
                    spamReports,
                    fraudReports,
                    behaviorRiskScore,
                    behaviorRiskLevel,
                    behaviorReasons
                },
                {
                    new: true,
                    upsert: true
                }
            );

        res.json({
            success: true,
            message: "Behavior analysis completed.",
            data: behavior
        });
    } catch (error) {
        console.error("Behavior Analysis Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to analyze behavior."
        });
    }
});

/* =========================================================
   8. UNIFIED RISK ANALYSIS
========================================================= */

app.get("/api/unified-risk/:phoneNumber", async (req, res) => {
    try {
        const inputNumber =
            req.params.phoneNumber;

        const normalizedNumber = normalizePhoneNumber(inputNumber);

        if (normalizedNumber.length < 10) {
            return res.status(400).json({
                success: false,
                message: "Invalid phone number."
            });
        }

        const phoneInfo =
            getPhoneInfo(inputNumber);

        const latestCall =
            await CallAnalysis.findOne({
                callerNumber: normalizedNumber
            }).sort({ createdAt: -1 });

        const latestMessage =
            await MessageAnalysis.findOne({
                senderNumber: normalizedNumber
            }).sort({ createdAt: -1 });

        const numberReport =
            await NumberReport.findOne({
                phoneNumber: normalizedNumber
            });

        const behavior =
            await BehaviorAnalysis.findOne({
                phoneNumber: normalizedNumber
            });

        const callRiskScore =
            latestCall?.riskScore || 0;

        const messageRiskScore =
            latestMessage?.riskScore || 0;

        const communityRiskScore =
            numberReport
                ? Math.min(
                      100,
                      numberReport.spamReports * 5 +
                          numberReport.fraudReports * 10
                  )
                : 0;

        const behaviorRiskScore =
            behavior?.behaviorRiskScore || 0;

        const unifiedRiskScore =
            callRiskScore * 0.25 +
            messageRiskScore * 0.30 +
            communityRiskScore * 0.20 +
            behaviorRiskScore * 0.25;

        const roundedScore =
            Math.round(
                unifiedRiskScore * 10
            ) / 10;

        const riskLevel =
            getRiskLevel(roundedScore);

        const riskReasons = [];

        if (callRiskScore > 0) {
            riskReasons.push(
                `Call intelligence contributed a risk score of ${callRiskScore}.`
            );
        }

        if (messageRiskScore > 0) {
            riskReasons.push(
                `Message intelligence contributed a risk score of ${messageRiskScore}.`
            );
        }

        if (communityRiskScore > 0) {
            riskReasons.push(
                `Community reports contributed a risk score of ${communityRiskScore}.`
            );
        }

        if (behaviorRiskScore > 0) {
            riskReasons.push(
                `Behavior analysis contributed a risk score of ${behaviorRiskScore}.`
            );
        }

        if (riskReasons.length === 0) {
            riskReasons.push(
                "No significant threat signals are currently available."
            );
        }

        const unifiedRisk =
            await UnifiedRisk.findOneAndUpdate(
                {
                    phoneNumber: normalizedNumber
                },
                {
                    phoneNumber: normalizedNumber,
                    callRiskScore,
                    messageRiskScore,
                    communityRiskScore,
                    behaviorRiskScore,
                    unifiedRiskScore: roundedScore,
                    riskLevel,
                    riskReasons
                },
                {
                    new: true,
                    upsert: true
                }
            );
            const historyData = {
    phoneNumber: normalizedNumber,
    riskScore: unifiedRisk.unifiedRiskScore,
    riskLevel: unifiedRisk.riskLevel,
    callRiskScore: unifiedRisk.callRiskScore,
    messageRiskScore: unifiedRisk.messageRiskScore,
    communityRiskScore: unifiedRisk.communityRiskScore,
    behaviorRiskScore: unifiedRisk.behaviorRiskScore,
    reasons: unifiedRisk.riskReasons
};

const latestHistory = await RiskHistory.findOne({
    phoneNumber: normalizedNumber
}).sort({ createdAt: -1 });

const historyChanged =
    !latestHistory ||
    latestHistory.riskScore !== historyData.riskScore ||
    latestHistory.riskLevel !== historyData.riskLevel ||
    latestHistory.callRiskScore !== historyData.callRiskScore ||
    latestHistory.messageRiskScore !== historyData.messageRiskScore ||
    latestHistory.communityRiskScore !== historyData.communityRiskScore ||
    latestHistory.behaviorRiskScore !== historyData.behaviorRiskScore ||
    JSON.stringify(latestHistory.reasons || []) !==
    JSON.stringify(historyData.reasons);

if (historyChanged) {
    await RiskHistory.create(historyData);
}


        res.json({
            success: true,
            message:
                "Unified risk analysis completed",
            phoneInfo: {
                valid:
                    phoneInfo?.valid || false,
                internationalNumber:
                    phoneInfo?.internationalNumber ||
                    null,
                countryCode:
                    phoneInfo?.countryCode ||
                    null,
                country:
                    phoneInfo?.country ||
                    "UNKNOWN",
                nationalNumber:
                    phoneInfo?.nationalNumber ||
                    normalizedNumber
            },
            data: unifiedRisk
        });
    } catch (error) {
        console.error(
            "Unified Risk Analysis Error:",
            error
        );

        res.status(500).json({
            success: false,
            message:
                "Unable to perform unified risk analysis."
        });
    }
});

/* =========================================================
   9. PHONE INTELLIGENCE
========================================================= */

app.get("/api/phone-info/:phoneNumber", async (req, res) => {
    try {
        const inputNumber =
            req.params.phoneNumber;

        const phoneInfo =
            getPhoneInfo(inputNumber);

        if (!phoneInfo) {
            return res.status(400).json({
                success: false,
                message:
                    "Unable to parse phone number."
            });
        }

        res.json({
            success: true,
            message:
                "Phone information retrieved successfully.",
            data: {
                phoneNumber: inputNumber,
                valid: phoneInfo.valid,
                country:
                    phoneInfo.country,
                countryCode:
                    phoneInfo.countryCode,
                nationalNumber:
                    phoneInfo.nationalNumber,
                internationalNumber:
                    phoneInfo.internationalNumber
            }
        });
    } catch (error) {
        console.error("Phone Info Error:", error);

        res.status(500).json({
            success: false,
            message:
                "Unable to retrieve phone information."
        });
    }
});
// GET RISK HISTORY
app.get("/api/risk-history/:phoneNumber", async (req, res) => {
    try {
        const normalizedNumber = normalizePhoneNumber(req.params.phoneNumber);

if (normalizedNumber.length < 10) {
    return res.status(400).json({
        success: false,
        message: "Invalid phone number."
    });
}
        const history = await RiskHistory.find({
            phoneNumber: normalizedNumber
        })
            .sort({ createdAt: -1 })
            .limit(20);

        res.json({
            success: true,
            message: "Risk history retrieved successfully.",
            data: history
        });
    } catch (error) {
        console.error("Risk History Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve risk history."
        });
    }
});
// RISK TREND ANALYSIS
app.get("/api/risk-trend/:phoneNumber", async (req, res) => {
    try {
            const normalizedNumber = normalizePhoneNumber(req.params.phoneNumber);

        const history = await RiskHistory.find({
            phoneNumber: normalizedNumber
        })
            .sort({ createdAt: -1 })
            .limit(10);

        if (history.length === 0) {
            return res.json({
                success: true,
                message: "No risk history available.",
                data: {
                    currentScore: 0,
                    previousScore: 0,
                    change: 0,
                    trend: "NO_DATA",
                    message: "No previous risk assessment available."
                }
            });
        }

        const currentScore = history[0].riskScore || 0;

        const previousScore =
            history.length > 1
                ? history[1].riskScore || 0
                : currentScore;

        const change = currentScore - previousScore;

        let trend = "STABLE";
        let trendMessage = "Risk level is currently stable.";

        if (change > 0) {
            trend = "INCREASED";
            trendMessage =
                `Risk increased by ${change} points.`;
        } else if (change < 0) {
            trend = "DECREASED";
            trendMessage =
                `Risk decreased by ${Math.abs(change)} points.`;
        }

        res.json({
            success: true,
            message: "Risk trend analyzed successfully.",
            data: {
                currentScore,
                previousScore,
                change,
                trend,
                trendMessage
            }
        });

    } catch (error) {
        console.error("Risk Trend Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to analyze risk trend."
        });
    }
});

/* =========================================================
   10. URL THREAT ANALYZER
========================================================= */

app.post("/api/analyze-url", async (req, res) => {
    try {
        const { url } = req.body;

        if (!url || !url.trim()) {
            return res.status(400).json({
                success: false,
                message: "URL is required."
            });
        }

        const inputUrl = url.trim();

        let parsedUrl;

        try {
            parsedUrl = new URL(inputUrl);
        } catch (error) {
            return res.status(400).json({
                success: false,
                message:
                    "Invalid URL. Please enter a complete URL such as https://example.com"
            });
        }

        const indicators = [];
        const reasons = [];

        const protocol =
            parsedUrl.protocol.replace(":", "");

        const hostname =
            parsedUrl.hostname;

        /* HTTPS CHECK */

        if (protocol !== "https") {
            indicators.push("NO_HTTPS");

            reasons.push(
                "The URL does not use HTTPS."
            );
        }

        /* IP ADDRESS CHECK */

        const ipPattern =
            /^(?:\d{1,3}\.){3}\d{1,3}$/;

        if (ipPattern.test(hostname)) {
            indicators.push("IP_ADDRESS_HOST");

            reasons.push(
                "The URL uses an IP address instead of a domain name."
            );
        }

        /* SUSPICIOUS KEYWORDS */

        const suspiciousKeywords = [
            "login",
            "verify",
            "account",
            "secure",
            "update",
            "password",
            "bank",
            "wallet",
            "payment",
            "bonus",
            "winner",
            "claim",
            "refund",
            "kyc",
            "otp"
        ];

        const lowerUrl =
            inputUrl.toLowerCase();

        const matchedKeywords =
            suspiciousKeywords.filter(
                (keyword) =>
                    lowerUrl.includes(keyword)
            );

        if (matchedKeywords.length > 0) {
            indicators.push(
                "SUSPICIOUS_KEYWORDS"
            );

            reasons.push(
                `Suspicious URL keywords detected: ${matchedKeywords.join(", ")}`
            );
        }

        /* LONG URL CHECK */

        if (inputUrl.length > 150) {
            indicators.push("LONG_URL");

            reasons.push(
                "The URL is unusually long."
            );
        }

        /* MULTIPLE SUBDOMAIN CHECK */

        const subdomainParts =
            hostname.split(".");

        if (subdomainParts.length >= 4) {
            indicators.push(
                "MULTIPLE_SUBDOMAINS"
            );

            reasons.push(
                "The URL contains multiple subdomains."
            );
        }

        /* @ SYMBOL CHECK */

        if (inputUrl.includes("@")) {
            indicators.push("AT_SYMBOL");

            reasons.push(
                "The URL contains an @ symbol, which can obscure the actual destination."
            );
        }

        /* URL SHORTENER CHECK */

        const shortenerDomains = [
            "bit.ly",
            "tinyurl.com",
            "t.co",
            "goo.gl",
            "is.gd",
            "ow.ly",
            "buff.ly",
            "cutt.ly",
            "shorturl.at"
        ];

        if (
            shortenerDomains.includes(
                hostname.toLowerCase()
            )
        ) {
            indicators.push(
                "URL_SHORTENER"
            );

            reasons.push(
                "The URL uses a URL-shortening service."
            );
        }

        /* RISK SCORE */

        let riskScore = 0;

        if (protocol !== "https") {
            riskScore += 15;
        }

        if (ipPattern.test(hostname)) {
            riskScore += 30;
        }

        if (matchedKeywords.length > 0) {
            riskScore += Math.min(
                30,
                matchedKeywords.length * 5
            );
        }

        if (inputUrl.length > 150) {
            riskScore += 10;
        }

        if (subdomainParts.length >= 4) {
            riskScore += 10;
        }

        if (inputUrl.includes("@")) {
            riskScore += 20;
        }

        if (
            shortenerDomains.includes(
                hostname.toLowerCase()
            )
        ) {
            riskScore += 20;
        }

        riskScore = Math.min(
            100,
            riskScore
        );

        const riskLevel =
            getRiskLevel(riskScore);

        let threatType = "NORMAL";

        if (
            matchedKeywords.length > 0 ||
            inputUrl.includes("@")
        ) {
            threatType =
                "POSSIBLE_PHISHING";
        } else if (
            shortenerDomains.includes(
                hostname.toLowerCase()
            )
        ) {
            threatType =
                "SUSPICIOUS_SHORT_URL";
        } else if (
            ipPattern.test(hostname)
        ) {
            threatType =
                "IP_BASED_SUSPICIOUS_URL";
        }

        if (reasons.length === 0) {
            reasons.push(
                "No major suspicious URL indicators detected."
            );
        }
        await URLAnalysis.create({
    url: inputUrl,
    domain: hostname,
    protocol,
    riskScore,
    riskLevel,
    threatType,
    indicators,
    reasons
});

        res.json({
            success: true,
            message:
                "URL analyzed successfully.",
            data: {
                url: inputUrl,
                domain: hostname,
                protocol,
                riskScore,
                riskLevel,
                threatType,
                indicators,
                reasons,
                analyzedAt:
                    new Date().toISOString()
            }
        });
    } catch (error) {
        console.error("URL Analysis Error:", error);

        res.status(500).json({
            success: false,
            message:
                "Unable to analyze URL."
        });
    }
});

/* =========================================================
   11. CROSS-CHANNEL CORRELATION
========================================================= */

app.get("/api/cross-channel/:phoneNumber", async (req, res) => {
    try {
            const normalizedNumber = normalizePhoneNumber(req.params.phoneNumber);

        if (!normalizedNumber || normalizedNumber.length < 10) {
            return res.status(400).json({
                success: false,
                message: "Invalid phone number."
            });
        }

        // Fetch activity from the communication channels
        const calls = await CallAnalysis.find({
            callerNumber: normalizedNumber
        });

        const messages = await MessageAnalysis.find({
            senderNumber: normalizedNumber
        });

        const report = await NumberReport.findOne({
            phoneNumber: normalizedNumber
        });

        // URL activity is derived from suspicious URLs
        // found in analyzed SMS messages.
        let urlActivity = 0;

        messages.forEach((message) => {
            if (
                Array.isArray(message.suspiciousUrls) &&
                message.suspiciousUrls.length > 0
            ) {
                urlActivity += message.suspiciousUrls.length;
            }
        });

        const callActivity = calls.length;
        const smsActivity = messages.length;
        const communityReports =
            report?.totalReports || 0;

        // Identify active channels
        const channelsDetected = [];

        if (callActivity > 0) {
            channelsDetected.push("CALL");
        }

        if (smsActivity > 0) {
            channelsDetected.push("SMS");
        }

        if (urlActivity > 0) {
            channelsDetected.push("URL");
        }

        if (communityReports > 0) {
            channelsDetected.push("COMMUNITY");
        }

        // Calculate correlation score
        let correlationScore = 0;
        const correlationReasons = [];

        if (callActivity > 0) {
            correlationScore += 20;

            correlationReasons.push(
                `${callActivity} call event(s) detected.`
            );
        }

        if (smsActivity > 0) {
            correlationScore += 20;

            correlationReasons.push(
                `${smsActivity} SMS event(s) detected.`
            );
        }

        if (urlActivity > 0) {
            correlationScore += 25;

            correlationReasons.push(
                `${urlActivity} suspicious URL event(s) detected.`
            );
        }

        if (communityReports > 0) {
            correlationScore += Math.min(
                communityReports * 10,
                25
            );

            correlationReasons.push(
                `${communityReports} community report(s) found.`
            );
        }

        // Multiple active channels strengthen correlation.
        if (channelsDetected.length >= 2) {
            correlationScore += 10;

            correlationReasons.push(
                "Activity detected across multiple communication channels."
            );
        }

        correlationScore = Math.min(
            correlationScore,
            100
        );

        // Determine correlation level
        let correlationLevel = "UNKNOWN";

        if (correlationScore >= 70) {
            correlationLevel = "HIGH";
        } else if (correlationScore >= 30) {
            correlationLevel = "MEDIUM";
        } else if (correlationScore > 0) {
            correlationLevel = "LOW";
        }

        // Identify correlated threat pattern
        let threatPattern = "NO_CORRELATED_THREAT";

        if (
            callActivity > 0 &&
            smsActivity > 0 &&
            urlActivity > 0
        ) {
            threatPattern = "CALL_SMS_URL_CHAIN";

            correlationReasons.push(
                "Call, SMS and suspicious URL activity form a correlated communication pattern."
            );
        } else if (
            callActivity > 0 &&
            smsActivity > 0
        ) {
            threatPattern = "CALL_SMS_PATTERN";

            correlationReasons.push(
                "Call and SMS activity were detected for the same number."
            );
        } else if (
            smsActivity > 0 &&
            urlActivity > 0
        ) {
            threatPattern = "SMS_URL_PATTERN";

            correlationReasons.push(
                "SMS activity contains suspicious URL indicators."
            );
        } else if (
            communityReports > 0 &&
            channelsDetected.length >= 2
        ) {
            threatPattern = "COMMUNITY_CORRELATED_ACTIVITY";

            correlationReasons.push(
                "Community reports overlap with multi-channel activity."
            );
        }

        // Save or update the correlation record
        const analysis =
            await CrossChannelAnalysis.findOneAndUpdate(
                {
                    phoneNumber: normalizedNumber
                },
                {
                    phoneNumber: normalizedNumber,
                    channelsDetected,
                    callActivity,
                    smsActivity,
                    urlActivity,
                    communityReports,
                    correlationScore,
                    correlationLevel,
                    correlationReasons,
                    threatPattern
                },
                {
                    new: true,
                    upsert: true,
                    setDefaultsOnInsert: true
                }
            );

        res.json({
            success: true,
            message:
                "Cross-channel correlation completed successfully.",
            data: analysis
        });

    } catch (error) {
        console.error(
            "Cross-Channel Correlation Error:",
            error
        );

        res.status(500).json({
            success: false,
            message:
                "Unable to perform cross-channel correlation."
        });
    }
});

// ==============================
// THREAT GRAPH
// ==============================
app.get("/api/threat-graph/:phoneNumber", async (req, res) => {
    try {
        console.log("🔥 THREAT GRAPH ROUTE HIT");

       const normalizedNumber = normalizePhoneNumber(req.params.phoneNumber);

        console.log("📱 Normalized Number:", normalizedNumber);

        if (!normalizedNumber || normalizedNumber.length < 10) {
            return res.status(400).json({
                success: false,
                message: "Invalid phone number."
            });
        }

        const report = await NumberReport.findOne({
            phoneNumber: normalizedNumber
        });

        const calls = await CallAnalysis.find({
            callerNumber: normalizedNumber
        });

        const messages = await MessageAnalysis.find({
            senderNumber: normalizedNumber
        });

        const unifiedRisk = await UnifiedRisk.findOne({
            phoneNumber: normalizedNumber
        });

        const crossChannel = await CrossChannelAnalysis.findOne({
            phoneNumber: normalizedNumber
        });

        console.log("✅ All intelligence data loaded");

        const nodes = [];
        const relationships = [];

        // Phone node
        nodes.push({
            id: "phone",
            type: "PHONE",
            label: normalizedNumber
        });

        // Call node
        if (calls.length > 0) {
            nodes.push({
                id: "calls",
                type: "CALL",
                label: `${calls.length} Call Events`
            });

            relationships.push({
                source: "phone",
                target: "calls",
                relation: "CALL_ACTIVITY"
            });
        }

        // SMS node
        if (messages.length > 0) {
            nodes.push({
                id: "sms",
                type: "SMS",
                label: `${messages.length} SMS Events`
            });

            relationships.push({
                source: "phone",
                target: "sms",
                relation: "SMS_ACTIVITY"
            });
        }

        // Suspicious URL node
        const suspiciousUrlCount = messages.reduce(
            (total, message) => {
                return (
                    total +
                    (Array.isArray(message.suspiciousUrls)
                        ? message.suspiciousUrls.length
                        : 0)
                );
            },
            0
        );

        if (suspiciousUrlCount > 0) {
            nodes.push({
                id: "urls",
                type: "URL",
                label: `${suspiciousUrlCount} Suspicious URLs`
            });

            relationships.push({
                source: "sms",
                target: "urls",
                relation: "CONTAINS_URL"
            });
        }

        // Community reports
        if (report && report.totalReports > 0) {
            nodes.push({
                id: "community",
                type: "COMMUNITY",
                label: `${report.totalReports} Community Reports`
            });

            relationships.push({
                source: "phone",
                target: "community",
                relation: "REPORTED_BY_COMMUNITY"
            });
        }

        // Risk node
        if (unifiedRisk) {
            nodes.push({
                id: "risk",
                type: "RISK",
                label: `${unifiedRisk.unifiedRiskScore}/100 Risk`
            });

            relationships.push({
                source: "phone",
                target: "risk",
                relation: "HAS_RISK_ASSESSMENT"
            });
        }

        // Cross-channel node
        if (crossChannel) {
            nodes.push({
                id: "correlation",
                type: "CORRELATION",
                label:
                    crossChannel.threatPattern ||
                    "Correlated Activity"
            });

            relationships.push({
                source: "phone",
                target: "correlation",
                relation: "CORRELATED_ACTIVITY"
            });
        }

        // Calculate graph risk
        const unifiedScore =
            unifiedRisk &&
            typeof unifiedRisk.unifiedRiskScore === "number"
                ? unifiedRisk.unifiedRiskScore
                : null;

        const correlationScore =
            crossChannel &&
            typeof crossChannel.correlationScore === "number"
                ? crossChannel.correlationScore
                : null;

        const graphRiskScore =
            unifiedScore !== null
                ? unifiedScore
                : correlationScore !== null
                    ? correlationScore
                    : 0;

        let graphRiskLevel = "UNKNOWN";

        if (graphRiskScore >= 70) {
            graphRiskLevel = "HIGH";
        } else if (graphRiskScore >= 30) {
            graphRiskLevel = "MEDIUM";
        } else if (graphRiskScore > 0) {
            graphRiskLevel = "LOW";
        }

        console.log("📊 Graph Nodes:", nodes.length);
        console.log("🔗 Relationships:", relationships.length);
        console.log("⚠️ Risk Score:", graphRiskScore);
        console.log("⚠️ Risk Level:", graphRiskLevel);

        // Save / update graph
        const graph = await ThreatGraph.findOneAndUpdate(
            {
                phoneNumber: normalizedNumber
            },
            {
                $set: {
                    phoneNumber: normalizedNumber,
                    nodes: nodes,
                    relationships: relationships,
                    graphRiskScore: graphRiskScore,
                    graphRiskLevel: graphRiskLevel
                }
            },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        console.log("✅ Threat Graph saved successfully");

        return res.json({
            success: true,
            message: "Threat graph generated successfully.",
            data: graph
        });

    } catch (error) {
        console.error("=================================");
        console.error("❌ THREAT GRAPH ERROR");
        console.error("Error Name:", error.name);
        console.error("Error Message:", error.message);
        console.error("Error Stack:", error.stack);
        console.error("=================================");

        return res.status(500).json({
            success: false,
            message: "Unable to generate threat graph.",
            errorName: error.name,
            error: error.message
        });
    }
});
// ==============================
// THREAT PREDICTION
// ==============================
app.get("/api/threat-prediction/:phoneNumber", async (req, res) => {
    try {
        console.log("🔮 THREAT PREDICTION ROUTE HIT");

       const normalizedNumber = normalizePhoneNumber(req.params.phoneNumber);

        if (!normalizedNumber || normalizedNumber.length < 10) {
            return res.status(400).json({
                success: false,
                message: "Invalid phone number."
            });
        }

        // Load available intelligence
        const report = await NumberReport.findOne({
            phoneNumber: normalizedNumber
        });

        const calls = await CallAnalysis.find({
            callerNumber: normalizedNumber
        });

        const messages = await MessageAnalysis.find({
            senderNumber: normalizedNumber
        });

        const behavior = await BehaviorAnalysis.findOne({
            phoneNumber: normalizedNumber
        });

        const unifiedRisk = await UnifiedRisk.findOne({
            phoneNumber: normalizedNumber
        });

        const crossChannel = await CrossChannelAnalysis.findOne({
            phoneNumber: normalizedNumber
        });

        // Evidence counts
        const callCount = calls.length;
        const messageCount = messages.length;

        const suspiciousUrlCount = messages.reduce(
            (total, message) => {
                return (
                    total +
                    (Array.isArray(message.suspiciousUrls)
                        ? message.suspiciousUrls.length
                        : 0)
                );
            },
            0
        );

        const communityReports =
            report?.totalReports || 0;

        const riskScore =
            typeof unifiedRisk?.unifiedRiskScore === "number"
                ? unifiedRisk.unifiedRiskScore
                : typeof behavior?.behaviorRiskScore === "number"
                    ? behavior.behaviorRiskScore
                    : 0;

        const indicators = [];

        if (callCount > 0) {
            indicators.push("CALL_ACTIVITY");
        }

        if (messageCount > 0) {
            indicators.push("SMS_ACTIVITY");
        }

        if (suspiciousUrlCount > 0) {
            indicators.push("SUSPICIOUS_URL");
        }

        if (communityReports > 0) {
            indicators.push("COMMUNITY_REPORTS");
        }

        if (crossChannel?.threatPattern) {
            indicators.push(crossChannel.threatPattern);
        }

        // Predict likely threat
        let predictedThreat = "LOW_RISK_COMMUNICATION";
        let probability = Math.min(
            95,
            Math.max(10, Math.round(riskScore))
        );

        if (
            suspiciousUrlCount > 0 &&
            messageCount > 0
        ) {
            predictedThreat = "PHISHING_OR_CREDENTIAL_THEFT";
        } else if (
            communityReports > 0 &&
            callCount > 0
        ) {
            predictedThreat = "SCAM_OR_FRAUD_CALL";
        } else if (
            callCount >= 3
        ) {
            predictedThreat = "REPEATED_SPAM_CALLING";
        } else if (
            messageCount > 0
        ) {
            predictedThreat = "SUSPICIOUS_SMS_ACTIVITY";
        }

        // Increase probability when multiple channels correlate
        if (
            indicators.length >= 3
        ) {
            probability = Math.min(
                95,
                probability + 10
            );
        }

        let confidenceLevel = "LOW";

        if (probability >= 70) {
            confidenceLevel = "HIGH";
        } else if (probability >= 40) {
            confidenceLevel = "MEDIUM";
        }

        // Explain prediction
        const reasons = [];

        if (callCount > 0) {
            reasons.push(
                `${callCount} call event(s) detected.`
            );
        }

        if (messageCount > 0) {
            reasons.push(
                `${messageCount} SMS event(s) detected.`
            );
        }

        if (suspiciousUrlCount > 0) {
            reasons.push(
                `${suspiciousUrlCount} suspicious URL indicator(s) detected.`
            );
        }

        if (communityReports > 0) {
            reasons.push(
                `${communityReports} community report(s) associated with this number.`
            );
        }

        if (crossChannel?.threatPattern) {
            reasons.push(
                `Cross-channel pattern: ${crossChannel.threatPattern}.`
            );
        }

        if (reasons.length === 0) {
            reasons.push(
                "Prediction is based on the currently available communication evidence."
            );
        }

        // Recommended preventive action
        let recommendedAction =
            "Continue monitoring the communication and verify the sender before responding.";

        if (
            predictedThreat ===
            "PHISHING_OR_CREDENTIAL_THEFT"
        ) {
            recommendedAction =
                "Do not open suspicious links or share OTPs, passwords, banking details, or credentials.";
        } else if (
            predictedThreat ===
            "SCAM_OR_FRAUD_CALL"
        ) {
            recommendedAction =
                "Do not share financial information. Verify the caller through an independent official channel.";
        } else if (
            predictedThreat ===
            "REPEATED_SPAM_CALLING"
        ) {
            recommendedAction =
                "Avoid repeated unknown calls and consider blocking or reporting the number.";
        } else if (
            predictedThreat ===
            "SUSPICIOUS_SMS_ACTIVITY"
        ) {
            recommendedAction =
                "Verify the message source before clicking links or sharing sensitive information.";
        }

        return res.json({
            success: true,
            message: "Threat prediction generated successfully.",
            data: {
                phoneNumber: normalizedNumber,
                predictedThreat,
                probability,
                confidenceLevel,
                currentRiskScore: riskScore,
                indicators,
                reasons,
                recommendedAction,
                generatedAt: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error("=================================");
        console.error("❌ THREAT PREDICTION ERROR");
        console.error("Error Name:", error.name);
        console.error("Error Message:", error.message);
        console.error("Error Stack:", error.stack);
        console.error("=================================");

        return res.status(500).json({
            success: false,
            message: "Unable to generate threat prediction.",
            errorName: error.name,
            error: error.message
        });
    }
});
/* =========================================================
   THREAT STORY
========================================================= */

app.get("/api/threat-story/:phoneNumber", async (req, res) => {
    try {
        console.log("📖 THREAT STORY ROUTE HIT");

        const normalizedNumber = normalizePhoneNumber(req.params.phoneNumber);

        if (!normalizedNumber || normalizedNumber.length < 10) {
            return res.status(400).json({
                success: false,
                message: "Invalid phone number."
            });
        }

        const report = await NumberReport.findOne({
            phoneNumber: normalizedNumber
        });

        const calls = await CallAnalysis.find({
            callerNumber: normalizedNumber
        }).sort({ createdAt: 1 });

        const messages = await MessageAnalysis.find({
            senderNumber: normalizedNumber
        }).sort({ createdAt: 1 });

        const behavior = await BehaviorAnalysis.findOne({
            phoneNumber: normalizedNumber
        });

        const unifiedRisk = await UnifiedRisk.findOne({
            phoneNumber: normalizedNumber
        });

        const crossChannel = await CrossChannelAnalysis.findOne({
            phoneNumber: normalizedNumber
        });

        const callCount = calls.length;
        const messageCount = messages.length;

        const suspiciousUrlCount = messages.reduce(
            (total, message) =>
                total +
                (Array.isArray(message.suspiciousUrls)
                    ? message.suspiciousUrls.length
                    : 0),
            0
        );

        const communityReports =
            report?.totalReports || 0;

        const riskScore =
            typeof unifiedRisk?.unifiedRiskScore === "number"
                ? Math.round(unifiedRisk.unifiedRiskScore)
                : typeof behavior?.behaviorRiskScore === "number"
                    ? Math.round(behavior.behaviorRiskScore)
                    : typeof report?.riskScore === "number"
                        ? Math.round(report.riskScore)
                        : 0;

        const riskLevel = getRiskLevel(riskScore);

        const indicators = [];

        if (callCount > 0) {
            indicators.push(
                `${callCount} communication call event(s) detected.`
            );
        }

        if (messageCount > 0) {
            indicators.push(
                `${messageCount} SMS event(s) detected.`
            );
        }

        if (suspiciousUrlCount > 0) {
            indicators.push(
                `${suspiciousUrlCount} suspicious URL indicator(s) detected.`
            );
        }

        if (communityReports > 0) {
            indicators.push(
                `${communityReports} community report(s) associated with this number.`
            );
        }

        if (crossChannel?.threatPattern) {
            indicators.push(
                `Cross-channel pattern: ${crossChannel.threatPattern}.`
            );
        }

        if (indicators.length === 0) {
            indicators.push(
                "No strong threat indicators are currently available."
            );
        }

        const events = [];

        calls.forEach((call, index) => {
            events.push({
                type: "CALL",
                title: `Call Event ${index + 1}`,
                description:
                    `Call activity detected from the analyzed number.`
            });
        });

        messages.forEach((message, index) => {
            events.push({
                type: "SMS",
                title: `Message Event ${index + 1}`,
                description:
                    suspiciousUrlCount > 0
                        ? "Message activity includes suspicious URL indicators."
                        : "Message activity detected from the analyzed number."
            });
        });

        let summary =
            "The available communication evidence does not currently indicate a strong threat pattern.";

        if (riskScore >= 70) {
            summary =
                "Available communication evidence indicates a high-risk pattern that requires caution and independent verification.";
        } else if (riskScore >= 30) {
            summary =
                "Available communication evidence indicates a moderate-risk pattern with signals that should be reviewed carefully.";
        } else if (
            callCount > 0 ||
            messageCount > 0 ||
            communityReports > 0
        ) {
            summary =
                "Communication activity is present, but the currently available evidence does not establish a high-confidence threat.";
        }

        if (
            suspiciousUrlCount > 0 &&
            messageCount > 0
        ) {
            summary =
                "The communication history includes SMS activity with suspicious URL indicators, which may be consistent with phishing or credential-theft attempts.";
        }

        if (
            crossChannel?.threatPattern
        ) {
            summary +=
                ` Cross-channel analysis identified the pattern: ${crossChannel.threatPattern}.`;
        }

        return res.json({
            success: true,
            message: "Threat story generated successfully.",
            data: {
                phoneNumber: normalizedNumber,
                riskScore,
                riskLevel,
                summary,
                indicators,
                events,
                evidence: {
                    calls: callCount,
                    messages: messageCount,
                    suspiciousUrls: suspiciousUrlCount,
                    communityReports
                },
                crossChannelPattern:
                    crossChannel?.threatPattern || ""
            }
        });

    } catch (error) {
        console.error("=================================");
        console.error("❌ THREAT STORY ERROR");
        console.error("Error Name:", error.name);
        console.error("Error Message:", error.message);
        console.error("Error Stack:", error.stack);
        console.error("=================================");

        return res.status(500).json({
            success: false,
            message: "Unable to generate threat story.",
            error: error.message
        });
    }
});
/* =========================================================
   SERVER START
========================================================= */

const PORT = 5000;

app.listen(PORT, () => {
    console.log(
        `SentriX AI server running on http://localhost:${PORT}`
    );
});
