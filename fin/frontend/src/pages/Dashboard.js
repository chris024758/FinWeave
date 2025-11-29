import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/client";

export default function Dashboard() {
  const [business, setBusiness] = useState(null);

  useEffect(() => {
    api.get("/business/me").then((res) => setBusiness(res.data));
  }, []);

  return (
    <div className="container">
      <div className="card">
        <h2>Welcome back</h2>
        <p>
          Configure your business profile and find nearby leads to trigger email and
          voice outreach in seconds.
        </p>
        <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
          <Link className="btn" to="/leads">
            Find Leads
          </Link>
          <Link className="btn secondary" to="/outreach">
            Outreach Log
          </Link>
        </div>
      </div>
      {business && (
        <div className="card">
          <h3>Business Profile</h3>
          <p>
            <strong>Name:</strong> {business.businessName || "Set your profile"}
          </p>
          <p>
            <strong>Category:</strong> {business.category || "Not set"}
          </p>
          <p>
            <strong>Targets:</strong>{" "}
            {(business.targetCategories || []).join(", ") || "Not set"}
          </p>
          <p>
            <strong>Radius:</strong> {business.radiusKm} km
          </p>
        </div>
      )}
    </div>
  );
}
