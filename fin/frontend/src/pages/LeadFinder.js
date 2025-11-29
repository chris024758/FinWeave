import { useState } from "react";
import { api } from "../api/client";
import LeadTable from "../components/LeadTable";
import MapComponent from "../components/MapComponent";

const initialState = {
  businessName: "Soap Co.",
  category: "soap manufacturer",
  lat: 37.7749,
  lon: -122.4194,
  targetCategories: "hotel, spa, retail shop, gift shop",
  radiusKm: 5,
};

export default function LeadFinder() {
  const [form, setForm] = useState(initialState);
  const [leads, setLeads] = useState([]);
  const [generated, setGenerated] = useState({});
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleFind = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus("Updating business profile...");
    const targets = form.targetCategories
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);
    await api.put("/business/me", {
      businessName: form.businessName,
      category: form.category,
      lat: form.lat,
      lon: form.lon,
      targetCategories: targets,
      radiusKm: Number(form.radiusKm),
    });
    setStatus("Finding nearby leads...");
    const resp = await api.post("/leads/find", {
      lat: form.lat,
      lon: form.lon,
      targetCategories: targets,
      radiusKm: Number(form.radiusKm),
    });
    setLeads(resp.data);
    setLoading(false);
    setStatus(`Found ${resp.data.length} leads`);
  };

  const handleGenerateEmail = async (lead) => {
    const businessDescription = `${form.businessName} - ${form.category}`;
    const resp = await api.post("/ai/generate-email", {
      businessDescription,
      leadName: lead.name,
      leadCategory: lead.category,
      leadScore: lead.leadScore,
      distanceKm: lead.distance_km,
    });
    setGenerated((prev) => ({
      ...prev,
      [lead.place_id]: { ...(prev[lead.place_id] || {}), email: resp.data.email },
    }));
  };

  const handleGenerateVoice = async (lead) => {
    const resp = await api.post("/ai/generate-voice-script", {
      product: form.category,
      leadName: lead.name,
      leadCategory: lead.category,
      leadScore: lead.leadScore,
    });
    setGenerated((prev) => ({
      ...prev,
      [lead.place_id]: { ...(prev[lead.place_id] || {}), voice: resp.data.script },
    }));
  };

  const handleSendEmail = async (lead) => {
    const email = generated[lead.place_id]?.email;
    if (!email) return;
    await api.post("/outreach/send-email", {
      leadName: lead.name,
      body: email,
      subject: `Quick idea for ${lead.name}`,
    });
    setStatus(`Email sent to ${lead.name}`);
  };

  const handleCall = async (lead) => {
    const script = generated[lead.place_id]?.voice;
    if (!script) return;
    await api.post("/outreach/voice-call", {
      leadName: lead.name,
      script,
    });
    setStatus(`Voice call initiated for ${lead.name}`);
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Lead Finder</h2>
        <form onSubmit={handleFind} className="grid cols-2">
          <label>
            Business name
            <input
              value={form.businessName}
              onChange={(e) => handleChange("businessName", e.target.value)}
              style={{ width: "100%", padding: 10, marginTop: 6 }}
              required
            />
          </label>
          <label>
            Business category
            <input
              value={form.category}
              onChange={(e) => handleChange("category", e.target.value)}
              style={{ width: "100%", padding: 10, marginTop: 6 }}
              required
            />
          </label>
          <label>
            Latitude
            <input
              type="number"
              value={form.lat}
              onChange={(e) => handleChange("lat", parseFloat(e.target.value))}
              style={{ width: "100%", padding: 10, marginTop: 6 }}
              step="0.0001"
              required
            />
          </label>
          <label>
            Longitude
            <input
              type="number"
              value={form.lon}
              onChange={(e) => handleChange("lon", parseFloat(e.target.value))}
              style={{ width: "100%", padding: 10, marginTop: 6 }}
              step="0.0001"
              required
            />
          </label>
          <label>
            Target categories (comma separated)
            <input
              value={form.targetCategories}
              onChange={(e) => handleChange("targetCategories", e.target.value)}
              style={{ width: "100%", padding: 10, marginTop: 6 }}
            />
          </label>
          <label>
            Radius (km)
            <input
              type="number"
              value={form.radiusKm}
              onChange={(e) => handleChange("radiusKm", e.target.value)}
              style={{ width: "100%", padding: 10, marginTop: 6 }}
            />
          </label>
          <div style={{ gridColumn: "1 / span 2" }}>
            <button className="btn" type="submit" disabled={loading}>
              {loading ? "Searching..." : "Find Leads"}
            </button>
            <span style={{ marginLeft: 12, color: "#475569" }}>{status}</span>
          </div>
        </form>
      </div>
      {leads.length > 0 && (
        <>
          <LeadTable
            leads={leads}
            onGenerateEmail={handleGenerateEmail}
            onGenerateVoice={handleGenerateVoice}
            onSendEmail={handleSendEmail}
            onCall={handleCall}
            generated={generated}
          />
          <MapComponent
            businessLocation={{ lat: form.lat, lng: form.lon }}
            leads={leads}
          />
          <div className="card">
            <h3>Generated Scripts</h3>
            {Object.entries(generated).map(([id, content]) => (
              <div key={id} style={{ marginBottom: 12 }}>
                <strong>{leads.find((l) => l.place_id === id)?.name}</strong>
                {content.email && (
                  <pre style={{ whiteSpace: "pre-wrap", background: "#f8fafc", padding: 10 }}>
                    {content.email}
                  </pre>
                )}
                {content.voice && (
                  <pre style={{ whiteSpace: "pre-wrap", background: "#ecfeff", padding: 10 }}>
                    {content.voice}
                  </pre>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
