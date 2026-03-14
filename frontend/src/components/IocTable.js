import React from "react";
import { getSeverity } from "../utils/severityMapper";

const IocTable = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="empty-state">
        No threat indicators found. Click <strong>Fetch Feeds</strong> to pull live data.
      </div>
    );
  }

  return (
    <table className="ioc-table">
      <thead>
        <tr>
          <th>#</th>
          <th>Indicator</th>
          <th>Type</th>
          <th>Source</th>
          <th>Score</th>
          <th>Severity</th>
          <th>Country</th>
        </tr>
      </thead>
      <tbody>
        {data.map((ioc, i) => {
          const sev = getSeverity(ioc.score);
          return (
            <tr key={ioc.id}>
              <td style={{ color: "var(--text-muted)", fontFamily: "monospace" }}>{i + 1}</td>
              <td><span className="ioc-value">{ioc.value}</span></td>
              <td style={{ textTransform: "uppercase", fontSize: "0.72rem", letterSpacing: "0.5px", color: "var(--text-muted)" }}>{ioc.type}</td>
              <td>
                <span className={`source-badge ${ioc.source}`}>{ioc.source}</span>
              </td>
              <td><span className={`score-num ${sev}`}>{ioc.score}</span></td>
              <td>
                <span className={`severity-pill ${sev}`}>{sev}</span>
              </td>
              <td>{ioc.country || "—"}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

export default IocTable;
