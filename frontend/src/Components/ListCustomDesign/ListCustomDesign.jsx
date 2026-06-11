import React, { useEffect, useState } from "react";
import "./ListCustomDesign.css";
import Sidebar from "../Sidebar/Sidebar";
import cross_icon from "../Assets/cross_icon.png";
import edit from "../Assets/edit.png";

const categories = ['Beads', 'Pendants', 'Charms', 'Closures', 'Strings', 'Dollar'];

const ListCustomDesign = () => {
  const [allDesigns, setAllDesigns] = useState([]);
  const [filteredDesigns, setFilteredDesigns] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentDesign, setCurrentDesign] = useState(null);
  const [newImage, setNewImage] = useState(null);
  const [newImagePreview, setNewImagePreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updateLoading, setUpdateLoading] = useState(false);

  const fetchDesigns = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:4000/api/custom-designs");
      const data = await res.json();
      setAllDesigns(data);
      setFilteredDesigns(data);
    } catch (err) {
      setError("Error fetching designs: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDesigns();
  }, []);

  const filterByCategory = (category) => {
    setSelectedCategory(category);
    if (category === "All") {
      setFilteredDesigns(allDesigns);
    } else {
      setFilteredDesigns(allDesigns.filter((d) => d.category.includes(category)));
    }
  };

  const removeDesign = async (id) => {
    if (!window.confirm("Are you sure you want to delete this design?")) return;
    try {
      const res = await fetch(`http://localhost:4000/api/custom-designs/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        fetchDesigns();
      } else {
        alert("Failed to delete design.");
      }
    } catch (err) {
      alert("Error deleting design: " + err.message);
    }
  };

  const openEditModal = (design) => {
    setCurrentDesign({ ...design });
    setNewImage(null);
    setNewImagePreview(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCurrentDesign(null);
    setNewImage(null);
    setNewImagePreview(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentDesign((prev) => ({ ...prev, [name]: value }));
  };

  const handleCategoryChange = (e) => {
    const selected = Array.from(e.target.selectedOptions, (o) => o.value);
    setCurrentDesign((prev) => ({ ...prev, category: selected }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      alert("Image must be under 5MB");
      return;
    }
    setNewImage(file);
    const reader = new FileReader();
    reader.onloadend = () => setNewImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const updateDesign = async () => {
    if (!currentDesign.name || !currentDesign.price || !currentDesign.category.length) {
      alert("Name, price, and category are required.");
      return;
    }
    setUpdateLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", currentDesign.name);
      formData.append("description", currentDesign.description || "");
      formData.append("price", currentDesign.price);
      formData.append("priceMultiplier", currentDesign.priceMultiplier || 1);
      formData.append("category", currentDesign.category);
      formData.append("type", currentDesign.type || "");
      formData.append("size", currentDesign.size || "");
      formData.append("material", currentDesign.material || "");
      if (newImage) formData.append("image", newImage);

      const res = await fetch(`http://localhost:4000/api/custom-designs/${currentDesign._id}`, {
        method: "PUT",
        body: formData,
      });

      if (res.ok) {
        fetchDesigns();
        closeModal();
      } else {
        const data = await res.json();
        alert("Update failed: " + (data.message || "Unknown error"));
      }
    } catch (err) {
      alert("Error updating design: " + err.message);
    } finally {
      setUpdateLoading(false);
    }
  };

  return (
    <div className="lcd-main-container">
      <Sidebar />
      <div className="lcd-content">
        {/* Header */}
        <div className="lcd-heading-container">
          <div className="lcd-heading-box">Custom Design List</div>
          <button className="lcd-add-button" onClick={() => window.location.href = "/addcustomdesign"}>
            + Add Design
          </button>
        </div>

        {/* Filter */}
        <div className="lcd-filter">
          <label>Filter by Category: </label>
          <select value={selectedCategory} onChange={(e) => filterByCategory(e.target.value)}>
            <option value="All">All</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Table */}
        {loading ? (
          <div className="lcd-loading">Loading designs...</div>
        ) : error ? (
          <div className="lcd-error">{error}</div>
        ) : (
          <div className="lcd-table-container">
            <table className="lcd-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price (₹)</th>
                  <th>Multiplier</th>
                  <th>Type</th>
                  <th>Material</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDesigns.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="lcd-empty">
                      <p>No designs found</p>
                    </td>
                  </tr>
                ) : (
                  filteredDesigns.map((design) => (
                    <tr key={design._id}>
                      <td>
                        <img
                          src={design.image}
                          alt={design.name}
                          className="lcd-design-img"
                          onError={(e) => { e.target.src = "https://via.placeholder.com/80"; }}
                        />
                      </td>
                      <td>{design.name}</td>
                      <td>
                        <div className="lcd-category-tags">
                          {design.category.map((cat) => (
                            <span key={cat} className="lcd-category-tag">{cat}</span>
                          ))}
                        </div>
                      </td>
                      <td>₹{design.price}</td>
                      <td>×{design.priceMultiplier}</td>
                      <td>{design.type || "—"}</td>
                      <td>{design.material || "—"}</td>
                      <td className="lcd-actions">
                        <button className="lcd-edit-btn" onClick={() => openEditModal(design)}>
                          <img src={edit} alt="Edit" />
                          <span>Edit</span>
                        </button>
                        <button className="lcd-remove-btn" onClick={() => removeDesign(design._id)}>
                          <img src={cross_icon} alt="Remove" />
                          <span>Remove</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Edit Modal */}
        {isModalOpen && currentDesign && (
          <div className="lcd-modal-overlay">
            <div className="lcd-modal">
              <div className="lcd-modal-header">
                <h3>Edit Design: {currentDesign.name}</h3>
                <button className="lcd-close-btn" onClick={closeModal}>&times;</button>
              </div>

              <div className="lcd-modal-body">
                {/* Image preview */}
                <div className="lcd-modal-image-section">
                  <img
                    src={newImagePreview || currentDesign.image}
                    alt="Design"
                    className="lcd-modal-preview-img"
                    onError={(e) => { e.target.src = "https://via.placeholder.com/150"; }}
                  />
                  <label className="lcd-change-image-btn">
                    Change Image
                    <input type="file" accept="image/*" onChange={handleImageChange} hidden />
                  </label>
                  {newImagePreview && (
                    <span className="lcd-new-image-label">✓ New image selected</span>
                  )}
                </div>

                <div className="lcd-form-row">
                  <div className="lcd-form-group">
                    <label>Design Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={currentDesign.name || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="lcd-form-group">
                    <label>Price (₹) *</label>
                    <input
                      type="number"
                      name="price"
                      value={currentDesign.price || ""}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                </div>

                <div className="lcd-form-group">
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={currentDesign.description || ""}
                    onChange={handleInputChange}
                    rows="3"
                  />
                </div>

                <div className="lcd-form-row">
                  <div className="lcd-form-group">
                    <label>Category * <span className="lcd-hint">(Hold Ctrl for multiple)</span></label>
                    <select
                      multiple
                      value={currentDesign.category || []}
                      onChange={handleCategoryChange}
                      className="lcd-multi-select"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div className="lcd-form-group">
                    <label>Price Multiplier</label>
                    <input
                      type="number"
                      name="priceMultiplier"
                      value={currentDesign.priceMultiplier || 1}
                      onChange={handleInputChange}
                      min="1"
                      step="0.1"
                    />
                  </div>
                </div>

                <div className="lcd-form-row">
                  <div className="lcd-form-group">
                    <label>Type</label>
                    <input
                      type="text"
                      name="type"
                      value={currentDesign.type || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="lcd-form-group">
                    <label>Size</label>
                    <input
                      type="text"
                      name="size"
                      value={currentDesign.size || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="lcd-form-group">
                    <label>Material</label>
                    <input
                      type="text"
                      name="material"
                      value={currentDesign.material || ""}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
              </div>

              <div className="lcd-modal-footer">
                <button className="lcd-cancel-btn" onClick={closeModal}>Cancel</button>
                <button className="lcd-update-btn" onClick={updateDesign} disabled={updateLoading}>
                  {updateLoading ? "Updating..." : "Update Design"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ListCustomDesign;