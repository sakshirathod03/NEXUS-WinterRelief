
import { useEffect, useMemo, useState } from "react";
import {
  Snowflake,
  Heart,
  Package,
  Users,
  MapPin,
  RefreshCw,
  ShieldCheck,
  ArrowUpRight,
  Plus,
  Search,
  AlertTriangle,
  Clock3,
  HandHeart,
  LayoutDashboard,
  Inbox,
  Menu,
  X,
} from "lucide-react";
import "./App.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "https://1x1idp3m9j.execute-api.ap-southeast-2.amazonaws.com"
).replace(/\/$/, "");

const initialRequests = [
  {
    request_id: "demo-1",
    shelter_name: "Hope Winter Shelter",
    location: "Pune, Maharashtra",
    item: "blankets",
    quantity: 50,
    people_affected: 40,
    urgency: "high",
    priority_score: 62,
    priority_level: "High",
    created_at: new Date().toISOString(),
  },
  {
    request_id: "demo-2",
    shelter_name: "Sunrise Community Home",
    location: "Mumbai, Maharashtra",
    item: "jackets",
    quantity: 30,
    people_affected: 25,
    urgency: "medium",
    priority_score: 37.5,
    priority_level: "Medium",
    created_at: new Date().toISOString(),
  },
  {
    request_id: "demo-3",
    shelter_name: "Little Hearts Foundation",
    location: "Nashik, Maharashtra",
    item: "food",
    quantity: 20,
    people_affected: 15,
    urgency: "low",
    priority_score: 16.5,
    priority_level: "Low",
    created_at: new Date().toISOString(),
  },
];

function calculatePriority(request) {
  const urgencyPoints = {
    low: 10,
    medium: 25,
    high: 40,
  };

  const score = Math.min(
    100,
    Math.round(
      (
        urgencyPoints[request.urgency] +
        Math.min(request.people_affected, 100) * 0.3 +
        Math.min(request.quantity, 100) * 0.2
      ) * 10
    ) / 10
  );

  const priority =
    score >= 65 ? "Critical" :
    score >= 45 ? "High" :
    score >= 25 ? "Medium" : "Low";

  return {
    priority_score: score,
    priority_level: priority,
  };
}

function Snowfall() {
  return (
    <div className="snowfall" aria-hidden="true">
      {Array.from({ length: 35 }, (_, index) => (
        <span
          key={index}
          style={{
            left: `${(index * 37) % 100}%`,
            animationDelay: `${(index % 9) * -1.3}s`,
            animationDuration: `${7 + (index % 6)}s`,
            opacity: 0.3 + (index % 5) * 0.12,
          }}
        />
      ))}
    </div>
  );
}

function Sidebar({ active, setActive, open, close }) {
  const links = [
    { label: "Overview", icon: LayoutDashboard },
    { label: "All requests", icon: Inbox },
    { label: "Community", icon: Users },
  ];

  return (
    <>
      {open && <div className="mobile-overlay" onClick={close} />}
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Snowflake size={23} /></div>
          <div>
            <h2>NEXUS</h2>
            <span>WINTER RELIEF</span>
          </div>
          <button className="close-menu" onClick={close} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          {links.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-link ${active === label ? "active" : ""}`}
              onClick={() => {
                setActive(label);
                close();
              }}
            >
              <Icon size={18} />
              <span>{label}</span>
              {active === label && <span className="active-dot" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-winter-card">
            <Snowflake size={22} />
            <h3>Share the warmth</h3>
            <p>Every small act of kindness makes a big difference.</p>
            <span>TOGETHER, WE CAN HELP <Heart size={12} fill="currentColor" /></span>
          </div>

          <div className="sidebar-profile">
            <div className="profile-avatar">N</div>
            <div>
              <strong>Community Network</strong>
              <span>Relief coordinator</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

function StatCard({ icon: Icon, label, value, note, tone }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={21} /></div>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
      <span className="stat-note">{note}</span>
    </article>
  );
}

function RequestCard({ request }) {
  const priority = (request.priority_level || "Medium").toLowerCase();

  return (
    <article className="request-card">
      <div className="request-card-top">
        <div className="request-item-icon">
          <Package size={21} />
        </div>
        <span className={`priority-badge ${priority}`}>
          <span />
          {request.priority_level || "Medium"} priority
        </span>
      </div>

      <h3>{request.shelter_name}</h3>
      <p className="request-location">
        <MapPin size={14} /> {request.location}
      </p>

      <div className="request-divider" />

      <div className="request-details">
        <div>
          <span>SUPPLY NEEDED</span>
          <strong>{request.quantity} {request.item}</strong>
        </div>
        <div>
          <span>PEOPLE AFFECTED</span>
          <strong>{request.people_affected} people</strong>
        </div>
      </div>

      <div className="request-card-footer">
        <span><Clock3 size={13} /> {request.urgency} urgency</span>
        <span className="score">Score: {request.priority_score}</span>
      </div>
    </article>
  );
}

function RequestModal({ onClose, onSubmit, saving }) {
  const [form, setForm] = useState({
    shelter_name: "",
    location: "",
    item: "blankets",
    quantity: "",
    people_affected: "",
    urgency: "medium",
  });

  function update(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit({
      ...form,
      quantity: Number(form.quantity),
      people_affected: Number(form.people_affected),
    });
  }

  return (
    <div className="request-modal-backdrop" onMouseDown={onClose}>
      <section
        className="request-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="request-modal-heading">
          <div>
            <span className="eyebrow">COMMUNITY SUPPORT</span>
            <h2 id="modal-title">Create a supply request</h2>
            <p>Tell us what your shelter needs this winter.</p>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="request-form">
          <label>
            Shelter name
            <input
              required
              minLength={2}
              maxLength={100}
              value={form.shelter_name}
              onChange={(e) => update("shelter_name", e.target.value)}
              placeholder="Enter shelter name"
            />
          </label>

          <label>
            Location
            <input
              required
              minLength={2}
              maxLength={150}
              value={form.location}
              onChange={(e) => update("location", e.target.value)}
              placeholder="City, state"
            />
          </label>

          <div className="request-form-row">
            <label>
              Supply type
              <select value={form.item} onChange={(e) => update("item", e.target.value)}>
                <option value="blankets">Blankets</option>
                <option value="jackets">Jackets</option>
                <option value="food">Food</option>
              </select>
            </label>

            <label>
              Quantity
              <input
                required
                type="number"
                min="1"
                max="100000"
                value={form.quantity}
                onChange={(e) => update("quantity", e.target.value)}
                placeholder="e.g. 50"
              />
            </label>
          </div>

          <div className="request-form-row">
            <label>
              People affected
              <input
                required
                type="number"
                min="1"
                max="100000"
                value={form.people_affected}
                onChange={(e) => update("people_affected", e.target.value)}
                placeholder="e.g. 40"
              />
            </label>

            <label>
              Urgency
              <select value={form.urgency} onChange={(e) => update("urgency", e.target.value)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
          </div>

          <div className="form-security-note">
            <ShieldCheck size={16} />
            Requests are prioritised using a transparent rule-based score.
          </div>

          <div className="request-form-actions">
            <button type="button" className="cancel-request-button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="submit-request-button" disabled={saving}>
              {saving ? "Submitting..." : "Submit request"}
              {!saving && <ArrowUpRight size={17} />}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default function App() {
  const [requests, setRequests] = useState(initialRequests);
  const [active, setActive] = useState("Overview");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [apiConnected, setApiConnected] = useState(false);

  async function loadRequests() {
    try {
      const response = await fetch(`${API_URL}/requests`);
      if (!response.ok) throw new Error("API unavailable");
      const data = await response.json();
      setRequests(data.requests || []);
      setApiConnected(true);
    } catch {
      setApiConnected(false);
    }
  }

  useEffect(() => {
    loadRequests();
  }, []);

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const matchesSearch = [
        request.shelter_name,
        request.location,
        request.item,
      ].join(" ").toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" ||
        request.priority_level === filter;

      return matchesSearch && matchesFilter;
    });
  }, [requests, search, filter]);

  const stats = {
    total: requests.length,
    people: requests.reduce((sum, item) => sum + Number(item.people_affected || 0), 0),
    urgent: requests.filter((item) =>
      ["High", "Critical"].includes(item.priority_level)
    ).length,
  };

  async function createRequest(data) {
    setSaving(true);
    setNotice("");

    try {
      const response = await fetch(`${API_URL}/requests`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.detail || "Could not submit the request.");
      }

      const result = await response.json();
      setRequests((previous) => [result.request, ...previous]);
      setApiConnected(true);
      setShowModal(false);
      setNotice("Your supply request was saved successfully.");
    } catch (error) {
      setNotice(
        error.message === "Failed to fetch"
          ? "Backend is not connected yet. Please start the backend before submitting."
          : error.message
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="app">
      <Snowfall />

      <Sidebar
        active={active}
        setActive={setActive}
        open={menuOpen}
        close={() => setMenuOpen(false)}
      />

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <Menu size={22} />
          </button>
          <div className="breadcrumb">
            <span>Workspace</span>
            <span>/</span>
            <strong>{active}</strong>
          </div>

          <div className="topbar-right">
            <span className={`connection-status ${apiConnected ? "connected" : ""}`}>
              <span />
              {apiConnected ? "AWS database connected" : "Demo mode"}
            </span>
            <button className="refresh-button" onClick={loadRequests} title="Refresh requests">
              <RefreshCw size={17} />
            </button>
            <div className="topbar-avatar">N</div>
          </div>
        </header>

        <div className="page-content">
          <section className="hero">
            <div className="hero-copy">
              <span className="hero-kicker"><Snowflake size={14} /> THE SEASON OF GIVING</span>
              <h1>A little warmth.<br /><span>A world of difference.</span></h1>
              <p>
                Bringing communities together to make sure no one is left
                out in the cold this winter.
              </p>
              <button className="hero-button" onClick={() => setShowModal(true)}>
                <Plus size={18} /> Create a request
              </button>
            </div>
            <div className="hero-decoration" aria-hidden="true">
              <div className="hero-moon" />
              <div className="hero-mountain mountain-back" />
              <div className="hero-mountain mountain-front" />
              <div className="hero-cabin">
                <div className="cabin-roof" />
                <div className="cabin-body"><span /><span /></div>
              </div>
              <div className="hero-trees">♠　♠　♠</div>
              <span className="hero-star star-one">✦</span>
              <span className="hero-star star-two">✧</span>
            </div>
          </section>

          {notice && (
            <div className="notice" role="status">
              <span>{notice}</span>
              <button onClick={() => setNotice("")} aria-label="Dismiss notice"><X size={16} /></button>
            </div>
          )}

          <section className="welcome-row">
            <div>
              <span className="eyebrow">YOUR COMMUNITY AT A GLANCE</span>
              <h2>Winter relief overview</h2>
              <p>Every request is a chance to bring someone comfort.</p>
            </div>
            <span className="live-indicator"><span /> LIVE OVERVIEW</span>
          </section>

          <section className="stats-grid">
            <StatCard icon={Package} label="TOTAL REQUESTS" value={stats.total} note="Community supply needs" tone="blue" />
            <StatCard icon={Users} label="PEOPLE TO SUPPORT" value={stats.people} note="Across all shelters" tone="purple" />
            <StatCard icon={AlertTriangle} label="URGENT REQUESTS" value={stats.urgent} note="High and critical priority" tone="orange" />
            <StatCard icon={HandHeart} label="COMMUNITY IMPACT" value="Together" note="Every contribution matters" tone="green" />
          </section>

          <section className="requests-section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">HELP WHERE IT MATTERS</span>
                <h2>{active === "All requests" ? "All supply requests" : active === "Community" ? "Community requests" : "Requests needing warmth"}</h2>
                <p>Explore the needs of shelters in your community.</p>
              </div>
              <button className="secondary-button" onClick={() => setShowModal(true)}>
                <Plus size={17} /> New request
              </button>
            </div>

            <div className="request-toolbar">
              <div className="search-box">
                <Search size={17} />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search shelters, locations or supplies..."
                />
              </div>
              <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by priority">
                <option>All</option>
                <option>Critical</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>

            {filteredRequests.length ? (
              <div className="requests-grid">
                {filteredRequests.map((request) => (
                  <RequestCard key={request.request_id} request={request} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <Package size={32} />
                <h3>No requests found</h3>
                <p>Try changing your search or priority filter.</p>
              </div>
            )}
          </section>

          <footer className="footer">
            <span><Snowflake size={15} /> NEXUS WinterRelief</span>
            <span>Built with compassion. Powered by community.</span>
            <span><Heart size={13} fill="currentColor" /> Spread warmth</span>
          </footer>
        </div>
      </main>

      {showModal && (
        <RequestModal
          onClose={() => setShowModal(false)}
          onSubmit={createRequest}
          saving={saving}
        />
      )}
    </div>
  );
}
