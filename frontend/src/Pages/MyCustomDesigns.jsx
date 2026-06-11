import React, { useEffect, useState } from 'react';
import './MyCustomDesigns.css';

const STATUS_INFO = {
  pending:  { label: 'Pending Review', color: '#f59e0b', bg: '#fff8e1', icon: '⏳' },
  approved: { label: 'Approved',       color: '#2e7d32', bg: '#e8f5e9', icon: '✅' },
  rejected: { label: 'Rejected',       color: '#c62828', bg: '#fde8ea', icon: '❌' },
};

const MyCustomDesigns = ({ onAddToCart }) => {
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [selected, setSelected] = useState(null);
  const [addingToCart, setAddingToCart] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const token = localStorage.getItem('auth_token');

  useEffect(() => {
    const fetch_ = async () => {
      try {
        const res = await fetch('http://localhost:4000/api/custom-design-orders/my-designs', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (res.ok) setDesigns(data.designs);
        else setError(data.message || 'Failed to fetch designs');
      } catch {
        setError('Network error');
      } finally {
        setLoading(false);
      }
    };
    fetch_();
  }, []);

  const handleAddToCart = async (design) => {
    setAddingToCart(true);
    try {
      const res = await fetch('http://localhost:4000/api/cart/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          productid: Math.floor(9000000 + Math.random() * 100000),
          productName: design.designName,
          new_price: design.finalPrice,
          images: [`custom_design_${design._id}`],
          isInCart: true,
          quantity: 1,
          custom: true,
          customDesignId: design._id,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccessMsg('Added to cart!');
        setTimeout(() => setSuccessMsg(''), 2500);
      } else {
        alert(data.message || 'Failed to add to cart');
      }
    } catch {
      alert('Network error');
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) return (
    <div className="mcd-loading">
      <div className="mcd-spinner" />
      <p>Loading your designs...</p>
    </div>
  );

  if (error) return <div className="mcd-error">{error}</div>;

  return (
    <div className="mcd-container">
      <h2><i className="fas fa-paint-brush"></i> My Custom Designs</h2>

      {successMsg && <div className="mcd-success-toast">{successMsg}</div>}

      {designs.length === 0 ? (
        <div className="mcd-empty">
          <span className="mcd-empty-icon">🎨</span>
          <h3>No Custom Designs Yet</h3>
          <p>Go to the Customization page to design your own jewelry!</p>
        </div>
      ) : (
        <div className="mcd-grid">
          {designs.map(design => {
            const s = STATUS_INFO[design.status] || STATUS_INFO.pending;
            return (
              <div key={design._id} className="mcd-card">
                <div className="mcd-card-image" onClick={() => setSelected(design)}>
                  <img src={design.canvasImage} alt={design.designName} />
                  <div className="mcd-card-overlay">Click to view</div>
                </div>
                <div className="mcd-card-body">
                  <h4 className="mcd-design-name">{design.designName}</h4>
                  <p className="mcd-jewelry-type">💍 {design.jewelryType}</p>
                  <p className="mcd-date">📅 {new Date(design.submittedAt).toLocaleDateString()}</p>

                  <div className="mcd-status-badge" style={{ background: s.bg, color: s.color }}>
                    {s.icon} {s.label}
                  </div>

                  {/* Price display */}
                  <div className="mcd-price-row">
                    {design.status === 'approved' && design.finalPrice !== design.originalPrice ? (
                      <>
                        <span className="mcd-original-price">₹{design.originalPrice}</span>
                        <span className="mcd-final-price">₹{design.finalPrice}</span>
                      </>
                    ) : (
                      <span className="mcd-price">₹{design.finalPrice ?? design.originalPrice}</span>
                    )}
                  </div>

                  {/* Admin note */}
                  {design.adminNote && (
                    <div className="mcd-admin-note">
                      <span>📝 Admin: </span>{design.adminNote}
                    </div>
                  )}

                  {/* Action buttons — only for approved */}
                  {design.status === 'approved' && (
                    <div className="mcd-action-buttons">
                      <button
                        className="mcd-add-to-cart-btn"
                        onClick={() => handleAddToCart(design)}
                        disabled={addingToCart}
                      >
                        🛒 {addingToCart ? 'Adding...' : 'Add to Cart'}
                      </button>
                    </div>
                  )}

                  {design.status === 'pending' && (
                    <div className="mcd-pending-msg">
                      Your design is being reviewed by our team.
                    </div>
                  )}

                  {design.status === 'rejected' && (
                    <div className="mcd-rejected-msg">
                      This design was not approved. Check the admin note above.
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      {selected && (
        <div className="mcd-modal-overlay" onClick={() => setSelected(null)}>
          <div className="mcd-modal" onClick={e => e.stopPropagation()}>
            <div className="mcd-modal-header">
              <h3>{selected.designName}</h3>
              <button onClick={() => setSelected(null)}>×</button>
            </div>
            <div className="mcd-modal-body">
              <img src={selected.canvasImage} alt="design" className="mcd-modal-image" />
              <div className="mcd-modal-details">
                <div className="mcd-detail-row"><span>Type</span><span>{selected.jewelryType}</span></div>
                <div className="mcd-detail-row"><span>Size</span><span>{selected.size} {selected.sizeUnit}</span></div>
                <div className="mcd-detail-row"><span>String</span><span>{selected.stringName || '—'}</span></div>
                <div className="mcd-detail-row"><span>Closure</span><span>{selected.closureName || 'None'}</span></div>
                <div className="mcd-detail-row"><span>Status</span>
                  <span style={{ color: STATUS_INFO[selected.status]?.color, fontWeight: 700 }}>
                    {STATUS_INFO[selected.status]?.icon} {STATUS_INFO[selected.status]?.label}
                  </span>
                </div>
                <div className="mcd-detail-row"><span>Original Price</span><span>₹{selected.originalPrice}</span></div>
                <div className="mcd-detail-row"><span>Final Price</span><span style={{fontWeight:700,color:'#4361ee'}}>₹{selected.finalPrice ?? selected.originalPrice}</span></div>
                {selected.adminNote && (
                  <div className="mcd-detail-row"><span>Admin Note</span><span>{selected.adminNote}</span></div>
                )}

                {selected.items?.length > 0 && (
                  <div className="mcd-modal-items">
                    <h4>Elements Used</h4>
                    {selected.items.map((item, i) => (
                      <div key={i} className="mcd-modal-item-row">
                        <span>{item.name} ×{item.qty}</span>
                        <span>₹{item.total?.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                )}

                {selected.status === 'approved' && (
                  <button
                    className="mcd-add-to-cart-btn full"
                    onClick={() => { handleAddToCart(selected); setSelected(null); }}
                    disabled={addingToCart}
                  >
                    🛒 Add to Cart — ₹{selected.finalPrice}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyCustomDesigns;