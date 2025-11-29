import LeadScoreBadge from "./LeadScoreBadge";

export default function LeadTable({
  leads,
  onGenerateEmail,
  onGenerateVoice,
  onSendEmail,
  onCall,
  generated,
}) {
  return (
    <div className="card">
      <h3>Leads</h3>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th align="left">Name</th>
            <th align="left">Category</th>
            <th align="left">Rating</th>
            <th align="left">Distance</th>
            <th align="left">Score</th>
            <th align="left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <tr key={lead.place_id} style={{ borderTop: "1px solid #e2e8f0" }}>
              <td>{lead.name}</td>
              <td>{lead.category}</td>
              <td>{lead.rating || "N/A"}</td>
              <td>{lead.distance_km} km</td>
              <td>
                <LeadScoreBadge score={lead.leadScore} />
              </td>
              <td>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button className="btn secondary" onClick={() => onGenerateEmail(lead)}>
                    Generate Email
                  </button>
                  <button className="btn secondary" onClick={() => onGenerateVoice(lead)}>
                    Voice Pitch
                  </button>
                  <button
                    className="btn"
                    onClick={() => onSendEmail(lead)}
                    disabled={!generated[lead.place_id]?.email}
                  >
                    Send Email
                  </button>
                  <button
                    className="btn"
                    onClick={() => onCall(lead)}
                    disabled={!generated[lead.place_id]?.voice}
                  >
                    Voice Call
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
