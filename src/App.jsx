import { useState } from "react";

const ranges = [
  { value: "24h", label: "Past 24 hours" },
  { value: "3d", label: "Past 3 days" },
  { value: "7d", label: "Past 7 days" },
  { value: "30d", label: "Past 30 days" }
];

function formatDate(value) {
  if (!value) return "Date unavailable";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export default function App() {
  const [keywords, setKeywords] = useState("");
  const [location, setLocation] = useState("India");
  const [postedWithin, setPostedWithin] = useState("24h");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("");

  async function searchJobs(event) {
    event?.preventDefault();
    if (!keywords.trim() || !location.trim()) {
      setError("Add a job role and location to start searching.");
      return;
    }

    setLoading(true);
    setError("");
    setSearched(true);
    try {
      const query = new URLSearchParams({
        keywords: keywords.trim(),
        location: location.trim(),
        postedWithin
      });
      const response = await fetch(`/api/jobs/search?${query.toString()}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Job search failed.");
      setJobs(data.jobs || []);
      setLastUpdated(data.fetchedAt || "");
    } catch (err) {
      setJobs([]);
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Job Watcher home">
          <span className="brand-mark">J</span>
          <span>job<span className="brand-light">watcher</span></span>
        </a>
        <span className="source-pill"><span className="live-dot" /> LINKEDIN SOURCE</span>
      </header>

      <section className="hero">
        <div className="eyebrow"><span /> YOUR NEXT ROLE STARTS HERE</div>
        <h1>Good jobs don't<br /><span>wait around.</span></h1>
        <p className="hero-copy">Find fresh opportunities from LinkedIn. One search, a clean list, and direct links to the original jobs.</p>

        <form className="search-panel" onSubmit={searchJobs}>
          <div className="field field-role">
            <label htmlFor="role">JOB TITLE OR KEYWORDS</label>
            <input id="role" value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder="e.g. Node.js Backend Developer" />
          </div>
          <div className="field">
            <label htmlFor="location">LOCATION / COUNTRY</label>
            <input id="location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. India, Bengaluru, Remote" />
          </div>
          <div className="field field-time">
            <label htmlFor="timeframe">POSTED WITHIN</label>
            <select id="timeframe" value={postedWithin} onChange={(e) => setPostedWithin(e.target.value)}>
              {ranges.map((range) => <option key={range.value} value={range.value}>{range.label}</option>)}
            </select>
          </div>
          <button className="search-button" type="submit" disabled={loading}>
            {loading ? <><span className="spinner" /> Searching</> : <>Find jobs <span aria-hidden="true">↗</span></>}
          </button>
        </form>
        {error && <div className="error-banner" role="alert">{error}</div>}
      </section>

      <section className="results-section">
        <div className="results-heading">
          <div>
            <div className="section-kicker">YOUR SEARCH RESULTS</div>
            <h2>{searched ? (loading ? "Looking for fresh jobs..." : "Matching opportunities") : "Ready when you are"}</h2>
          </div>
          {jobs.length > 0 && <span className="result-count">{jobs.length} JOBS</span>}
        </div>

        {loading ? (
          <div className="state-card"><span className="spinner dark" /> Checking LinkedIn for matching jobs...</div>
        ) : jobs.length > 0 ? (
          <div className="job-list">
            {jobs.map((job) => (
              <article className="job-card" key={job.id}>
                <div className="company-icon">{(job.company || "J").charAt(0).toUpperCase()}</div>
                <div className="job-main">
                  <h3>{job.title}</h3>
                  <div className="job-company">{job.company}</div>
                  <div className="job-meta">
                    <span>⌖ {job.location}</span>
                    <span>◷ {formatDate(job.postedAt || job.postedLabel)}</span>
                  </div>
                  <div className="job-tags">
                    <span className={job.applicationType === "Easy Apply" ? "tag easy" : "tag"}>{job.applicationType}</span>
                    <span className="tag source-tag">LinkedIn</span>
                  </div>
                </div>
                <a className="view-job" href={job.url} target="_blank" rel="noreferrer">View job <span>↗</span></a>
              </article>
            ))}
          </div>
        ) : searched && !error ? (
          <div className="state-card empty-state">
            <div className="empty-icon">⌕</div>
            <h3>No matching jobs found</h3>
            <p>Try a broader role, a nearby location, or a longer posting timeframe.</p>
          </div>
        ) : !searched ? (
          <div className="state-card empty-state">
            <div className="empty-icon">⌕</div>
            <h3>Your next opportunity is out there.</h3>
            <p>Enter a role, choose a location and timeframe, then search LinkedIn.</p>
          </div>
        ) : null}
        {lastUpdated && jobs.length > 0 && <p className="updated-note">Last checked {formatDate(lastUpdated)} · Results link directly to LinkedIn</p>}
      </section>

      <footer className="footer">
        <span>JOB WATCHER</span>
        <span>Just jobs. No noise.</span>
      </footer>
    </main>
  );
}
