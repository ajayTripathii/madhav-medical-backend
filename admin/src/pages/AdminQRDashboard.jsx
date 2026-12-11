import React, { useCallback, useEffect, useState } from "react";
import {
  QrCode,
  Plus,
  Search,
  Download,
  Copy,
  Edit3,
  Trash2,
  Power,
  BarChart3,
  CheckCircle2,
  XCircle,
  Activity,
  ExternalLink,
  X,
  Loader2,
} from "lucide-react";
import {
  listQRs,
  createQR,
  updateQR,
  toggleQRStatus,
  deleteQR,
  downloadQR,
  getAnalyticsOverview,
  getQRAnalytics,
} from "../api/qrApi";

function StatBars({
  title,
  items,
  labelKey = "category",
  emptyText = "No scan data yet",
}) {
  const max = Math.max(1, ...(items || []).map((i) => i.count || 0));
  return (
    <div className="adm-chart-card">
      <h4>{title}</h4>
      {!items || items.length === 0 ? (
        <p className="adm-muted">{emptyText}</p>
      ) : (
        <div className="adm-bar-list">
          {items.map((item) => (
            <div className="adm-bar-row" key={item[labelKey]}>
              <div className="adm-bar-meta">
                <span>{item[labelKey]}</span>
                <b>{item.count}</b>
              </div>
              <div className="adm-bar-track">
                <div
                  className="adm-bar-fill"
                  style={{ width: `${Math.round((item.count / max) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminQRDashboard() {
  const [qrs, setQrs] = useState([]);
  const [allowedDomains, setAllowedDomains] = useState([]);
  const [overview, setOverview] = useState({
    summary: { totalQRs: 0, activeQRs: 0, inactiveQRs: 0, totalScans: 0 },
    dailyStats: [],
    monthlyStats: [],
    deviceStats: [],
    browserStats: [],
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notice, setNotice] = useState(null);

  // Create form state
  const [name, setName] = useState("");
  const [destinationUrl, setDestinationUrl] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [creating, setCreating] = useState(false);
  const [latestCreated, setLatestCreated] = useState(null);

  // Modals
  const [editTarget, setEditTarget] = useState(null);
  const [editName, setEditName] = useState("");
  const [editUrl, setEditUrl] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [analyticsTarget, setAnalyticsTarget] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  const showToast = useCallback((type, text) => {
    setNotice({ type, text });
    setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  const loadDashboard = useCallback(async () => {
    const [qrRes, analyticsRes] = await Promise.all([
      listQRs({ search, status: statusFilter }),
      getAnalyticsOverview(),
    ]);
    setQrs(qrRes.data || []);
    setAllowedDomains(qrRes.allowedDomains || []);
    if (analyticsRes?.data) setOverview(analyticsRes.data);
  }, [search, statusFilter]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await createQR({
        name,
        destinationUrl,
        ...(customSlug.trim() ? { slug: customSlug.trim() } : {}),
      });
      setLatestCreated(res.data);
      setName("");
      setDestinationUrl("");
      setCustomSlug("");
      showToast("success", `QR "${res.data.name}" created successfully.`);
      await loadDashboard();
    } catch (err) {
      showToast("error", err.message || "Failed to create QR code.");
    } finally {
      setCreating(false);
    }
  }

  function openEdit(qr) {
    setEditTarget(qr);
    setEditName(qr.name);
    setEditUrl(qr.destinationUrl);
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editTarget) return;
    setSavingEdit(true);
    try {
      await updateQR(editTarget.id, {
        name: editName,
        destinationUrl: editUrl,
      });
      showToast(
        "success",
        "Destination URL updated. Existing QR code remains unchanged.",
      );
      setEditTarget(null);
      await loadDashboard();
    } catch (err) {
      showToast("error", err.message || "Failed to update QR code.");
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleToggleStatus(qr) {
    try {
      await toggleQRStatus(qr.id, !qr.isActive);
      showToast(
        "success",
        `QR "${qr.name}" is now ${!qr.isActive ? "Active" : "Inactive"}.`,
      );
      await loadDashboard();
    } catch (err) {
      showToast("error", err.message || "Failed to update QR status.");
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteQR(deleteTarget.id);
      if (latestCreated?.id === deleteTarget.id) setLatestCreated(null);
      showToast("success", `QR "${deleteTarget.name}" deleted.`);
      setDeleteTarget(null);
      await loadDashboard();
    } catch (err) {
      showToast("error", err.message || "Failed to delete QR code.");
    } finally {
      setDeleting(false);
    }
  }

  async function handleOpenAnalytics(qr) {
    setAnalyticsLoading(true);
    setAnalyticsTarget({ qr, loading: true });
    try {
      const res = await getQRAnalytics(qr.id);
      setAnalyticsTarget(res.data);
    } catch (err) {
      setAnalyticsTarget(null);
      showToast("error", err.message || "Failed to load QR analytics.");
    } finally {
      setAnalyticsLoading(false);
    }
  }

  async function handleCopyUrl(url) {
    try {
      await navigator.clipboard.writeText(url);
      showToast("success", "Permanent QR URL copied to clipboard.");
    } catch {
      showToast("error", "Unable to copy URL.");
    }
  }

  const { summary } = overview;

  return (
    <div className="adm-content">
      <header className="adm-page-head">
        <div>
          <h1>Dynamic QR Code Management</h1>
          <p className="adm-muted">
            Create permanent QR codes, update destinations anytime and track
            scan analytics.
          </p>
        </div>
      </header>

      {notice && (
        <div className={`adm-alert ${notice.type}`} role="status">
          {notice.text}
        </div>
      )}

      {/* Overview Cards */}
      <div className="adm-stat-grid">
        <div className="adm-stat-card">
          <span className="adm-stat-icon">
            <QrCode size={20} />
          </span>
          <div>
            <small>Total QR Codes</small>
            <b>{summary.totalQRs}</b>
          </div>
        </div>
        <div className="adm-stat-card">
          <span className="adm-stat-icon active">
            <CheckCircle2 size={20} />
          </span>
          <div>
            <small>Active QR Codes</small>
            <b>{summary.activeQRs}</b>
          </div>
        </div>
        <div className="adm-stat-card">
          <span className="adm-stat-icon inactive">
            <XCircle size={20} />
          </span>
          <div>
            <small>Inactive QR Codes</small>
            <b>{summary.inactiveQRs}</b>
          </div>
        </div>
        <div className="adm-stat-card">
          <span className="adm-stat-icon scans">
            <Activity size={20} />
          </span>
          <div>
            <small>Total Scans</small>
            <b>{summary.totalScans}</b>
          </div>
        </div>
      </div>

      {/* Create QR + Latest Preview */}
      <div className="adm-create-grid">
        <form className="adm-panel" onSubmit={handleCreate}>
          <div className="adm-panel-head">
            <h2>
              <Plus size={18} /> Create Dynamic QR Code
            </h2>
            <p className="adm-muted">
              QR images encode a permanent backend redirect URL so you can
              update destinations anytime without reprinting.
            </p>
          </div>

          <div className="adm-form-grid">
            <label className="adm-field">
              <span>QR Name *</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Store Counter Weekly Stock"
              />
            </label>

            <label className="adm-field">
              <span>Custom Slug (optional)</span>
              <input
                type="text"
                value={customSlug}
                onChange={(e) => setCustomSlug(e.target.value)}
                placeholder="e.g. weekly-stock"
              />
            </label>
          </div>

          <label className="adm-field">
            <span>Destination URL *</span>
            <input
              type="url"
              required
              value={destinationUrl}
              onChange={(e) => setDestinationUrl(e.target.value)}
              placeholder="https://madhavmedical.in/weekly-stock"
            />
            {allowedDomains.length > 0 && (
              <small className="adm-hint">
                Approved domains: {allowedDomains.join(", ")}
              </small>
            )}
          </label>

          <button type="submit" className="adm-btn primary" disabled={creating}>
            {creating ? (
              <>
                <Loader2 size={16} className="spin" /> Generating QR…
              </>
            ) : (
              <>
                <QrCode size={16} /> Generate Dynamic QR
              </>
            )}
          </button>
        </form>

        <div className="adm-panel adm-preview-panel">
          <h3>Live QR Preview</h3>
          {latestCreated ? (
            <div className="adm-preview-box">
              <img
                src={latestCreated.previewDataUrl}
                alt={latestCreated.name}
              />
              <b>{latestCreated.name}</b>
              <small className="adm-code-id">{latestCreated.qrId}</small>
              <p className="adm-perm-url">{latestCreated.permanentUrl}</p>
              <div className="adm-preview-actions">
                <button
                  type="button"
                  className="adm-btn ghost"
                  onClick={() =>
                    downloadQR(latestCreated.id, "png", latestCreated.slug)
                  }
                >
                  <Download size={15} /> PNG
                </button>
                <button
                  type="button"
                  className="adm-btn ghost"
                  onClick={() =>
                    downloadQR(latestCreated.id, "svg", latestCreated.slug)
                  }
                >
                  <Download size={15} /> SVG
                </button>
              </div>
            </div>
          ) : (
            <div className="adm-preview-empty">
              <QrCode size={42} />
              <p>
                Generate a QR code to preview and download high-resolution PNG
                or SVG files.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Analytics Overview */}
      <div className="adm-analytics-grid">
        <StatBars
          title="Daily Scans (Last 14 Days)"
          items={overview.dailyStats}
          labelKey="date"
        />
        <StatBars
          title="Monthly Scans"
          items={overview.monthlyStats}
          labelKey="month"
        />
        <StatBars title="Device Categories" items={overview.deviceStats} />
        <StatBars title="Browser Categories" items={overview.browserStats} />
      </div>

      {/* QR Management Table */}
      <div className="adm-panel">
        <div className="adm-table-toolbar">
          <div>
            <h2>All Dynamic QR Codes</h2>
            <p className="adm-muted">
              Manage destinations, status, downloads, and scan performance.
            </p>
          </div>
          <div className="adm-filters">
            <div className="adm-search">
              <Search size={16} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, ID, slug, URL…"
                aria-label="Search QR codes"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Preview</th>
                <th>QR Name &amp; Permanent URL</th>
                <th>QR ID</th>
                <th>Destination URL</th>
                <th>Status</th>
                <th>Scans</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {qrs.length === 0 ? (
                <tr>
                  <td colSpan="8" className="adm-empty-row">
                    No QR codes match your current filter.
                  </td>
                </tr>
              ) : (
                qrs.map((qr) => (
                  <tr key={qr.id}>
                    <td>
                      <img
                        className="adm-thumb"
                        src={qr.previewDataUrl}
                        alt={qr.name}
                      />
                    </td>
                    <td>
                      <div className="adm-name-cell">
                        <b>{qr.name}</b>
                        <div className="adm-perm-inline">
                          <span>{qr.permanentUrl}</span>
                          <button
                            type="button"
                            title="Copy permanent QR URL"
                            onClick={() => handleCopyUrl(qr.permanentUrl)}
                          >
                            <Copy size={13} />
                          </button>
                        </div>
                      </div>
                    </td>
                    <td>
                      <code className="adm-id-pill">{qr.qrId}</code>
                    </td>
                    <td>
                      <a
                        href={qr.destinationUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="adm-dest-link"
                      >
                        <span>{qr.destinationUrl}</span>
                        <ExternalLink size={12} />
                      </a>
                    </td>
                    <td>
                      <span
                        className={`adm-status ${qr.isActive ? "on" : "off"}`}
                      >
                        {qr.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <b>{qr.scanCount}</b>
                    </td>
                    <td>{new Date(qr.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="adm-row-actions">
                        <button
                          type="button"
                          title="Edit Destination"
                          onClick={() => openEdit(qr)}
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          type="button"
                          title={qr.isActive ? "Deactivate QR" : "Activate QR"}
                          onClick={() => handleToggleStatus(qr)}
                        >
                          <Power size={15} />
                        </button>
                        <button
                          type="button"
                          title="Download PNG"
                          onClick={() => downloadQR(qr.id, "png", qr.slug)}
                        >
                          PNG
                        </button>
                        <button
                          type="button"
                          title="Download SVG"
                          onClick={() => downloadQR(qr.id, "svg", qr.slug)}
                        >
                          SVG
                        </button>
                        <button
                          type="button"
                          title="View Analytics"
                          onClick={() => handleOpenAnalytics(qr)}
                        >
                          <BarChart3 size={15} />
                        </button>
                        <button
                          type="button"
                          className="danger"
                          title="Delete QR"
                          onClick={() => setDeleteTarget(qr)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editTarget && (
        <div className="adm-backdrop" onClick={() => setEditTarget(null)}>
          <div
            className="adm-modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="adm-modal-close"
              onClick={() => setEditTarget(null)}
              aria-label="Close"
            >
              <X />
            </button>
            <h3>Edit QR Destination</h3>
            <p className="adm-muted">
              Updating the destination URL preserves <b>{editTarget.qrId}</b>{" "}
              and its printed QR code.
            </p>
            <form onSubmit={handleSaveEdit} className="adm-auth-form">
              <label className="adm-field">
                <span>QR Name</span>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
              </label>
              <label className="adm-field">
                <span>Destination URL</span>
                <input
                  type="url"
                  required
                  value={editUrl}
                  onChange={(e) => setEditUrl(e.target.value)}
                />
              </label>
              <div className="adm-modal-actions">
                <button
                  type="button"
                  className="adm-btn ghost"
                  onClick={() => setEditTarget(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="adm-btn primary"
                  disabled={savingEdit}
                >
                  {savingEdit ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="adm-backdrop" onClick={() => setDeleteTarget(null)}>
          <div
            className="adm-modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="adm-modal-close"
              onClick={() => setDeleteTarget(null)}
              aria-label="Close"
            >
              <X />
            </button>
            <h3>Delete QR Code?</h3>
            <p className="adm-muted">
              Are you sure you want to permanently delete{" "}
              <b>{deleteTarget.name}</b> ({deleteTarget.qrId})? Printed QR codes
              using this slug will stop redirecting.
            </p>
            <div className="adm-modal-actions">
              <button
                type="button"
                className="adm-btn ghost"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="adm-btn danger"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting…" : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Per-QR Analytics Modal */}
      {analyticsTarget && (
        <div className="adm-backdrop" onClick={() => setAnalyticsTarget(null)}>
          <div
            className="adm-modal wide"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="adm-modal-close"
              onClick={() => setAnalyticsTarget(null)}
              aria-label="Close"
            >
              <X />
            </button>
            <h3>QR Analytics · {analyticsTarget.qr?.name}</h3>
            {analyticsLoading ? (
              <p className="adm-muted">Loading analytics…</p>
            ) : (
              <>
                <p className="adm-muted">
                  Total Scans: <b>{analyticsTarget.qr?.scanCount || 0}</b> · ID:{" "}
                  <b>{analyticsTarget.qr?.qrId}</b>
                </p>
                <div className="adm-analytics-grid compact">
                  <StatBars
                    title="Daily Scans"
                    items={analyticsTarget.dailyStats}
                    labelKey="date"
                  />
                  <StatBars
                    title="Monthly Scans"
                    items={analyticsTarget.monthlyStats}
                    labelKey="month"
                  />
                  <StatBars
                    title="Devices"
                    items={analyticsTarget.deviceStats}
                  />
                  <StatBars
                    title="Browsers"
                    items={analyticsTarget.browserStats}
                  />
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
