import { useEffect, useState } from "react";
import { api } from "../api/client";

export default function Outreach() {
  const [logs, setLogs] = useState([]);

  const fetchLogs = async () => {
    const resp = await api.get("/outreach/logs");
    setLogs(resp.data);
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="container">
      <div className="card">
        <h2>Outreach History</h2>
        <p>Recent email sends and voice calls.</p>
      </div>
      <div className="card">
        <table style={{ width: "100%" }}>
          <thead>
            <tr>
              <th align="left">Lead</th>
              <th align="left">Channel</th>
              <th align="left">Status</th>
              <th align="left">Content</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id} style={{ borderTop: "1px solid #e2e8f0" }}>
                <td>{log.lead_name}</td>
                <td>{log.channel}</td>
                <td>{log.status}</td>
                <td>
                  <details>
                    <summary>View</summary>
                    <pre style={{ whiteSpace: "pre-wrap" }}>{log.content}</pre>
                  </details>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
