import { useEffect, useState, useCallback } from 'react';
import { useLocation, useNavigate, useParams, Navigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import LogForm from '../components/LogForm';
import ResultPanel from '../components/ResultPanel';
import ResultPanelSkeleton from '../components/ResultPanelSkeleton';
import SavedConnections from '../components/SavedConnections';
import UserMenu from '../components/UserMenu';

// Each tab is a real, bookmarkable route — /<username>/<slug> — rather than
// local component state, so the URL always reflects what's on screen and
// carries the signed-in user's own name instead of a generic "user".
const TABS = [
  { id: 'fetch', label: 'Fetch Log', slug: 'fetchform' },
  { id: 'history', label: 'Saved History', slug: 'savedhistory' },
  { id: 'recent', label: 'Recent Analysis', slug: 'recentAnalysis' },
];

function tabForSlug(slug) {
  return TABS.find((tab) => tab.slug === slug)?.id ?? 'fetch';
}

export default function Dashboard() {
  const { username: authUsername, email: authEmail, logout } = useAuth();
  const { username: urlUsername } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const activeTab = tabForSlug(location.pathname.split('/').pop());

  // "result" is whatever the last analysis on this account was — used by
  // the Recent Analysis tab regardless of when it happened. "freshResult"
  // is only set once a fetch has actually happened in this browser
  // session, and is what the Fetch tab's side panel shows — so opening
  // the Fetch tab doesn't dredge up an old analysis from days ago next to
  // a blank form.
  const [result, setResult] = useState(null);
  const [freshResult, setFreshResult] = useState(null);
  const [fetchNonce, setFetchNonce] = useState(0);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(true);

  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [selectedConnection, setSelectedConnection] = useState(null);

  const loadLast = useCallback(async () => {
    try {
      const data = await api.getLastResult();
      setResult(data);
    } catch (err) {
      // A 404 (or no status at all) just means there's no prior result yet —
      // fine on a fresh account. Anything else is a real failure and should
      // be visible, not swallowed silently.
      if (err.status && err.status !== 404) {
        setError(err.message || 'Failed to load your last analysis');
      }
    } finally {
      setLoadingInitial(false);
    }
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      const data = await api.getHistory();
      setHistory(data || []);
    } catch (err) {
      if (err.status && err.status !== 404) {
        setError(err.message || 'Failed to load your saved connections');
      }
      // No saved connections yet — that's fine on a fresh account.
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    loadLast();
    loadHistory();
  }, [loadLast, loadHistory]);

  async function handleSubmit(logRequest) {
    setError('');
    setSubmitting(true);
    try {
      const data = await api.analyseLog(logRequest);
      setResult(data);
      setFreshResult(data);
      setFetchNonce((n) => n + 1);
      // Clear the "Loaded <nickname>" banner now that the fetch it was for
      // has actually happened — otherwise it lingers on the tab forever.
      setSelectedConnection(null);
      // The fetch just created a new saved connection on the backend —
      // refresh the list so it shows up without a manual reload.
      loadHistory();
      return true;
    } catch (err) {
      setError(err.message || 'Failed to fetch and analyse the log file');
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  function handleSelectConnection(conn) {
    setSelectedConnection(conn);
    // Selecting a saved connection is only useful if you can see the
    // form it just filled in, so jump the user straight to it.
    navigate(`/${authUsername}/fetchform`);
  }

  // Keep the URL's username segment honest. All hooks above still run on
  // every render (rules of hooks), and this check sits right before the
  // return so a stale or mistyped username in the URL just bounces to the
  // signed-in user's own version of the same tab instead of rendering.
  if (urlUsername !== authUsername) {
    const slug = location.pathname.split('/').pop();
    return <Navigate to={`/${authUsername}/${slug}`} replace />;
  }

  return (
    <div className="dashboard">
      <header className="topbar">
        <div className="brand">LOGWATCH</div>

        <nav className="tab-bar">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`tab-button ${activeTab === tab.id ? 'tab-button-active' : ''}`}
              onClick={() => navigate(`/${authUsername}/${tab.slug}`)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="topbar-right">
          <UserMenu username={authUsername} email={authEmail} onLogout={logout} />
        </div>
      </header>

      <main className={`dashboard-content ${activeTab === 'history' ? 'dashboard-content-scrollable' : ''}`}>
        {error && <div className="alert">{error}</div>}

        {activeTab === 'fetch' && (
          <div className={`fetch-layout ${freshResult || submitting ? '' : 'fetch-layout-empty'}`}>
            <LogForm onSubmit={handleSubmit} submitting={submitting} prefill={selectedConnection} />
            {freshResult ? (
              <div className="fetch-result-side">
                <ResultPanel key={fetchNonce} result={freshResult} />
              </div>
            ) : (
              submitting && (
                <div className="fetch-result-side">
                  <ResultPanelSkeleton />
                </div>
              )
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <SavedConnections
            connections={history}
            loading={loadingHistory}
            selectedId={selectedConnection?.id}
            onSelect={handleSelectConnection}
          />
        )}

        {activeTab === 'recent' &&
          (loadingInitial ? <ResultPanelSkeleton /> : <ResultPanel result={result} />)}
      </main>
    </div>
  );
}
