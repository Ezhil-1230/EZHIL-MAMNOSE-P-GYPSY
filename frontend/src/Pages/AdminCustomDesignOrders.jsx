import React, { useEffect, useState } from 'react';
import Sidebar from '../Components/Sidebar/Sidebar';
import './AdminCustomDesignOrders.css';

const STATUS_COLORS = {
  pending:  { bg: '#fff8e1', color: '#f59e0b', border: '#ffe082' },
  approved: { bg: '#e8f5e9', color: '#2e7d32', border: '#a5d6a7' },
  rejected: { bg: '#fde8ea', color: '#c62828', border: '#ef9a9a' },
};

const AdminCustomDesignOrders = () => {
  const [designs, setDesigns]       = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [selected, setSelected]     = useState(null);
  const [finalPrice, setFinalPrice] = useState('');
  const [adminNote, setAdminNote]   = useState('');
  const [saving, setSaving]         = useState(false);
  const [filterStatus, setFilter]   = useState('all');

  const token = localStorage.getItem('auth_token');
  console.log('Admin token:', token);
  const fetchDesigns = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:4000/api/custom-design-orders/admin/all', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setDesigns(data.designs);
      else setError(data.message || 'Failed to fetch');
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDesigns(); }, []);

  const openModal = (design) => {
    setSelected(design);
    setFinalPrice(design.finalPrice ?? design.originalPrice);
    setAdminNote(design.adminNote || '');
  };

  const closeModal = () => { setSelected(null); setFinalPrice(''); setAdminNote(''); };

  const handleReview = async (status) => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`http://localhost:4000/api/custom-design-orders/admin/review/${selected._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status, finalPrice: parseFloat(finalPrice), adminNote }),
      });
      const data = await res.json();
      if (res.ok) {
        fetchDesigns();
        closeModal();
      } else {
        alert(data.message || 'Failed to update');
      }
    } catch {
      alert('Network error');
    } finally {
      setSaving(false);
    }
  };

  const filtered = filterStatus === 'all' ? designs : designs.filter(d => d.status === filterStatus);

  return (
    <div className="acd-layout">
      <Sidebar />
      <div className="acd-content">
        <div className="acd-header-row">
          <div className="acd-heading">🎨 Custom Design Orders</div>
          <div className="acd-filters">
            {['all', 'pending', 'approved', 'rejected'].map(s => (
              <button key={s} className={`acd-filter-btn ${filterStatus === s ? 'active' : ''}`}
                onClick={() => setFilter(s)}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
                <span className="acd-filter-count">
                  {s === 'all' ? designs.length : designs.filter(d => d.status === s).length}
                </span>
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="acd-loading"><div className="acd-spinner"/><p>Loading designs...</p></div>
        ) : error ? (
          <div className="acd-error">{error}</div>
        ) : filtered.length === 0 ? (
          <div className="acd-empty">No {filterStatus === 'all' ? '' : filterStatus} designs found.</div>
        ) : (
          <div className="acd-grid">
            {filtered.map(design => {
              const s = STATUS_COLORS[design.status] || STATUS_COLORS.pending;
              return (
                <div key={design._id} className="acd-card">
                  <div className="acd-card-image">
                    <img src={design.canvasImage} alt="design" />
                    <span className="acd-status-badge" style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}>
                      {design.status}
                    </span>
                  </div>
                  <div className="acd-card-body">
                    <h4 className="acd-design-name">{design.designName}</h4>
                    <p className="acd-jewelry-type">💍 {design.jewelryType}</p>
                    <p className="acd-user">👤 {design.userId?.name || 'Unknown'} · {design.userId?.email || ''}</p>
                    <p className="acd-date">📅 {new Date(design.submittedAt).toLocaleDateString()}</p>
                    <div className="acd-price-row">
                      <span className="acd-original">Original: ₹{design.originalPrice}</span>
                      {design.finalPrice !== design.originalPrice && (
                        <span className="acd-final">Final: ₹{design.finalPrice}</span>
                      )}
                    </div>
                    {design.status === 'pending' ? (
                      <button className="acd-review-btn" onClick={() => openModal(design)}>
                        Review Design
                      </button>
                    ) : (
                      <button className="acd-view-btn" onClick={() => openModal(design)}>
                        View / Edit
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal */}
        {selected && (
          <div className="acd-modal-overlay" onClick={closeModal}>
            <div className="acd-modal" onClick={e => e.stopPropagation()}>
              <div className="acd-modal-header">
                <h3>Review: {selected.designName}</h3>
                <button className="acd-modal-close" onClick={closeModal}>×</button>
              </div>

              <div className="acd-modal-body">
                <div className="acd-modal-image">
                  <img src={selected.canvasImage} alt="canvas design" />
                </div>

                <div className="acd-modal-info">
                  <div className="acd-info-grid">
                    <div className="acd-info-item">
                      <span className="acd-info-label">Customer</span>
                      <span>{selected.userId?.name} · {selected.userId?.email}</span>
                    </div>
                    <div className="acd-info-item">
                      <span className="acd-info-label">Jewelry Type</span>
                      <span>{selected.jewelryType}</span>
                    </div>
                    <div className="acd-info-item">
                      <span className="acd-info-label">Size</span>
                      <span>{selected.size} {selected.sizeUnit}</span>
                    </div>
                    <div className="acd-info-item">
                      <span className="acd-info-label">String</span>
                      <span>{selected.stringName || '—'}</span>
                    </div>
                    <div className="acd-info-item">
                      <span className="acd-info-label">Closure</span>
                      <span>{selected.closureName || 'None'}</span>
                    </div>
                    <div className="acd-info-item">
                      <span className="acd-info-label">Submitted</span>
                      <span>{new Date(selected.submittedAt).toLocaleString()}</span>
                    </div>
                    <div className="acd-info-item">
                      <span className="acd-info-label">Status</span>
                      <span className={`acd-status-text ${selected.status}`}>{selected.status}</span>
                    </div>
                    <div className="acd-info-item">
                      <span className="acd-info-label">Original Price</span>
                      <span>₹{selected.originalPrice}</span>
                    </div>
                  </div>

                  {/* Items breakdown */}
                  {selected.items?.length > 0 && (
                    <div className="acd-items-list">
                      <h4>Design Elements</h4>
                      {selected.items.map((item, i) => (
                        <div key={i} className="acd-item-row">
                          <span>{item.name} ×{item.qty}</span>
                          <span>₹{item.total?.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Price edit */}
                  <div className="acd-price-edit">
                    <label>Final Price (₹)</label>
                    <div className="acd-price-input-row">
                      <input
                        type="number"
                        min="0"
                        value={finalPrice}
                        onChange={e => setFinalPrice(e.target.value)}
                      />
                      {parseFloat(finalPrice) !== selected.originalPrice && (
                        <span className="acd-price-diff">
                          {parseFloat(finalPrice) > selected.originalPrice ? '▲' : '▼'}
                          ₹{Math.abs(parseFloat(finalPrice) - selected.originalPrice).toFixed(2)}
                        </span>
                      )}
                    </div>
                    <p className="acd-price-hint">Leave as is to keep original price. Change to adjust for complexity.</p>
                  </div>

                  {/* Admin note */}
                  <div className="acd-note-edit">
                    <label>Note to Customer (optional)</label>
                    <textarea
                      placeholder="e.g. Design approved! We adjusted the price due to premium materials."
                      value={adminNote}
                      onChange={e => setAdminNote(e.target.value)}
                      rows={3}
                    />
                  </div>

                  {/* Action buttons */}
                  <div className="acd-modal-actions">
                    <button className="acd-reject-btn" onClick={() => handleReview('rejected')} disabled={saving}>
                      ✕ Reject
                    </button>
                    <button className="acd-approve-btn" onClick={() => handleReview('approved')} disabled={saving}>
                      ✓ Approve & Set Price
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminCustomDesignOrders;