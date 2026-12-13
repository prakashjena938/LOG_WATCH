// Mirrors ResultPanel's actual DOM shape (same classes for spacing) so the
// content doesn't jump around once the real data swaps in — it fills in
// place rather than replacing a differently-sized loading block.
export default function ResultPanelSkeleton() {
  return (
    <div className="panel result-panel">
      <div className="result-header">
        <div className="result-title-row">
          <span className="skeleton skeleton-text" style={{ width: 130, height: 20 }} />
          <span className="skeleton skeleton-pill" style={{ width: 72, height: 20 }} />
        </div>
        <span className="skeleton skeleton-text" style={{ width: 260, height: 13, marginTop: 8 }} />
      </div>

      <div className="stat-grid">
        {[0, 1, 2, 3].map((i) => (
          <div className="stat" key={i}>
            <span className="skeleton skeleton-text" style={{ width: 32, height: 17 }} />
            <span className="skeleton skeleton-text" style={{ width: '65%', height: 9 }} />
          </div>
        ))}
      </div>

      <div className="filter-row">
        {[92, 108, 76, 88].map((w, i) => (
          <span key={i} className="skeleton skeleton-pill" style={{ width: w, height: 28 }} />
        ))}
      </div>

      <div className="log-lines">
        {[62, 84, 45, 71, 90, 55, 68].map((w, i) => (
          <div key={i} className="skeleton-log-line-row">
            <span className="skeleton skeleton-log-line" style={{ width: `${w}%` }} />
          </div>
        ))}
      </div>
    </div>
  );
}
