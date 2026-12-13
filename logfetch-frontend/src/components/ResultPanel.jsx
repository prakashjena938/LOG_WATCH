import { useEffect, useState } from 'react';
const TABS = [
  { key: 'errors', label: 'Errors' },
  { key: 'warnings', label: 'Warnings' },
  { key: 'infos', label: 'Info' },
  { key: 'allLines', label: 'All lines' },
];

export default function ResultPanel({ result }) {
  const [activeTab, setActiveTab] = useState('allLines');
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [copied, setCopied] = useState(false);

  // Switching category or loading a new result closes any open detail view.
  useEffect(() => {
    setSelectedIndex(null);
    setCopied(false);
  }, [activeTab, result]);

  // Let Escape close the popup too, same as clicking outside it or hitting "Log list".
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') setSelectedIndex(null);
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (!result) {
    return (
      <div className="panel empty-state">
        <p>No analysis yet. Fill in the form above and run your first fetch.</p>
      </div>
    );
  }

  const lines = result[activeTab] || [];
  const selectedLine = selectedIndex !== null ? lines[selectedIndex] : null;
  const errorCount = result.errorCount ?? 0;

  function selectLine(i) {
    setSelectedIndex(i);
    setCopied(false);
  }

  function copyLine() {
    if (selectedIndex === null) return;
    navigator.clipboard.writeText(selectedLine).then(() => setCopied(true));
  }

  return (
    <div className="panel result-panel">
      <div className="result-header">
        <div className="result-title-row">
          <h2>Live analysis</h2>
          <span className={`status-pill ${errorCount > 0 ? 'status-pill-error' : 'status-pill-ok'}`}>
            ● {errorCount > 0 ? `${errorCount} error${errorCount === 1 ? '' : 's'}` : 'clean'}
          </span>
        </div>
        <p className="muted">
          {result.ip} · {result.logPath} · {result.AnalyseAt ?? result.analysedAt ?? result.analyseAt}
        </p>
      </div>

      <div className="stat-grid">
        <div className="stat">
          <span className="stat-value">{result.totalLines ?? 0}</span>
          <span className="stat-label">Total lines</span>
        </div>
        <div className="stat stat-error">
          <span className="stat-value">{errorCount}</span>
          <span className="stat-label">Errors</span>
        </div>
        <div className="stat stat-warn">
          <span className="stat-value">{result.warningCount ?? 0}</span>
          <span className="stat-label">Warnings</span>
        </div>
        <div className="stat stat-info">
          <span className="stat-value">{result.infoCount ?? 0}</span>
          <span className="stat-label">Info</span>
        </div>
      </div>

      <div className="filter-row">
        
        {TABS.map((tab) => {
          const count = (result[tab.key] || []).length;
          return (
            <button
              key={tab.key}
              className={`filter-pill ${activeTab === tab.key ? 'filter-pill-active' : ''} ${
                count === 0 ? 'filter-pill-empty' : ''
              }`}
              onClick={() => setActiveTab(tab.key)}
              type="button"
            >
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      <div className="log-lines">
        {lines.length === 0 ? (
          <p className="muted">Nothing here.</p>
        ) : (
          lines.map((line, i) => (
            <button
              key={i}
              type="button"
              className={`log-line log-line-${activeTab} ${selectedIndex === i ? 'log-line-selected' : ''}`}
              onClick={() => selectLine(i)}
            >
              {line}
            </button>
          ))
        )}
      </div>

      {selectedIndex !== null && (
        <div className="line-detail-backdrop" onClick={() => setSelectedIndex(null)}>
          <div className="line-detail" onClick={(e) => e.stopPropagation()}>
            <div className="line-detail-header">
              <div className="line-detail-header-left">
                <button type="button" className="line-detail-back" onClick={() => setSelectedIndex(null)}>
                  ‹ Log list
                </button>
                <span className="line-detail-title">Line detail</span>
              </div>
              <button
                type="button"
                className="line-detail-close"
                onClick={() => setSelectedIndex(null)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="line-detail-grid">
              <div className="line-detail-row">
                <span className="line-detail-key">Category</span>
                <span className="line-detail-value">{TABS.find((t) => t.key === activeTab)?.label}</span>
              </div>
              <div className="line-detail-row">
                <span className="line-detail-key">Position</span>
                <span className="line-detail-value">
                  Line {selectedIndex + 1} of {lines.length}
                </span>
              </div>
              <div className="line-detail-row">
                <span className="line-detail-key">Source</span>
                <span className="line-detail-value">{result.logPath}</span>
              </div>
            </div>

            <pre className="line-detail-content">{selectedLine}</pre>

            <button
              type="button"
              key={copied ? 'copied' : 'copy'}
              className={`btn-ghost line-detail-copy ${copied ? 'copy-success' : ''}`}
              onClick={copyLine}
            >
              {copied ? 'Copied' : 'Copy line'}
            </button>
          </div>
        </div>
      )}

      <div className="breadcrumb-nav">
        <button
          type="button"
          className={`breadcrumb-item ${selectedIndex === null ? 'breadcrumb-item-active' : ''}`}
          onClick={() => setSelectedIndex(null)}
        >
          Log list
        </button>
        <span className="breadcrumb-sep">›</span>
        <button
          type="button"
          className={`breadcrumb-item ${selectedIndex !== null ? 'breadcrumb-item-active' : ''}`}
          disabled={selectedIndex === null}
        >
          Line detail
        </button>
      </div>
    </div>
  );
}
