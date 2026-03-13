import { useState, useEffect } from "react";

const CLUSTERS = [
  {
    id: "TN-S-07",
    name: "South TN Cluster 07",
    state: "Tamil Nadu",
    district: "Tirunelveli + Thoothukudi",
    pincodes: 14,
    population: "3.2L",
    demand: 18.4,
    confidence: 82,
    logisticsGap: "High",
    warehouseFeasibility: "Medium-High",
    competition: "Low",
    action: "Micro-fulfillment hub",
    viability: "High-priority",
    categories: ["Beauty", "Fashion", "FMCG"],
    nearestHub: "Tirunelveli city (22 km)",
    riskLevel: "Low",
    buyingPower: "Mid-income",
    pinList: ["627001","627002","627351","627354","627357","627411","627413","627416","627601","627602","627651","627657","628001","628002"],
    projectedROI: "₹2.1Cr in 18 months",
    entryBarrier: "Moderate",
    whyIgnored: "No major courier hub within 30km; last-mile cost historically high",
  },
  {
    id: "TN-W-03",
    name: "Western Ghats Cluster 03",
    state: "Tamil Nadu",
    district: "Coimbatore Rural + Nilgiris",
    pincodes: 9,
    population: "1.8L",
    demand: 11.2,
    confidence: 74,
    logisticsGap: "High",
    warehouseFeasibility: "Low",
    competition: "Very Low",
    action: "Pickup point + 3PL partner",
    viability: "Viable for pilot",
    categories: ["Electronics", "Pharma", "Home"],
    nearestHub: "Coimbatore (45 km)",
    riskLevel: "Medium",
    buyingPower: "Mid-income",
    pinList: ["641301","641302","641305","641401","641402","641601","641602","641652","641653"],
    projectedROI: "₹1.3Cr in 24 months",
    entryBarrier: "High",
    whyIgnored: "Hilly terrain; seasonal road closures; fragmented demand",
  },
  {
    id: "KA-N-11",
    name: "North Karnataka Cluster 11",
    state: "Karnataka",
    district: "Bidar + Kalaburagi",
    pincodes: 19,
    population: "5.1L",
    demand: 27.8,
    confidence: 88,
    logisticsGap: "Very High",
    warehouseFeasibility: "High",
    competition: "Very Low",
    action: "Regional warehouse",
    viability: "High-priority",
    categories: ["Fashion", "FMCG", "Electronics", "Beauty"],
    nearestHub: "Gulbarga town (12 km)",
    riskLevel: "Low",
    buyingPower: "Mid-income",
    pinList: ["585101","585102","585103","585201","585202","585203","585301","585302","585401","585403","585411","585421","585436","585443","585444","585445","585446","585447","585448"],
    projectedROI: "₹4.8Cr in 12 months",
    entryBarrier: "Low",
    whyIgnored: "Historically underfunded by logistics players; poor last-mile data",
  },
  {
    id: "AP-E-05",
    name: "East Andhra Cluster 05",
    state: "Andhra Pradesh",
    district: "East Godavari Rural",
    pincodes: 11,
    population: "2.6L",
    demand: 14.9,
    confidence: 69,
    logisticsGap: "Medium",
    warehouseFeasibility: "Medium",
    competition: "Low",
    action: "Dark store model",
    viability: "Emerging",
    categories: ["FMCG", "Fashion"],
    nearestHub: "Kakinada (18 km)",
    riskLevel: "Medium",
    buyingPower: "Low-mid income",
    pinList: ["533101","533102","533201","533213","533214","533215","533216","533287","533288","533289","533290"],
    projectedROI: "₹1.8Cr in 20 months",
    entryBarrier: "Moderate",
    whyIgnored: "Agricultural area; seasonal income variation; poor internet penetration until 2022",
  },
];

const VIABILITY_COLOR = {
  "High-priority": { bg: "#e8f5e9", text: "#1b5e20", dot: "#2e7d32" },
  "Viable for pilot": { bg: "#e3f2fd", text: "#0d47a1", dot: "#1565c0" },
  "Emerging": { bg: "#fff8e1", text: "#e65100", dot: "#ef6c00" },
  "Not viable": { bg: "#fce4ec", text: "#880e4f", dot: "#c62828" },
};

const RISK_COLOR = {
  "Low": "#1b5e20",
  "Medium": "#e65100",
  "High": "#b71c1c",
};

export default function App() {
  const [screen, setScreen] = useState("landing");
  const [scanForm, setScanForm] = useState({ state: "Tamil Nadu", category: "Beauty", income: "Mid", risk: "Medium", goal: "Warehouse" });
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanLog, setScanLog] = useState([]);
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [simHub, setSimHub] = useState(false);
  const [simPickup, setSimPickup] = useState(false);
  const [simCategory, setSimCategory] = useState("All");

  const runScan = () => {
    setScanning(true);
    setScanProgress(0);
    setScanLog([]);
    const logs = [
      "Loading pincode dataset...",
      "Cross-referencing courier serviceability...",
      "Computing shadow demand scores...",
      "Running cluster formation (DBSCAN)...",
      "Scoring commercial viability...",
      "Ranking opportunity zones...",
      "Generating case files...",
    ];
    let i = 0;
    const interval = setInterval(() => {
      setScanProgress(Math.round(((i + 1) / logs.length) * 100));
      setScanLog(prev => [...prev, logs[i]]);
      i++;
      if (i >= logs.length) {
        clearInterval(interval);
        setTimeout(() => {
          setScanning(false);
          const filtered = CLUSTERS.filter(c =>
            (!scanForm.state || c.state.includes(scanForm.state.split(" ")[0])) ||
            c.categories.includes(scanForm.category)
          ).sort((a, b) => b.demand - a.demand);
          setResults(filtered.length ? filtered : CLUSTERS.slice(0, 3));
          setScreen("results");
        }, 600);
      }
    }, 420);
  };

  const getSimDemand = (base) => {
    let d = base;
    if (simHub) d *= 1.18;
    if (simPickup) d *= 0.92;
    if (simCategory !== "All") d *= 0.72;
    return d.toFixed(1);
  };

  const getSimViability = (v) => {
    if (simHub && v === "Emerging") return "Viable for pilot";
    if (simHub && v === "Viable for pilot") return "High-priority";
    return v;
  };

  if (screen === "landing") return <Landing onStart={() => setScreen("scan")} />;

  if (screen === "scan") return (
    <div style={styles.page}>
      <nav style={styles.nav}>
        <span style={styles.logo} onClick={() => setScreen("landing")}>ShadowDemand<span style={{ color: "#5c6bc0" }}> AI</span></span>
        <span style={styles.navMuted}>Market Intelligence Platform</span>
      </nav>
      <div style={styles.scanWrap}>
        <div style={styles.scanHeader}>
          <p style={styles.scanStep}>MARKET SCAN</p>
          <h2 style={styles.scanTitle}>Configure your demand scan</h2>
          <p style={styles.scanSub}>Define your expansion parameters. The engine will detect hidden demand clusters matching your criteria.</p>
        </div>
        {!scanning ? (
          <>
            <div style={styles.formGrid}>
              {[
                { label: "Target State", key: "state", opts: ["Tamil Nadu", "Karnataka", "Andhra Pradesh", "Maharashtra", "Rajasthan"] },
                { label: "Product Category", key: "category", opts: ["Beauty", "Electronics", "Fashion", "FMCG", "Pharma", "Home"] },
                { label: "Income Segment", key: "income", opts: ["Low", "Mid", "High", "Mixed"] },
                { label: "Risk Tolerance", key: "risk", opts: ["Low", "Medium", "High"] },
                { label: "Business Goal", key: "goal", opts: ["Warehouse", "Courier Partner", "Dark Store", "Pilot Entry", "Market Research"] },
              ].map(f => (
                <div key={f.key} style={styles.formField}>
                  <label style={styles.fieldLabel}>{f.label}</label>
                  <select value={scanForm[f.key]} onChange={e => setScanForm(p => ({ ...p, [f.key]: e.target.value }))} style={styles.select}>
                    {f.opts.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              ))}
            </div>
            <button onClick={runScan} style={styles.scanBtn}>
              <span>Scan Hidden Demand</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            </button>
          </>
        ) : (
          <div style={styles.scanProgress}>
            <div style={styles.progressBar}>
              <div style={{ ...styles.progressFill, width: `${scanProgress}%` }} />
            </div>
            <p style={styles.progressPct}>{scanProgress}%</p>
            <div style={styles.logBox}>
              {scanLog.map((l, i) => (
                <div key={i} style={styles.logLine}>
                  <span style={{ color: "#5c6bc0", marginRight: 8 }}>›</span>{l}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  if (screen === "results") return (
    <div style={styles.page}>
      <nav style={styles.nav}>
        <span style={styles.logo} onClick={() => setScreen("landing")}>ShadowDemand<span style={{ color: "#5c6bc0" }}> AI</span></span>
        <div style={{ display: "flex", gap: 12 }}>
          <button onClick={() => setScreen("scan")} style={styles.navBtn}>← New Scan</button>
        </div>
      </nav>
      <div style={styles.resultsWrap}>
        <div style={{ marginBottom: 28 }}>
          <p style={styles.scanStep}>OPPORTUNITY FEED</p>
          <h2 style={styles.scanTitle}>{results.length} viable clusters detected</h2>
          <p style={styles.scanSub}>Ranked by estimated hidden demand. Click any cluster to open its case file.</p>
        </div>
        <div style={styles.metaRow}>
          {[
            { label: "Total Demand", val: `₹${results.reduce((a, c) => a + c.demand, 0).toFixed(1)}Cr` },
            { label: "Pincodes Covered", val: results.reduce((a, c) => a + c.pincodes, 0) },
            { label: "Avg Confidence", val: `${Math.round(results.reduce((a, c) => a + c.confidence, 0) / results.length)}%` },
            { label: "High-Priority Zones", val: results.filter(c => c.viability === "High-priority").length },
          ].map(m => (
            <div key={m.label} style={styles.metaCard}>
              <p style={styles.metaLabel}>{m.label}</p>
              <p style={styles.metaVal}>{m.val}</p>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {results.map((c, i) => {
            const vc = VIABILITY_COLOR[c.viability];
            return (
              <div key={c.id} onClick={() => { setSelected(c); setScreen("casefile"); }} style={styles.clusterCard}>
                <div style={styles.clusterRank}>#{i + 1}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                    <span style={styles.clusterId}>{c.id}</span>
                    <span style={{ ...styles.badge, background: vc.bg, color: vc.text }}>
                      <span style={{ width: 6, height: 6, borderRadius: "50%", background: vc.dot, display: "inline-block", marginRight: 5 }} />
                      {c.viability}
                    </span>
                  </div>
                  <h3 style={styles.clusterName}>{c.name}</h3>
                  <p style={styles.clusterDistrict}>{c.district} · {c.pincodes} pincodes · {c.population} pop.</p>
                  <div style={styles.clusterTags}>
                    {c.categories.map(cat => <span key={cat} style={styles.catTag}>{cat}</span>)}
                  </div>
                </div>
                <div style={styles.clusterRight}>
                  <p style={styles.demandVal}>₹{c.demand}Cr</p>
                  <p style={styles.demandLabel}>est. demand</p>
                  <p style={styles.confVal}>{c.confidence}% confidence</p>
                  <div style={styles.actionPill}>{c.action}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  if (screen === "casefile" && selected) {
    const vc = VIABILITY_COLOR[getSimViability(selected.viability)];
    return (
      <div style={styles.page}>
        <nav style={styles.nav}>
          <span style={styles.logo} onClick={() => setScreen("landing")}>ShadowDemand<span style={{ color: "#5c6bc0" }}> AI</span></span>
          <button onClick={() => setScreen("results")} style={styles.navBtn}>← Back to Feed</button>
        </nav>
        <div style={styles.caseWrap}>
          <div style={styles.caseHeader}>
            <div>
              <p style={styles.scanStep}>CASE FILE · {selected.id}</p>
              <h2 style={styles.caseTitle}>{selected.name}</h2>
              <p style={styles.caseDistrict}>{selected.district} · {selected.state}</p>
            </div>
            <div style={{ ...styles.badge, ...styles.badgeLg, background: vc.bg, color: vc.text }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: vc.dot, display: "inline-block", marginRight: 6 }} />
              {getSimViability(selected.viability)}
            </div>
          </div>

          <div style={styles.caseGrid}>
            {[
              { label: "Est. Annual Demand", val: `₹${getSimDemand(selected.demand)}Cr` },
              { label: "Pincodes", val: selected.pincodes },
              { label: "Population", val: selected.population },
              { label: "Confidence Score", val: `${selected.confidence}%` },
              { label: "Logistics Gap", val: selected.logisticsGap },
              { label: "Risk Level", val: selected.riskLevel },
            ].map(m => (
              <div key={m.label} style={styles.caseMetric}>
                <p style={styles.metaLabel}>{m.label}</p>
                <p style={{ ...styles.metaVal, color: m.label === "Risk Level" ? RISK_COLOR[m.val] : undefined }}>{m.val}</p>
              </div>
            ))}
          </div>

          <div style={styles.sectionGrid}>
            <div style={styles.section}>
              <h4 style={styles.sectionTitle}>Why unserviceable</h4>
              <p style={styles.sectionText}>{selected.whyIgnored}</p>
            </div>
            <div style={styles.section}>
              <h4 style={styles.sectionTitle}>Nearest hub</h4>
              <p style={styles.sectionText}>{selected.nearestHub}</p>
            </div>
            <div style={styles.section}>
              <h4 style={styles.sectionTitle}>Buying power</h4>
              <p style={styles.sectionText}>{selected.buyingPower}</p>
            </div>
            <div style={styles.section}>
              <h4 style={styles.sectionTitle}>Projected ROI</h4>
              <p style={styles.sectionText}>{selected.projectedROI}</p>
            </div>
          </div>

          <div style={styles.pincodeBlock}>
            <h4 style={styles.sectionTitle}>Pincode breakdown</h4>
            <div style={styles.pincodeGrid}>
              {selected.pinList.map(p => (
                <div key={p} style={styles.pinBadge}>{p}</div>
              ))}
            </div>
          </div>

          <div style={styles.simBlock}>
            <h4 style={styles.sectionTitle}>Scenario Simulator</h4>
            <p style={styles.sectionText}>Adjust assumptions to see how outcomes change.</p>
            <div style={styles.simRow}>
              <label style={styles.simLabel}>
                <input type="checkbox" checked={simHub} onChange={e => setSimHub(e.target.checked)} />
                <span>Add micro-warehouse (+18% demand capture)</span>
              </label>
              <label style={styles.simLabel}>
                <input type="checkbox" checked={simPickup} onChange={e => setSimPickup(e.target.checked)} />
                <span>Use pickup points instead of home delivery (–8%)</span>
              </label>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={styles.fieldLabel}>Focus category:</span>
                <select value={simCategory} onChange={e => setSimCategory(e.target.value)} style={{ ...styles.select, width: 160 }}>
                  {["All", ...selected.categories].map(o => <option key={o}>{o}</option>)}
                </select>
              </div>
            </div>
            <div style={styles.simResult}>
              <div style={styles.simMetric}>
                <p style={styles.metaLabel}>Adjusted Demand</p>
                <p style={styles.simVal}>₹{getSimDemand(selected.demand)}Cr</p>
              </div>
              <div style={styles.simMetric}>
                <p style={styles.metaLabel}>Adjusted Viability</p>
                <p style={{ ...styles.simVal, color: VIABILITY_COLOR[getSimViability(selected.viability)].text }}>{getSimViability(selected.viability)}</p>
              </div>
            </div>
          </div>

          <div style={styles.actionBlock}>
            <h4 style={styles.sectionTitle}>Recommended action</h4>
            <div style={styles.actionCard}>
              <div style={styles.actionIcon}>→</div>
              <div>
                <p style={styles.actionTitle}>{selected.action}</p>
                <p style={styles.actionSub}>Entry barrier: {selected.entryBarrier} · Competition: {selected.competition}</p>
              </div>
            </div>
          </div>

          <button style={styles.reportBtn} onClick={() => alert("Generating expansion brief PDF... (demo)")}>
            Generate Expansion Brief ↓
          </button>
        </div>
      </div>
    );
  }

  return null;
}

function Landing({ onStart }) {
  return (
    <div style={styles.landing}>
      <nav style={{ ...styles.nav, borderBottom: "1px solid #e8eaf6" }}>
        <span style={styles.logo}>ShadowDemand<span style={{ color: "#5c6bc0" }}> AI</span></span>
        <span style={styles.navMuted}>B2B Market Intelligence</span>
      </nav>
      <div style={styles.hero}>
        <div style={styles.heroBadge}>MARKET INTELLIGENCE ENGINE</div>
        <h1 style={styles.heroTitle}>Discover India's ignored<br />e-commerce markets</h1>
        <p style={styles.heroSub}>
          ShadowDemand AI detects hidden commercial demand in unserviceable pincodes, builds viable market clusters, and tells companies the most profitable way to enter ignored regions.
        </p>
        <div style={styles.heroButtons}>
          <button onClick={onStart} style={styles.heroCta}>Start Market Scan →</button>
          <button onClick={onStart} style={styles.heroSecondary}>Explore Opportunity Zones</button>
        </div>
        <div style={styles.heroStats}>
          {[["4 modules", "from detection to action"], ["₹72Cr+", "demand identified in demo"], ["88 pincodes", "scanned in seconds"]].map(([v, l]) => (
            <div key={v} style={styles.heroStat}>
              <p style={styles.heroStatVal}>{v}</p>
              <p style={styles.heroStatLabel}>{l}</p>
            </div>
          ))}
        </div>
      </div>
      <div style={styles.landingModules}>
        {[
          { icon: "◎", title: "Pincode Gap Detector", desc: "Identifies fully/partially/un-serviceable pincodes across any state." },
          { icon: "◈", title: "Hidden Demand Estimator", desc: "Scores shadow demand using population, income proxy, and category fit." },
          { icon: "◉", title: "Cluster Builder", desc: "Groups adjacent ignored markets into viable commercial zones." },
          { icon: "→", title: "Action Recommender", desc: "Suggests warehouse, pickup, or courier strategy per cluster." },
        ].map(m => (
          <div key={m.title} style={styles.moduleCard}>
            <span style={styles.moduleIcon}>{m.icon}</span>
            <h3 style={styles.moduleTitle}>{m.title}</h3>
            <p style={styles.moduleSub}>{m.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", background: "#f8f9ff", fontFamily: "'IBM Plex Sans', 'Segoe UI', sans-serif" },
  landing: { minHeight: "100vh", background: "#f8f9ff", fontFamily: "'IBM Plex Sans', 'Segoe UI', sans-serif" },
  nav: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 32px", background: "#fff", borderBottom: "1px solid #e8eaf6", position: "sticky", top: 0, zIndex: 10 },
  logo: { fontSize: 18, fontWeight: 700, color: "#1a237e", letterSpacing: "-0.5px", cursor: "pointer" },
  navMuted: { fontSize: 13, color: "#9e9e9e" },
  navBtn: { fontSize: 13, color: "#5c6bc0", background: "none", border: "1px solid #c5cae9", borderRadius: 6, padding: "6px 14px", cursor: "pointer" },

  hero: { padding: "72px 32px 48px", maxWidth: 720, margin: "0 auto", textAlign: "center" },
  heroBadge: { display: "inline-block", fontSize: 11, fontWeight: 600, letterSpacing: 1.5, color: "#5c6bc0", background: "#e8eaf6", padding: "4px 12px", borderRadius: 20, marginBottom: 24 },
  heroTitle: { fontSize: 42, fontWeight: 800, color: "#1a237e", lineHeight: 1.2, margin: "0 0 20px", letterSpacing: "-1px" },
  heroSub: { fontSize: 17, color: "#546e7a", lineHeight: 1.7, margin: "0 0 32px" },
  heroButtons: { display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap", marginBottom: 48 },
  heroCta: { background: "#3949ab", color: "#fff", border: "none", borderRadius: 8, padding: "14px 28px", fontSize: 15, fontWeight: 600, cursor: "pointer" },
  heroSecondary: { background: "#fff", color: "#3949ab", border: "1px solid #c5cae9", borderRadius: 8, padding: "14px 28px", fontSize: 15, fontWeight: 600, cursor: "pointer" },
  heroStats: { display: "flex", gap: 32, justifyContent: "center", flexWrap: "wrap" },
  heroStat: { textAlign: "center" },
  heroStatVal: { fontSize: 22, fontWeight: 700, color: "#1a237e", margin: "0 0 2px" },
  heroStatLabel: { fontSize: 12, color: "#9e9e9e", margin: 0 },

  landingModules: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, padding: "0 32px 48px", maxWidth: 960, margin: "0 auto" },
  moduleCard: { background: "#fff", border: "1px solid #e8eaf6", borderRadius: 12, padding: "24px 20px" },
  moduleIcon: { fontSize: 24, color: "#5c6bc0" },
  moduleTitle: { fontSize: 15, fontWeight: 700, color: "#1a237e", margin: "10px 0 6px" },
  moduleSub: { fontSize: 13, color: "#78909c", lineHeight: 1.6, margin: 0 },

  scanWrap: { maxWidth: 680, margin: "48px auto", padding: "0 24px" },
  scanHeader: { marginBottom: 32 },
  scanStep: { fontSize: 11, fontWeight: 600, letterSpacing: 1.5, color: "#9e9e9e", margin: "0 0 8px" },
  scanTitle: { fontSize: 28, fontWeight: 800, color: "#1a237e", margin: "0 0 8px", letterSpacing: "-0.5px" },
  scanSub: { fontSize: 15, color: "#78909c", margin: 0 },
  formGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px 24px", marginBottom: 28 },
  formField: { display: "flex", flexDirection: "column", gap: 6 },
  fieldLabel: { fontSize: 12, fontWeight: 600, color: "#546e7a", letterSpacing: 0.5 },
  select: { background: "#fff", border: "1px solid #c5cae9", borderRadius: 8, padding: "10px 12px", fontSize: 14, color: "#1a237e", cursor: "pointer", width: "100%" },
  scanBtn: { display: "flex", alignItems: "center", gap: 10, background: "#3949ab", color: "#fff", border: "none", borderRadius: 10, padding: "14px 28px", fontSize: 15, fontWeight: 600, cursor: "pointer", width: "100%", justifyContent: "center" },

  scanProgress: { marginTop: 16 },
  progressBar: { height: 6, background: "#e8eaf6", borderRadius: 4, overflow: "hidden", marginBottom: 8 },
  progressFill: { height: "100%", background: "#3949ab", borderRadius: 4, transition: "width 0.4s ease" },
  progressPct: { fontSize: 24, fontWeight: 700, color: "#3949ab", margin: "0 0 16px" },
  logBox: { background: "#1a237e", borderRadius: 10, padding: "16px 20px", fontFamily: "monospace" },
  logLine: { fontSize: 13, color: "#90caf9", padding: "3px 0" },

  resultsWrap: { maxWidth: 800, margin: "36px auto", padding: "0 24px" },
  metaRow: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 },
  metaCard: { background: "#fff", border: "1px solid #e8eaf6", borderRadius: 10, padding: "14px 16px" },
  metaLabel: { fontSize: 11, fontWeight: 600, color: "#9e9e9e", letterSpacing: 0.5, margin: "0 0 4px", textTransform: "uppercase" },
  metaVal: { fontSize: 22, fontWeight: 700, color: "#1a237e", margin: 0 },

  clusterCard: { background: "#fff", border: "1px solid #e8eaf6", borderRadius: 12, padding: "20px 24px", display: "flex", gap: 16, cursor: "pointer", transition: "border-color 0.2s", alignItems: "flex-start" },
  clusterRank: { fontSize: 13, fontWeight: 700, color: "#c5cae9", minWidth: 24 },
  clusterId: { fontSize: 11, fontWeight: 600, color: "#9e9e9e", letterSpacing: 1 },
  badge: { display: "inline-flex", alignItems: "center", fontSize: 12, fontWeight: 600, padding: "3px 10px", borderRadius: 20 },
  badgeLg: { fontSize: 13, padding: "6px 14px" },
  clusterName: { fontSize: 17, fontWeight: 700, color: "#1a237e", margin: "2px 0 4px" },
  clusterDistrict: { fontSize: 13, color: "#78909c", margin: "0 0 8px" },
  clusterTags: { display: "flex", gap: 6, flexWrap: "wrap" },
  catTag: { fontSize: 11, color: "#5c6bc0", background: "#e8eaf6", padding: "2px 8px", borderRadius: 20, fontWeight: 600 },
  clusterRight: { textAlign: "right", minWidth: 120 },
  demandVal: { fontSize: 24, fontWeight: 800, color: "#1a237e", margin: "0 0 2px" },
  demandLabel: { fontSize: 11, color: "#9e9e9e", margin: "0 0 6px" },
  confVal: { fontSize: 12, color: "#78909c", margin: "0 0 8px" },
  actionPill: { fontSize: 11, fontWeight: 600, color: "#5c6bc0", background: "#e8eaf6", padding: "4px 10px", borderRadius: 20, display: "inline-block" },

  caseWrap: { maxWidth: 800, margin: "36px auto", padding: "0 24px 64px" },
  caseHeader: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28, flexWrap: "wrap", gap: 12 },
  caseTitle: { fontSize: 28, fontWeight: 800, color: "#1a237e", margin: "4px 0 4px", letterSpacing: "-0.5px" },
  caseDistrict: { fontSize: 14, color: "#78909c", margin: 0 },
  caseGrid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 24 },
  caseMetric: { background: "#f8f9ff", border: "1px solid #e8eaf6", borderRadius: 10, padding: "14px 16px" },

  sectionGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 },
  section: { background: "#fff", border: "1px solid #e8eaf6", borderRadius: 10, padding: "16px 18px" },
  sectionTitle: { fontSize: 12, fontWeight: 700, color: "#9e9e9e", letterSpacing: 1, textTransform: "uppercase", margin: "0 0 6px" },
  sectionText: { fontSize: 14, color: "#37474f", lineHeight: 1.6, margin: 0 },

  pincodeBlock: { background: "#fff", border: "1px solid #e8eaf6", borderRadius: 10, padding: "16px 18px", marginBottom: 20 },
  pincodeGrid: { display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 },
  pinBadge: { fontSize: 12, fontWeight: 600, color: "#3949ab", background: "#e8eaf6", padding: "4px 10px", borderRadius: 6 },

  simBlock: { background: "#fff", border: "1px solid #c5cae9", borderRadius: 10, padding: "20px 20px", marginBottom: 20 },
  simRow: { display: "flex", flexDirection: "column", gap: 10, margin: "12px 0 16px" },
  simLabel: { display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: "#37474f", cursor: "pointer" },
  simResult: { display: "flex", gap: 20 },
  simMetric: { background: "#f8f9ff", borderRadius: 8, padding: "12px 16px", flex: 1 },
  simVal: { fontSize: 20, fontWeight: 700, color: "#1a237e", margin: "4px 0 0" },

  actionBlock: { background: "#fff", border: "1px solid #e8eaf6", borderRadius: 10, padding: "16px 18px", marginBottom: 24 },
  actionCard: { display: "flex", alignItems: "center", gap: 14, background: "#e8eaf6", borderRadius: 8, padding: "14px 18px", marginTop: 10 },
  actionIcon: { fontSize: 22, color: "#3949ab", fontWeight: 700 },
  actionTitle: { fontSize: 16, fontWeight: 700, color: "#1a237e", margin: "0 0 2px" },
  actionSub: { fontSize: 12, color: "#78909c", margin: 0 },

  reportBtn: { width: "100%", background: "#1a237e", color: "#fff", border: "none", borderRadius: 10, padding: "16px", fontSize: 15, fontWeight: 600, cursor: "pointer", letterSpacing: 0.3 },
};
