const db = require("../config/db");

exports.insertIOC = (ioc) => {
  return new Promise((resolve) => {
    const sql = `
      INSERT OR IGNORE INTO iocs (type, value, source, score, country, reasons)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    db.run(sql, [
      ioc.type,
      ioc.value,
      ioc.source,
      ioc.score,
      ioc.country,
      ioc.reasons ? JSON.stringify(ioc.reasons) : null
    ], resolve);
  });
};

exports.getAll = () => {
  return new Promise((resolve) => {
    db.all("SELECT * FROM iocs ORDER BY score DESC", [], (_, rows) => {
      resolve(rows);
    });
  });
};

exports.getStats = () => {
  return new Promise((resolve) => {
    db.get(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN score >= 80 THEN 1 ELSE 0 END) as critical,
        SUM(CASE WHEN score >= 60 AND score < 80 THEN 1 ELSE 0 END) as highRisk,
        SUM(CASE WHEN score >= 30 AND score < 60 THEN 1 ELSE 0 END) as medium,
        SUM(CASE WHEN score < 30 THEN 1 ELSE 0 END) as low,
        COUNT(DISTINCT source) as sources
      FROM iocs
    `, [], (_, row) => resolve(row));
  });
};

exports.search = ({ severity, source, country, q }) => {
  let sql = "SELECT * FROM iocs WHERE 1=1";
  const params = [];

  if (q) {
    sql += " AND value LIKE ?";
    params.push(`%${q}%`);
  }

  if (source) {
    sql += " AND source = ?";
    params.push(source);
  }

  if (country) {
    sql += " AND country LIKE ?";
    params.push(`%${country}%`);
  }

  if (severity === "critical") {
    sql += " AND score >= 80";
  } else if (severity === "high") {
    sql += " AND score >= 60 AND score < 80";
  } else if (severity === "medium") {
    sql += " AND score >= 30 AND score < 60";
  } else if (severity === "low") {
    sql += " AND score < 30";
  }

  sql += " ORDER BY score DESC";

  return new Promise((resolve) => {
    db.all(sql, params, (_, rows) => resolve(rows));
  });
};
exports.findByValue = (value) => {
  return new Promise((resolve) => {
    db.get(
      "SELECT * FROM iocs WHERE value = ?",
      [value],
      (err, row) => resolve(row)
    );
  });
};
