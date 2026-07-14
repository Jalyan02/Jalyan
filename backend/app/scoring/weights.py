PILLAR_WEIGHTS = {
    "bmp": 0.45,
    "financial": 0.30,
    "behavioral": 0.25,
}

BMP_SUB_WEIGHTS = {
    "platformScore": 0.45,
    "bmpCompleteness": 0.35,
    "stockingQuality": 0.20,
}

FINANCIAL_SUB_WEIGHTS = {
    "ledgerActivity": 0.35,
    "cashflowSignal": 0.40,
    "formalitySignal": 0.25,
}

BEHAVIORAL_SUB_WEIGHTS = {
    "loggingConsistency": 0.45,
    "onboardingDepth": 0.30,
    "responsiveness": 0.25,
}

MAX_PLATFORM_SCORE = 14.5
MAX_STOCKING_AVG_SCORE = 15.0

FARM_DETAILS_GOOD_PRACTICE_FLAGS = [
    "birdNetting",
    "electricConnection",
    "farmDykes",
    "farmFence",
    "farmGate",
    "monitoring",
    "probiotics",
    "properRoadConnectivity",
    "foodDisinfection",
    "storageShed",
    "storageBasinsOrTanks",
    "waterCanals",
    "reservoir",
]

PRE_STOCKING_GOOD_PRACTICE_FLAGS = [
    "compactingThePondBottom",
    "fertilizingofPondBottom",
    "limingOfPondBottom",
    "waterQualityMeasured",
]

BAND_THRESHOLDS = {
    "High": 70,
    "Medium": 45,
}

DATA_CONFIDENCE_WEIGHTS = {
    "farmDetails": 0.20,
    "preStocking": 0.10,
    "stocking": 0.20,
    "dailyDetails": 0.25,
    "hisab": 0.25,
}
