// import React, { useState } from 'react';
// import './AddProduct.css';
// import upload_area from '../assets/upload_area.png'; // Correct the path here


// const AddProduct = () => {
//   const [image, setImage] = useState(null);
//   const [productDetails, setProductDetails] = useState({
//       name: "",
//       image: "",
//       category: "anklets",
//       new_price: "",
//       old_price: ""
//   });

//   const imageHandler = (e) => {
//       setImage(e.target.files[0]);
//   };

//   const changeHandler = (e) => {
//       setProductDetails({ ...productDetails, [e.target.name]: e.target.value });
//   };

//   const Add_Product = async () => {
//       try {
//           // Upload image
//           const formData = new FormData();
//           formData.append('product', image);

//           const uploadResponse = await fetch('http://localhost:4000/upload', {
//               method: 'POST',
//               body: formData,
//           });

//           const uploadData = await uploadResponse.json();
//           if (!uploadData.success) {
//               alert("Failed to upload image");
//               return;
//           }

//           // Add product with image URL
//           const product = {
//               ...productDetails,
//               image: uploadData.image_url,
//           };

//           const productResponse = await fetch('http://localhost:4000/addproduct', {
//               method: 'POST',
//               headers: {
//                   'Content-Type': 'application/json',
//               },
//               body: JSON.stringify(product),
//           });

//           const productData = await productResponse.json();
//           if (productData.success) {
//               alert("Product added successfully!");
//           } else {
//               alert("Failed to add product");
//           }
//       } catch (error) {
//           console.error("Error:", error);
//           alert("An error occurred while adding the product");
//       }
//   };

//   return (
//     <div className="add-product">
//       <div className="addproduct-itemfield">
//         <p>Product title</p>
//         <input value={productDetails.name} onChange={changeHandler} type="text" name='name' placeholder='Type here' />
//       </div>
//       <div className="addproduct-price">
//       <div className="addproduct-itemfield">
//         <p>Price</p>
//         <input value={productDetails.old_price} onChange={changeHandler}type="text" name="old_price" placeholder='Type here' />
//       </div>
//       <div className="addproduct-itemfield">
//         <p>offer Price</p>
//         <input value={productDetails.new_price} onChange={changeHandler}type="text" name="new_price" placeholder='Type here' />
//       </div>
//       </div>
//       <div className="addproduct-itemfield">
//         <p>Product Category</p>
//         <select value={productDetails.category}onChange={changeHandler} name="category" className='add-product-selector'>
//         <option value="anklets">ANKLETS</option>
//             <option value="neckpieces">NECKPIECES</option>
          
//             <option value="bracelets">BRACELETS</option>
//         </select>
//       </div>
//       <div className="addproduct-itemfield">
//         <label htmlFor="file-input">
//             <img src={ image?URL.createObjectURL(image):upload_area} className='addproduct-thumnail-img' alt=""/>
//         </label>
//         <input onChange={imageHandler} type="file" name='image' id='file-input' hidden/>
//       </div>
//       <button onClick={()=>{Add_Product()}} className='addproduct-btn'>ADD</button>
//     </div>
//   );
// };

// export default AddProduct;

import React, { useState } from 'react';
import './AddProduct.css';

const AddProduct = () => {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [colorInput, setColorInput] = useState('');
  const [productDetails, setProductDetails] = useState({
    productName: '',
    description: '',
    new_price: '',
    old_price: '',
    stock: '',
    category: 'anklets',
    subcategory: 'minimalistic',
    length: '18',
    specifications: {
      material: 'glass',
      beadSize: '',
      beadShape: '',
      stringingMaterial: 'elastic cord',
      closureType: 'lobster',
      weight: '',
    },
    customization: false,
    colorOptions: [],
  });

  const imageHandler = (e) => {
    const files = Array.from(e.target.files);
    setImages((prev) => [...prev, ...files].slice(0, 5));
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const changeHandler = (e) => {
    const { name, value, type, checked } = e.target;
    setProductDetails((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const specChangeHandler = (e) => {
    const { name, value } = e.target;
    setProductDetails((prev) => ({
      ...prev,
      specifications: { ...prev.specifications, [name]: value },
    }));
  };

  const addColor = () => {
    const trimmed = colorInput.trim();
    if (trimmed && !productDetails.colorOptions.includes(trimmed)) {
      setProductDetails((prev) => ({
        ...prev,
        colorOptions: [...prev.colorOptions, trimmed],
      }));
      setColorInput('');
    }
  };

  const removeColor = (color) => {
    setProductDetails((prev) => ({
      ...prev,
      colorOptions: prev.colorOptions.filter((c) => c !== color),
    }));
  };

  const Add_Product = async () => {
    if (!productDetails.productName || !productDetails.new_price || !productDetails.old_price || !productDetails.stock) {
      alert('Please fill all required fields!');
      return;
    }
    if (images.length === 0) {
      alert('Please upload at least one image!');
      return;
    }

    try {
      setLoading(true);

      // Upload all images
      const uploadedUrls = [];
      for (const img of images) {
        const formData = new FormData();
        formData.append('product', img);
        const res = await fetch('http://localhost:4000/upload', { method: 'POST', body: formData });
        const data = await res.json();
        if (!data.success) throw new Error('Image upload failed');
        uploadedUrls.push(data.image_url);
      }

      const product = {
        ...productDetails,
        new_price: Number(productDetails.new_price),
        old_price: Number(productDetails.old_price),
        stock: Number(productDetails.stock),
        images: uploadedUrls,
      };

      const response = await fetch('http://localhost:4000/addproduct', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product),
      });

      const result = await response.json();
      if (result.success) {
        alert('Product added successfully!');
        // Reset form
        setImages([]);
        setProductDetails({
          productName: '',
          description: '',
          new_price: '',
          old_price: '',
          stock: '',
          category: 'anklets',
          subcategory: 'minimalistic',
          length: '18',
          specifications: {
            material: 'glass',
            beadSize: '',
            beadShape: '',
            stringingMaterial: 'elastic cord',
            closureType: 'lobster',
            weight: '',
          },
          customization: false,
          colorOptions: [],
        });
      } else {
        alert(result.message || 'Failed to add product');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('An error occurred: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ap-container">
      <div className="ap-header">
        <h1>Add New Product</h1>
        <p>Fill in the details below to list a new product</p>
      </div>

      <div className="ap-grid">

        {/* ── PRODUCT INFORMATION ── */}
        <div className="ap-card">
          <h2 className="ap-card-title">Product Information</h2>

          <div className="ap-field">
            <label>Product Name <span className="req">*</span></label>
            <input
              type="text"
              name="productName"
              placeholder="e.g. Silver Minimalist Anklet"
              value={productDetails.productName}
              onChange={changeHandler}
            />
          </div>

          <div className="ap-field">
            <label>Description <span className="req">*</span></label>
            <textarea
              name="description"
              placeholder="Describe the product..."
              value={productDetails.description}
              onChange={changeHandler}
              rows={4}
            />
          </div>
        </div>

        {/* ── PRICING & STOCK ── */}
        <div className="ap-card">
          <h2 className="ap-card-title">Pricing & Stock</h2>

          <div className="ap-row">
            <div className="ap-field">
              <label>New Price (₹) <span className="req">*</span></label>
              <input
                type="number"
                name="new_price"
                placeholder="499"
                value={productDetails.new_price}
                onChange={changeHandler}
              />
            </div>
            <div className="ap-field">
              <label>Old Price (₹) <span className="req">*</span></label>
              <input
                type="number"
                name="old_price"
                placeholder="799"
                value={productDetails.old_price}
                onChange={changeHandler}
              />
            </div>
          </div>

          <div className="ap-row">
            <div className="ap-field">
              <label>Stock <span className="req">*</span></label>
              <input
                type="number"
                name="stock"
                placeholder="50"
                value={productDetails.stock}
                onChange={changeHandler}
              />
            </div>
            <div className="ap-field">
              <label>Length</label>
              <select name="length" value={productDetails.length} onChange={changeHandler}>
                <option value="16">16" — Choker</option>
                <option value="18">18" — Princess</option>
                <option value="20">20" — Matinee</option>
              </select>
            </div>
          </div>
        </div>

        {/* ── CATEGORIES ── */}
        <div className="ap-card">
          <h2 className="ap-card-title">Categories</h2>

          <div className="ap-field">
            <label>Category <span className="req">*</span></label>
            <select name="category" value={productDetails.category} onChange={changeHandler}>
              <option value="anklets">Anklets</option>
              <option value="neckpieces">Neckpieces</option>
              <option value="bracelets">Bracelets</option>
              <option value="earrings">Earrings</option>
            </select>
          </div>

          <div className="ap-field">
            <label>Subcategory <span className="req">*</span></label>
            <select name="subcategory" value={productDetails.subcategory} onChange={changeHandler}>
              <option value="single-stranded">Single Stranded</option>
              <option value="multistranded">Multistranded</option>
              <option value="minimalistic">Minimalistic</option>
            </select>
          </div>
        </div>

        {/* ── SPECIFICATIONS ── */}
        <div className="ap-card">
          <h2 className="ap-card-title">Specifications</h2>

          <div className="ap-row">
            <div className="ap-field">
              <label>Material <span className="req">*</span></label>
              <select name="material" value={productDetails.specifications.material} onChange={specChangeHandler}>
                <option value="glass">Glass</option>
                <option value="wood">Wood</option>
                <option value="acrylic">Acrylic</option>
                <option value="metal beads">Metal Beads</option>
              </select>
            </div>
            <div className="ap-field">
              <label>Bead Size <span className="req">*</span></label>
              <input
                type="text"
                name="beadSize"
                placeholder="e.g. 4mm"
                value={productDetails.specifications.beadSize}
                onChange={specChangeHandler}
              />
            </div>
          </div>

          <div className="ap-row">
            <div className="ap-field">
              <label>Bead Shape <span className="req">*</span></label>
              <input
                type="text"
                name="beadShape"
                placeholder="e.g. Round"
                value={productDetails.specifications.beadShape}
                onChange={specChangeHandler}
              />
            </div>
            <div className="ap-field">
              <label>Weight <span className="req">*</span></label>
              <input
                type="text"
                name="weight"
                placeholder="e.g. 15g"
                value={productDetails.specifications.weight}
                onChange={specChangeHandler}
              />
            </div>
          </div>

          <div className="ap-row">
            <div className="ap-field">
              <label>Stringing Material <span className="req">*</span></label>
              <select name="stringingMaterial" value={productDetails.specifications.stringingMaterial} onChange={specChangeHandler}>
                <option value="elastic cord">Elastic Cord</option>
                <option value="nylon thread">Nylon Thread</option>
                <option value="wire">Wire</option>
                <option value="leather cord">Leather Cord</option>
              </select>
            </div>
            <div className="ap-field">
              <label>Closure Type <span className="req">*</span></label>
              <select name="closureType" value={productDetails.specifications.closureType} onChange={specChangeHandler}>
                <option value="lobster">Lobster</option>
                <option value="clasp">Clasp</option>
                <option value="adjustable tie">Adjustable Tie</option>
              </select>
            </div>
          </div>
        </div>

        {/* ── CUSTOMIZATION ── */}
        <div className="ap-card">
          <h2 className="ap-card-title">Customization</h2>

          <div className="ap-checkbox-row">
            <input
              type="checkbox"
              id="customization"
              name="customization"
              checked={productDetails.customization}
              onChange={changeHandler}
            />
            <label htmlFor="customization">Allow Customization</label>
          </div>

          {productDetails.customization && (
            <div className="ap-field" style={{ marginTop: '16px' }}>
              <label>Color Options</label>
              <div className="ap-color-input">
                <input
                  type="text"
                  placeholder="e.g. Silver or #C0C0C0"
                  value={colorInput}
                  onChange={(e) => setColorInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addColor()}
                />
                <button type="button" className="ap-add-color-btn" onClick={addColor}>+ Add</button>
              </div>
              <div className="ap-color-tags">
                {productDetails.colorOptions.map((c) => (
                  <span key={c} className="ap-color-tag">
                    {c}
                    <button onClick={() => removeColor(c)}>×</button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── IMAGES ── */}
        <div className="ap-card">
          <h2 className="ap-card-title">Images <span className="req">*</span></h2>

          <label className="ap-upload-btn" htmlFor="image-upload">
            ↑ Upload Images (max 5)
          </label>
          <input
            id="image-upload"
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={imageHandler}
          />

          {images.length > 0 ? (
            <div className="ap-image-grid">
              {images.map((img, i) => (
                <div key={i} className="ap-image-item">
                  <img src={URL.createObjectURL(img)} alt={`preview-${i}`} />
                  <button className="ap-remove-img" onClick={() => removeImage(i)}>×</button>
                  {i === 0 && <span className="ap-main-badge">Main</span>}
                </div>
              ))}
            </div>
          ) : (
            <div className="ap-no-image">No images selected</div>
          )}
        </div>

      </div>

      {/* ── SUBMIT ── */}
      <div className="ap-submit-row">
        <button className="ap-submit-btn" onClick={Add_Product} disabled={loading}>
          {loading ? 'Adding Product...' : 'Add Product'}
        </button>
      </div>
    </div>
  );
};

export default AddProduct;