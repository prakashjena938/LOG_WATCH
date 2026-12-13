function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function groupLabel(isoString) {
  const date = new Date(isoString);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (isSameDay(date, today)) return 'Today';
  if (isSameDay(date, yesterday)) return 'Yesterday';
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

function formatTime(isoString) {
  return new Date(isoString).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

export default function SavedConnections({ connections, onSelect, selectedId, loading }) {
  if (loading) {
    return (
      <div className="panel saved-connections">
        <h2>Saved connections</h2>
        <span className="skeleton skeleton-text" style={{ width: 240, marginBottom: 16 }} />
        <div className="history-list">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="skeleton-history-row">
              <div className="skeleton-history-row-main">
                <span className="skeleton skeleton-text" style={{ width: '35%', height: 13 }} />
                <span className="skeleton skeleton-text" style={{ width: '65%' }} />
              </div>
              <span className="skeleton skeleton-text" style={{ width: 44 }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (connections.length === 0) {
    return (
      <div className="panel saved-connections">
        <h2>Saved connections</h2>
        <p className="muted">No saved connections yet — your first fetch will create one.</p>
      </div>
    );
  }

  // The backend already returns these newest-first, so a single pass is
  // enough to group consecutive items under the same date header.
  const groups = [];
  let currentLabel = null;
  connections.forEach((conn) => {
    const label = groupLabel(conn.time);
    if (label !== currentLabel) {
      groups.push({ label, items: [] });
      currentLabel = label;
    }
    groups[groups.length - 1].items.push(conn);
  });

  return (
    <div className="panel saved-connections">
      <h2>Saved connections</h2>
      

      <div className="history-list">
        {groups.map((group) => (
          <div key={group.label} className="history-group">
            <div className="history-date-label">{group.label}</div>
            {group.items.map((conn) => (
              <button
                key={conn.id}
                type="button"
                className={`history-row ${selectedId === conn.id ? 'history-row-active' : ''}`}
                onClick={() => onSelect(conn)}
              >
                <div className="history-row-main">
                  <span className="history-row-name">{conn.nickname}</span>
                  <span className="history-row-meta">
                    {conn.userName}@{conn.ip}:{conn.port} · {conn.filePath}
                  </span>
                </div>
                <span className="history-row-time">{formatTime(conn.time)}</span>
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
