import React, { useEffect, useState, useCallback } from "react";
import { fetchIOCs, fetchStats } from "../api/iocApi";
import StatsCards from "../components/StatsCards";
import IocTable from "../components/IocTable";
import SeverityChart from "../components/SeverityChart";
import FetchButton from "../components/FetchButton";

const API = "http://localhost:4000/api/iocs";

const getSeverityClass = (score) => {
  if (score >= 80) return "var(--critical)";
  if (score >= 60) return "var(--high)";
  if (score >= 30) return "var(--medium)";
  return "var(--low)";
};

const SOURCES = ["AbuseIPDB", "AlienVault", "ThreatFox", "OpenPhish", "HoneyDB"];

const Dashboard = () => {
  const [iocs,      setIocs]      = useState([]);
  const [stats,     setStats]     = useState({});
  const [query,     setQuery]     = useState("");
  const [severity,  setSeverity]  = useState("");
  const [source,    setSource]    = useState("");
  const [manualIOC, setManualIOC] = useState("");
  const [analysis,  setAnalysis]  = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [loading,   setLoading]   = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [iocRes, statRes] = await Promise.all([fetchIOCs(), fetchStats()]);
      setIocs(iocRes.data);
      setStats(statRes.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const search = async () => {
    const params = new URLSearchParams();
    if (query)    params.append("q",        query);
    if (severity) params.append("severity", severity);
    if (source)   params.append("source",   source);
    const res = await fetch(`${API}/search?${params}`);
    setIocs(await res.json());
  };

  const clearFilters = async () => {
    setQuery(""); setSeverity(""); setSource("");
    await loadData();
  };

  const analyze = async () => {
    if (!manualIOC.trim()) return;
    setAnalyzing(true);
    setAnalysis(null);
    try {
      const res = await fetch(`${API}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value: manualIOC.trim() })
      });
      setAnalysis(await res.json());
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="dashboard">
      {/* ── Header ── */}
      <header className="dash-header">
        <div className="logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          ThreatIntel
        </div>
        <div className="header-right">
          <span className="live-badge"><span className="dot"/>Live</span>
          <a href={`${API}/export`} className="btn btn-outline">⬇ Export CSV</a>
          <FetchButton onFetch={loadData} />
        </div>
      </header>

      <div className="dash-body">
        {/* ── Stats ── */}
        <div className="section-title">Overview</div>
        <StatsCards stats={stats} />

        {/* ── Toolbar ── */}
        <div className="toolbar">
          <div className="toolbar-group">
            <input
              className="search-input"
              placeholder="Search IP, URL, domain…"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === "Enter" && search()}
            />
          </div>
          <div className="toolbar-divider" />
          <select className="filter-select" value={severity} onChange={e => setSeverity(e.target.value)}>
            <option value="">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select className="filter-select" value={source} onChange={e => setSource(e.target.value)}>
            <option value="">All Sources</option>
            {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <div className="toolbar-divider" />
          <button className="btn btn-primary" onClick={search}>🔍 Search</button>
          <button className="btn btn-outline" onClick={clearFilters}>✕ Clear</button>
        </div>

        {/* ── Analyzer ── */}
        <div className="analyzer-panel">
          <h2>🔬 Manual IOC Analyzer</h2>
          <div className="analyzer-row">
            <input
              className="analyze-input"
              placeholder="Enter IP address, URL, or domain to analyze…"
              value={manualIOC}
              onChange={e => setManualIOC(e.target.value)}
              onKeyDown={e => e.key === "Enter" && analyze()}
            />
            <button className="btn btn-purple" onClick={analyze} disabled={analyzing}>
              {analyzing ? "Analyzing…" : "⚡ Analyze"}
            </button>
          </div>

          {analysis && (
            <div className="analysis-result">
              <div className="analysis-result-header">
                <h3>Analysis — {analysis.value}</h3>
                <span className={`verdict-badge verdict-${analysis.verdict?.replace(" ", ".")}`}>
                  {analysis.verdict}
                </span>
              </div>
              <div className="analysis-result-body">
                <div className="analysis-field">
                  <label>Indicator</label>
                  <div className="field-value">{analysis.value}</div>
                </div>
                <div className="analysis-field">
                  <label>Threat Score</label>
                  <div className="score-bar-wrap">
                    <span className="field-value" style={{ color: getSeverityClass(analysis.score) }}>
                      {analysis.score} / 100
                    </span>
                    <div className="score-bar">
                      <div
                        className="score-bar-fill"
                        style={{ width: `${analysis.score}%`, background: getSeverityClass(analysis.score) }}
                      />
                    </div>
                  </div>
                </div>
                {analysis.reasons?.length > 0 && (
                  <div className="analysis-field">
                    <label>Intelligence Reasons</label>
                    <ul className="reasons-list">
                      {analysis.reasons.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </div>
                )}

                {analysis.honeydb?.found && (
                  <div className="analysis-field">
                    <label>🍯 HoneyDB Activity</label>
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <span className="field-value" style={{ color: "var(--high)" }}>
                        {analysis.honeydb.totalCount} total honeypot interactions
                      </span>
                      {analysis.honeydb.services.length > 0 && (
                        <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                          Services: {analysis.honeydb.services.join(", ")}
                        </span>
                      )}
                      {analysis.honeydb.firstSeen && (
                        <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                          {analysis.honeydb.firstSeen} → {analysis.honeydb.lastSeen}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* ── Chart + Table ── */}
        <div className="section-title">Threat Indicators {loading && "— Loading…"}</div>
        <div className="dash-grid">
          <div className="table-panel">
            <div className="table-panel-header">
              <h2>IOC Feed</h2>
              <span className="table-count">{iocs.length} indicators</span>
            </div>
            <IocTable data={iocs} />
          </div>
          <div className="chart-panel">
            <h2>Severity Distribution</h2>
            <SeverityChart data={iocs} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
