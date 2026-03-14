import React from "react";

const CARDS = [
  { key: "total",    label: "Total IOCs",  icon: "🗂️",  cls: "total"    },
  { key: "critical", label: "Critical",    icon: "🔴",  cls: "critical" },
  { key: "highRisk", label: "High Risk",   icon: "🟠",  cls: "high"     },
  { key: "medium",   label: "Medium",      icon: "🟡",  cls: "medium"   },
  { key: "low",      label: "Low",         icon: "🟢",  cls: "low"      },
  { key: "sources",  label: "Feed Sources",icon: "📡",  cls: "sources"  },
];

const StatsCards = ({ stats }) => (
  <div className="stats-container">
    {CARDS.map(({ key, label, icon, cls }) => (
      <div className={`card ${cls}`} key={key}>
        <div className="card-icon">{icon}</div>
        <div className="card-label">{label}</div>
        <div className="card-value">{stats[key] ?? 0}</div>
      </div>
    ))}
  </div>
);

export default StatsCards;
