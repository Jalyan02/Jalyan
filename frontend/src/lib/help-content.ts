export interface HelpEntry {
  title: string
  body: string
  source?: string
}

export const HELP_CONTENT = {
  // Overview
  "overview.totalFarmers": {
    title: "Total Farmers",
    body: "Count of Firestore users/{uid} documents with userType \"farmer\". Live — grows as new farmers onboard.",
    source: "users where userType == farmer",
  },
  "overview.avgConfidence": {
    title: "Avg Confidence",
    body: "Mean Repayment Confidence Score across every farmer. See any farmer's Risk Summary tab for how this is calculated per-farmer.",
    source: "avg(riskScore.confidence)",
  },
  "overview.avgBmpScore": {
    title: "Avg BMP Score",
    body: "Mean of the farmer-level score field — Jalyan's own Better Management Practices score, computed by the mobile app (0–14.5 scale), not by this dashboard.",
    source: "avg(users.score)",
  },
  "overview.activeStocking": {
    title: "Active Stocking",
    body: "Count of farmers who have at least one document in their stocking subcollection.",
    source: "count(stocking.length > 0)",
  },
  "overview.totalRevenue": {
    title: "Total Revenue",
    body: "Sum of the totalRevenue field across every farmer. This is a rollup the Jalyan app writes, not something derived from the Hisab ledger entries.",
    source: "sum(users.totalRevenue)",
  },
  "overview.totalHarvest": {
    title: "Total Harvest (kg)",
    body: "Sum of the quantityHarvestedKg rollup field across every farmer. Currently near-zero because very few farmers have recorded a harvest in this field yet — a real data-sparsity fact, not a display bug.",
    source: "sum(users.quantityHarvestedKg)",
  },
  "overview.registrationsChart": {
    title: "Registrations",
    body: "Farmers grouped by the month of their created_time field (when their account was first created in Firestore).",
    source: "group by month(users.created_time)",
  },
  "overview.constellation": {
    title: "Portfolio Constellation",
    body: "Every farmer as one bubble: clustered by FPC (farmDetails.associationName), sized by BMP score, colored by risk band. Positions come from a physics simulation (d3-force) — not meaningful coordinates on their own, just a way to see cluster composition at a glance. FPC labels are hidden by default (use the 'Show FPC labels' toggle below the chart) and cap at the 8 largest clusters even when shown. Click a bubble to open that farmer; click a label to isolate its cluster.",
  },
  "overview.quadrant": {
    title: "Risk Quadrant",
    body: "Every farmer plotted by BMP Score (x) vs. Repayment Confidence (y). Since BMP is 45% of the confidence formula, most points sit near the diagonal — the interesting cases are the ones that diverge, e.g. strong practices but low confidence (weak financial/behavioral signal) or the reverse.",
  },
  "overview.bandDonut": {
    title: "Risk Band Distribution",
    body: "Count of farmers per Band: High (confidence ≥70%), Medium (45–69%), Watch (<45%).",
    source: "count by riskScore.band",
  },
  "overview.scoreHistogram": {
    title: "BMP Score Distribution",
    body: "Histogram of every farmer's BMP score (users.score, 0–14.5 scale), bucketed into bins of 2.",
    source: "histogram(users.score)",
  },
  "overview.speciesChart": {
    title: "Species Prevalence",
    body: "For each fish species, the count of distinct farmers who have stocked it at least once across any of their stocking documents.",
    source: "count distinct farmers per species field",
  },
  "overview.dataProvenance": {
    title: "Data Provenance",
    body: "Real = actual Firestore farmers. Synthetic = a statistically-extrapolated demo cohort described in the original submission — not implemented in this dashboard, so this is always 0 today.",
  },

  // Directory
  "directory.colFarmer": {
    title: "Farmer",
    body: "Name, phone, and email from the farmer's users/{uid} document. Search matches any of these three fields.",
  },
  "directory.colFpc": {
    title: "FPC",
    body: "The farmer's Farmer Producer Company, from farmDetails.associationName. Farmers with none show as \"Unaffiliated\". Note: the separate root fpcDatabase collection is placeholder data and is not used here.",
    source: "farmDetails.data.associationName",
  },
  "directory.colBmpScore": {
    title: "BMP Score",
    body: "Jalyan's own Better Management Practices score for this farmer, 0–14.5 scale, computed by the mobile app.",
    source: "users.score",
  },
  "directory.colBand": {
    title: "Band",
    body: "High (confidence ≥70%), Medium (45–69%), or Watch (<45%) — derived directly from the Repayment Confidence Score.",
  },
  "directory.colConfidence": {
    title: "Confidence",
    body: "The Repayment Confidence Score — a transparent, rule-based blend of BMP practices (45%), the financial ledger (30%), and app-usage behavior (25%). Click a farmer to see the full breakdown.",
  },
  "directory.colLastActivity": {
    title: "Last Activity",
    body: "The most recent of: account creation, any daily-log timestamp, or any ledger-entry date. Feeds the \"responsiveness\" behavioral sub-score.",
  },

  // Farmer profile header
  "profile.band": {
    title: "Risk Band",
    body: "High (confidence ≥70%), Medium (45–69%), or Watch (<45%) — a direct readout of the Repayment Confidence Score, not a separately computed value.",
  },
  "profile.repaymentConfidence": {
    title: "Repayment Confidence",
    body: "The main score. 100 × [0.45×BMP-pillar + 0.30×Financial-pillar + 0.25×Behavioral-pillar]. Each pillar is itself a weighted blend of 3 sub-scores computed from real Firestore fields — see the Risk Summary tab for the full breakdown and drivers.",
  },
  "profile.bmpScoreStat": {
    title: "BMP Score",
    body: "Jalyan's own Better Management Practices score for this farmer (0–14.5 scale), computed by the mobile app — feeds into the Repayment Confidence Score's BMP pillar but is shown here as its own raw number too.",
    source: "users.score",
  },
  "profile.dataConfidenceStat": {
    title: "Data Confidence",
    body: "A different number from Repayment Confidence. It measures how much of the expected evidence (farm details 20%, pre-stocking 10%, stocking 20%, daily logs 25%, ledger 25%) actually exists for this farmer — not how good their score is.",
  },

  // Risk Summary tab
  "risk.pillarBmp": {
    title: "BMP Practices pillar (45% weight)",
    body: "Blend of: Platform BMP score (45%) + farm/pre-stocking practice checklist adherence (35%) + stocking quality incl. species diversity (20%).",
  },
  "risk.pillarFinancial": {
    title: "Financial Ledger pillar (30% weight)",
    body: "Blend of: Hisab ledger activity — how many entries exist (35%) + cash-flow signal, revenue vs. recorded cost (40%) + record formality — payment modes, revenue, harvest recorded (25%).",
  },
  "risk.pillarBehavioral": {
    title: "Behavioral pillar (25% weight)",
    body: "Blend of: daily-log consistency (45%) + onboarding depth, how many data sources exist (30%) + activity recency (25%).",
  },
  "risk.drivers": {
    title: "Why this score — key drivers",
    body: "Each of the 9 sub-scores' contribution to the final percentage, ranked by magnitude. A sub-score of exactly 50% contributes nothing; above pushes the score up, below pulls it down. Shows the top 6 by absolute impact.",
  },

  // BMP tab
  "bmp.farmInfra": {
    title: "Farm infrastructure",
    body: "Raw fields from the farmer's farmDetails document — pond area, count, water source, registration number, etc. Not used directly in scoring except via the practice checklist below.",
    source: "farmDetails.data",
  },
  "bmp.farmChecklist": {
    title: "Farm best practices",
    body: "13 boolean flags from farmDetails (bird netting, electric connection, fencing, monitoring, probiotics, etc.). The fraction marked true feeds bmpCompleteness.",
  },
  "bmp.preStockingChecklist": {
    title: "Pre-stocking best practices",
    body: "4 boolean flags from preStocking (pond-bottom compacting/fertilizing/liming, water quality measured). Averaged with the farm checklist into bmpCompleteness.",
  },
  "bmp.stockingHistory": {
    title: "Stocking history",
    body: "One card per document in the stocking subcollection. The average of each event's score.avScore (normalized to a 15-point scale), plus a small bonus for species diversity, feeds stockingQuality.",
  },

  // Ledger tab
  "ledger.entries": {
    title: "Ledger entries",
    body: "Count of documents in this farmer's hisab subcollection. Normalized by ÷6 (capped at 1) to produce the ledgerActivity sub-score.",
  },
  "ledger.totalSpend": {
    title: "Total recorded spend",
    body: "Sum of totalAmount (or amount if totalAmount is absent) across every hisab entry for this farmer.",
  },
  "ledger.reportedRevenue": {
    title: "Reported revenue",
    body: "The farmer-level totalRevenue rollup — not summed from ledger entries, it's a separate field the Jalyan app maintains.",
    source: "users.totalRevenue",
  },
  "ledger.netSignal": {
    title: "Net signal",
    body: "Reported revenue minus total recorded spend. A rough cash-flow read, not an audited P&L — feeds the cashflowSignal sub-score via a normalized margin calculation.",
  },
  "ledger.spendOverTime": {
    title: "Spend over time",
    body: "hisab entries grouped by the month of their expenseDate field.",
  },
  "ledger.spendByCategory": {
    title: "Spend by category",
    body: "hisab entries grouped by their category field (e.g. stocking, feed, harvest).",
  },
  "ledger.entriesTable": {
    title: "All entries",
    body: "Every hisab document for this farmer, most recent first, exactly as stored in Firestore.",
  },

  // Behavioral tab
  "behavioral.onboarding": {
    title: "Onboarding",
    body: "Whether onboardingCompleted is true on the farmer's user document. Contributes 0.4 of the onboardingDepth sub-score on its own.",
    source: "users.onboardingCompleted",
  },
  "behavioral.dailyLogs": {
    title: "Daily logs recorded",
    body: "Count of documents in the dailyDetails subcollection. Normalized by ÷10 (capped at 1) to produce loggingConsistency.",
  },
  "behavioral.lastActivity": {
    title: "Last activity",
    body: "Most recent of: account creation, any daily-log timestamp, any ledger-entry date. Feeds the responsiveness sub-score via a step function: ≤30 days = full score, ≤90 = 0.6, ≤180 = 0.3, older = 0.1.",
  },
  "behavioral.dataSources": {
    title: "Data sources populated",
    body: "Which of the 6 tracked subcollections (farmDetails, preStocking, stocking, dailyDetails, hisab, harvest) exist for this farmer at all. Drives 60% of onboardingDepth.",
  },
  "behavioral.recentLogs": {
    title: "Recent daily logs",
    body: "The 10 most recent dailyDetails entries, showing feeding frequency and fish/water health signals exactly as logged in the field.",
  },

  // FPC Cohorts
  "fpc.avgConfidence": {
    title: "Avg Confidence",
    body: "Mean Repayment Confidence Score across all farmers grouped under this FPC (farmDetails.associationName).",
  },
  "fpc.avgBmpScore": {
    title: "Avg BMP Score",
    body: "Mean of users.score across all farmers in this FPC.",
  },
  "fpc.bandMix": {
    title: "Band mix",
    body: "Proportional bar of how many farmers in this FPC fall into each risk band — green (High), amber (Medium), red (Watch).",
  },
} as const satisfies Record<string, HelpEntry>

export type HelpContentId = keyof typeof HELP_CONTENT
