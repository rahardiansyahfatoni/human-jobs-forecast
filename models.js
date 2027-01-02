// The only file to edit when AI models change.
// rows: [model, maker, score, price]. Copy scores exactly from the page in `url`, all from the same test.
// unit "%" = share of the test passed. unit "votes" = rating from people choosing between two results.
// unit "judged" = rating from AI judges choosing between two results.
const LINEUP = "December 2026";
const VALS = "Vals AI, an independent tester";
const TESTS = {
  code: { label: "Coding", test: "Terminal-Bench 4.1", by: VALS, date: "22 Dec 2026", unit: "%", per: "per test task",
    url: "https://www.vals.ai/benchmarks/terminal-bench-4-1", what: "Long, multi-step computer jobs, marked pass or fail.",
    note: "Other coding tests pick different winners.",
    rows: [["GPT-6.3 Astra","OpenAI",71.72,"$5.53"],["Claude Opus 5.6","Anthropic",67.17,"$2.56"],["Claude Fable 5.2","Anthropic",66.16,"$14.56"],["GPT-6.2 Astra","OpenAI",65.66,"$4.69"],["Gemini 4 Carbon","Google",64.14,"$7.45"]] },
  sheet: { label: "Spreadsheets and numbers", test: "Excel Modeling Benchmark 1.1", by: VALS, date: "22 Dec 2026", unit: "%", per: "per test task",
    url: "https://www.vals.ai/benchmarks/emb-v1-1", what: "Building complete financial models in Excel.",
    note: "This tests banking spreadsheets, which are harder than most office ones.",
    rows: [["GPT-6.3 Astra","OpenAI",78.23,"$5.03"],["Claude Fable 5.2","Anthropic",77.38,"$6.67"],["Claude Fable 5.1","Anthropic",76.73,"$15.93"],["Claude Opus 5.6","Anthropic",76.48,"$2.13"],["Gemini 4 Carbon","Google",76.47,"$5.76"]] },
  finance: { label: "Finance analysis", test: "Finance Agent 2.1", by: VALS, date: "22 Dec 2026", unit: "%", per: "per test task",
    url: "https://www.vals.ai/benchmarks/fabv2-1", what: "Entry-level analyst research using public company filings.",
    rows: [["Claude Fable 5.2","Anthropic",69.47,"$4.83"],["Gemini 4 Neon","Google",68.56,"$5.85"],["Claude Opus 5.6","Anthropic",67.90,"$2.87"],["Claude Opus 5.5","Anthropic",67.85,"$8.91"],["Gemini 4 Argon","Google",67.66,"$4.32"]] },
  tax: { label: "Tax", test: "Tax Agent Bench", by: VALS, date: "22 Dec 2026", unit: "%", per: "per test task",
    url: "https://www.vals.ai/benchmarks/tax_agent_bench", what: "Research-level questions on US corporate tax.",
    note: "US tax only. It says little about tax rules elsewhere.",
    rows: [["Gemini 4 Neon","Google",54.89,"$4.95"],["Gemini 4 Hydrogen","Google",52.30,"$3.87"],["Gemini 4 Carbon","Google",51.78,"$6.34"],["Claude Fable 5.1","Anthropic",50.75,"$13.18"],["Qwen 3.8 Max 0902","Alibaba",49.66,"$4.07"]] },
  legal: { label: "Legal research", test: "Legal Research Bench 2", by: VALS, date: "30 Dec 2026", unit: "%", per: "per test task",
    url: "https://www.vals.ai/benchmarks/legal_research", what: "Legal research questions where every check must pass.",
    rows: [["Astra for Law","OpenAI",66.83,"$23.45"],["Gemini 4 Carbon","Google",63.94,"$8.72"],["Gemini 4 Neon","Google",63.46,"$7.04"],["Gemini 4 Argon","Google",62.98,"$3.11"],["Gemini Helium","Google",62.02,"$1.29"]] },
  mednote: { label: "Patient and client notes", test: "MedScribe", by: VALS, date: "9 Dec 2026", unit: "%",
    url: "https://www.vals.ai/benchmarks/medscribe", what: "Writing clinical notes from doctor and patient conversations.",
    note: "It tests note-writing only, not diagnosis or care. The conversations are synthetic.",
    rows: [["Claude Opus 5.5","Anthropic",91.43,""],["Claude Fable 5.1","Anthropic",91.29,""],["Claude Sonnet 5.5","Anthropic",91.10,""],["Claude Opus 5","Anthropic",90.98,""],["Inkling 2 Small","Thinking Machines",90.16,""]] },
  grade: { label: "Grading", test: "SAGE", by: VALS, date: "9 Dec 2026", unit: "%", per: "for the whole test",
    url: "https://www.vals.ai/benchmarks/sage", what: "Grading handwritten university maths and computer science work.",
    note: "It tests grading only, not teaching.",
    rows: [["GPT-6.3 Astra","OpenAI",93.50,"$127.02"],["Claude Opus 5.5","Anthropic",91.30,"$69.08"],["GPT-6.1 Sol","OpenAI",90.49,"$20.17"],["Claude Haiku 5.5","Anthropic",89.83,"$3.93"],["Gemini 4 Argon","Google",89.46,"$18.26"]] },
  research: { label: "Research", test: "DeepSearchQA", by: "Google, published through Kaggle", date: "30 Dec 2026", unit: "%",
    url: "https://www.benchleader.com/benchmarks/kaggle_dsqa", what: "Questions that need many facts found. Missing one fails the question.",
    note: "Google made this test, and a Google model leads it.",
    rows: [["Gemini 4 Neon","Google",88.8,""],["GPT-6.2 Sol","OpenAI",88.3,""],["GPT-6.2 Astra","OpenAI",85.9,""],["Gemini 4 Hydrogen","Google",84.8,""],["Gemini 3.1 Pro","Google",79.3,""]] },
  support: { label: "Customer support", test: "τ³-Banking", by: "Artificial Analysis, an independent tester", date: "29 Dec 2026", unit: "%",
    url: "https://www.benchleader.com/benchmarks/aa_tau_banking", what: "Solving a simulated bank customer's request while following policy.",
    rows: [["Qwen3.8 Max","Alibaba",51.3,""],["Grok 4.6","xAI",50.7,""],["Muse Spark 1.3","Meta",50.5,""],["GLM-5.3","Z.ai",50.3,""],["Qwen3.8 2.4T A95B","Alibaba",49.1,""]] },
  sales: { label: "Sales", test: "SalesBench", by: "Vals AI, on a test built by Actively AI", date: "8 Dec 2026", unit: "%", per: "per test task",
    url: "https://www.benchleader.com/benchmarks/vals_salesbench", what: "Reviewing deals, writing to buyers and preparing meetings.",
    note: "The company that built this test sells AI tools for sales teams.",
    rows: [["GPT-6.2 Astra","OpenAI",56.0,"$0.79"],["GPT-6.2 Sol","OpenAI",54.1,"$0.16"],["GPT-5.6 Sol","OpenAI",52.4,"$0.50"],["Claude Sonnet 5.5","Anthropic",52.1,"$1.94"],["Claude Opus 5.5","Anthropic",50.7,"$2.10"]] },
  admin: { label: "Admin and computer work", test: "CUA-bench Work", by: VALS, date: "21 Dec 2026", unit: "%", per: "per test task",
    url: "https://www.vals.ai/benchmarks/cua_work", what: "Doing office jobs in real apps with only a screen, mouse and keyboard.",
    note: "A small test: 40 tasks in 8 apps.",
    rows: [["Claude Opus 5.6","Anthropic",45.00,"$32.51"],["Claude Opus 5.5","Anthropic",43.59,"$36.46"],["Claude Sonnet 5.6","Anthropic",42.10,"$17.18"],["Gemini 4 Carbon","Google",30.00,"$72.27"],["Gemini 4 Neon","Google",27.50,"$91.39"]] },
  office: { label: "Reports and planning", test: "GDPval-AA 2.1", by: "Artificial Analysis, an independent tester", date: "30 Dec 2026", unit: "judged",
    url: "https://www.benchleader.com/benchmarks/aa_gdpval_elo", what: "Real work documents from 44 occupations, compared in pairs.",
    note: "AI models judge this one, not people. GPT-6.3 Astra was not visible in the list we read.",
    rows: [["Claude Opus 5.5","Anthropic",1880,""],["Muse Wonder Full","Meta",1858,""],["Kimi K3.1 Pro","Moonshot AI",1857,""],["Claude Sonnet 5.5","Anthropic",1848,""],["Claude Fable 5.2","Anthropic",1833,""]] },
  writing: { label: "Writing", test: "Arena, creative writing", by: "Arena, from public blind votes", date: "28 Dec 2026", unit: "votes",
    url: "https://arena.ai/leaderboard/chat/text/creative-writing", what: "People read two anonymous answers and pick the better one.",
    note: "The top scores are close enough to count as a tie.",
    rows: [["GPT-6.3 Astra","OpenAI",1547,""],["Gemini 4 Carbon","Google",1547,""],["Gemini 4 Argon","Google",1526,""],["Claude Fable 5.2","Anthropic",1524,""],["Gemini 4 Neon","Google",1518,""]] },
  image: { label: "Images and design", test: "Text-to-image arena", by: "Artificial Analysis, from blind votes", date: "9 Dec 2026", unit: "votes",
    url: "https://theairankings.com/best-ai-image-generator/", what: "People see two pictures and pick the better one.",
    rows: [["GPT Image 2.6 Sunburst","OpenAI",1265,""],["GPT Image 2.6 Flare","OpenAI",1227,""],["GPT Image 2.5 Sunburst","OpenAI",1227,""],["Nano Banana 3","Google",1215,"$0.034 per image"],["MAI-Image-2.7","Microsoft",1212,"$0.035 per image"]] },
  video: { label: "Video", test: "Text-to-video arena", by: "Artificial Analysis, from blind votes", date: "19 Dec 2026", unit: "votes",
    url: "https://iotdigitaltwinplm.com/ai-video-generation-model-leaderboard-december-2026-veo-sora-kling-muse-video-arena-elo-price-compared/", what: "People watch two clips and pick the better one.",
    note: "It tests making new clips, not editing your footage.",
    rows: [["Muse Video 2","Meta",1260,"$4.80 per minute"],["PixVerse V7","PixVerse",1209,"$8.45 per minute"],["HappyWan","",1197,"$12.00 per minute"],["Agnes Video 3.0 Preview","Sapiens AI",1174,"$4.80 per minute"],["Wan 3.0","Alibaba",1169,"$12.00 per minute"]] },
  music: { label: "Music", test: "Music arena, vocals", by: "Artificial Analysis, from blind votes", date: "29 Dec 2026", unit: "votes",
    url: "https://usefulai.com/models/collections/music-generation", what: "People hear two songs and pick the better one.",
    rows: [["Mureka V9.6","Skywork AI",1167,"$0.15 per song"],["ACE Music v1","ACE Studio",1155,"$0.12 per song"],["Suno v6","Suno",1149,"from $10 a month"],["Suno v6-mini","Suno",1137,"free plan"],["Eleven Music v2.5","ElevenLabs",1020,"$0.15 per minute"]] }
};

// IMF AI Preparedness Index, 2023, from 0 to 1. https://www.imf.org/external/datamapper/datasets/AIPI
const READY = {"AU": 0.727, "AT": 0.725, "BE": 0.672, "CA": 0.713, "HR": 0.582, "CY": 0.632, "CZ": 0.646, "DK": 0.779, "EE": 0.764, "FI": 0.758, "FR": 0.698, "DE": 0.753, "GR": 0.582, "HK": 0.701, "IS": 0.7, "IE": 0.693, "IL": 0.725, "IT": 0.621, "JP": 0.733, "KR": 0.727, "LV": 0.632, "LT": 0.665, "LU": 0.735, "MT": 0.659, "NL": 0.766, "NZ": 0.754, "NO": 0.706, "PT": 0.646, "SG": 0.801, "SK": 0.592, "SI": 0.634, "ES": 0.648, "SE": 0.748, "CH": 0.757, "GB": 0.731, "US": 0.771, "AL": 0.527, "DZ": 0.37, "AO": 0.26, "AR": 0.474, "AM": 0.493, "AZ": 0.471, "BS": 0.458, "BH": 0.515, "BB": 0.505, "BY": 0.471, "BZ": 0.423, "BO": 0.377, "BA": 0.428, "BW": 0.413, "BR": 0.501, "BN": 0.495, "BG": 0.577, "CV": 0.433, "CL": 0.586, "CN": 0.635, "CO": 0.489, "CR": 0.54, "DO": 0.469, "EC": 0.442, "EG": 0.394, "SV": 0.39, "SZ": 0.306, "FJ": 0.449, "GA": 0.323, "GE": 0.53, "GT": 0.39, "GY": 0.424, "HU": 0.563, "IN": 0.493, "ID": 0.516, "IR": 0.378, "IQ": 0.27, "JM": 0.434, "JO": 0.483, "KZ": 0.552, "KW": 0.461, "LB": 0.418, "LY": 0.245, "MY": 0.632, "MU": 0.525, "MX": 0.532, "MN": 0.484, "ME": 0.504, "MA": 0.429, "NA": 0.42, "OM": 0.533, "PK": 0.369, "PA": 0.501, "PY": 0.41, "PE": 0.491, "PH": 0.498, "PL": 0.597, "QA": 0.535, "MK": 0.482, "RO": 0.584, "RU": 0.559, "SA": 0.577, "RS": 0.537, "SC": 0.531, "ZA": 0.497, "LK": 0.436, "SR": 0.418, "SY": 0.298, "TH": 0.536, "TT": 0.436, "TN": 0.465, "TR": 0.54, "UA": 0.512, "AE": 0.628, "UY": 0.549, "VE": 0.275, "BD": 0.384, "BJ": 0.363, "BT": 0.442, "BF": 0.312, "BI": 0.295, "KH": 0.37, "CM": 0.341, "CF": 0.184, "TD": 0.234, "CG": 0.277, "CD": 0.247, "CI": 0.366, "DJ": 0.319, "ET": 0.254, "GM": 0.36, "GH": 0.425, "GN": 0.324, "HT": 0.268, "HN": 0.342, "KE": 0.445, "KG": 0.426, "LA": 0.33, "LS": 0.355, "LR": 0.37, "MG": 0.305, "MW": 0.34, "ML": 0.296, "MR": 0.233, "MD": 0.481, "MZ": 0.257, "MM": 0.327, "NP": 0.351, "NI": 0.331, "NE": 0.326, "NG": 0.336, "PG": 0.29, "RW": 0.437, "SN": 0.396, "SL": 0.298, "SD": 0.233, "TJ": 0.366, "TZ": 0.352, "TL": 0.428, "TG": 0.316, "UG": 0.354, "VN": 0.482, "YE": 0.253, "ZM": 0.371, "ZW": 0.305};

// Share of US firms that used AI in the past two weeks, in percent. US Census Bureau, Business Trends and Outlook Survey.
// Sectors: 12-week averages to 13 Dec 2026, from https://businesspulsedata.com/reports/ai-adoption-rate-by-industry/
// Farming: one survey, 21 Sep to 4 Oct 2026, wide margin, from https://autoesta.com/research/us-business-ai-use-by-industry/
// Sizes: averages for 19 Oct to 13 Dec 2026, from https://northernstarai.com/insights/ai-adoption-by-industry
const ALL_FIRMS = 24.6;
const SECTOR = { info: ["information", 47.6], prof: ["professional and technical services", 42.3], fin: ["finance and insurance", 39.4], edu: ["education", 39.4], prop: ["real estate and rental", 31.0], health: ["health care and social assistance", 25.7], make: ["manufacturing", 23.3], arts: ["arts, entertainment and recreation", 20.4], shop: ["retail", 19.2], util: ["utilities", 18.9], build: ["construction", 16.4], serv: ["other services", 14.1], mine: ["mining, oil and gas", 12.5], food: ["accommodation and food services", 12.2], move: ["transport and warehousing", 11.6], farm: ["farming, fishing and forestry", 6.0] };

// Company type: share of Indonesian companies that have adopted AI, in percent. Survey by Strand Partners for AWS, published August 2025.
// https://gizmologi.id/news/aws-adopsi-ai-di-indonesia/ and https://voi.id/en/technology/503107
const STARTUP = 52, ESTABLISHED = 41;
// Seniority. Workers aged 22 to 25 in AI-exposed jobs: employment 19% below where it would otherwise be (Stanford, August 2026).
// Companies that adopted AI: senior employment 6.7% higher than at similar companies that didn't (study of 41 countries).
const JUNIOR_GAP = 19, SENIOR_GAIN = 6.7;

// Starting point of the estimate. 1,580 AI researchers put a 50% chance on AI being able to do every human task by this year.
// Survey from December 2024, published September 2026: https://aiimpacts.org/wp-content/uploads/2026/09/ESPAI2024.pdf
const EXPERTS = 2042;

// Share of US employees who use AI at least a few times a week, at organisations that have adopted it, in percent.
// First: they strongly agree their manager supports it. Second: they don't. Gallup, 2026, read at
// https://founderreports.com/ai-mandate-statistics/
const BOSS_YES = 78, BOSS_NO = 44;
