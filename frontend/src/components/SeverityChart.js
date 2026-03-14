import React from "react";
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const SeverityChart = ({ data }) => {
  const counts = { Low: 0, Medium: 0, High: 0, Critical: 0 };

  data.forEach(ioc => {
    if (ioc.score >= 80) counts.Critical++;
    else if (ioc.score >= 60) counts.High++;
    else if (ioc.score >= 30) counts.Medium++;
    else counts.Low++;
  });

  return (
    <Pie
      data={{
        labels: Object.keys(counts),
        datasets: [{
          data: Object.values(counts),
          backgroundColor: ["#4caf50", "#ff9800", "#f44336", "#9c27b0"]
        }]
      }}
    />
  );
};

export default SeverityChart;
