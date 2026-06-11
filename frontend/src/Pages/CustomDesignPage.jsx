// import React, { useRef, useEffect, useState } from 'react';
// import * as fabric from 'fabric';
// import './CustomDesignPage.css';
// import 'font-awesome/css/font-awesome.min.css';

// const CustomDesignPage = () => {
//   const canvasRef = useRef(null);
//   const [history, setHistory] = useState([]);
//   const [customDesigns, setCustomDesigns] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [isEraser, setIsEraser] = useState(false);
//   const [totalPrice, setTotalPrice] = useState(0);
//   const [priceMap, setPriceMap] = useState({});
//   const [activeTool, setActiveTool] = useState(null);
//   const [showColorPicker, setShowColorPicker] = useState(false);
//   const [openCategories, setOpenCategories] = useState({});


//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         // Fetch price details
//         const priceResponse = await fetch('http://localhost:4000/api/custom-designs/price-details');
//         if (!priceResponse.ok) throw new Error('Failed to fetch pricing details');
//         const priceData = await priceResponse.json();
//         setPriceMap(priceData);

//         // Fetch custom designs
//         const designsResponse = await fetch('http://localhost:4000/api/custom-designs');
//         if (!designsResponse.ok) throw new Error('Failed to fetch custom designs');
//         const designsData = await designsResponse.json();
//         console.log('DESIGNS API RESPONSE:', designsData);
        
//         const categorizedDesigns = designsData.reduce((acc, design) => {
//           const category = design.category[0] || 'Uncategorized';
//           if (!acc[category]) acc[category] = [];
//           acc[category].push(design);
//           return acc;
//         }, {});
        
//         setCustomDesigns(categorizedDesigns);
//       } catch (error) {
//         setError(error.message);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchData();

//     // Initialize canvas
//     if (fabric && fabric.Canvas && !canvasRef.current) {
//       const canvas = new fabric.Canvas('designCanvas', {
//         width: 1000,
//         height: 800,
//         backgroundColor: '#f8f9fa',
//         selectionColor: 'rgba(0, 123, 255, 0.3)',
//         selectionBorderColor: '#007bff',
//         selectionLineWidth: 2,
//       });
//       canvasRef.current = canvas;
//     }

//     return () => {
//       if (canvasRef.current) {
//         canvasRef.current.dispose();
//         canvasRef.current = null;
//       }
//     };
//   }, []);

//   const addCustomDesign = (imageUrl, left, top, designId) => {
//     const canvas = canvasRef.current;
//     if (!canvas) return;

//     const pricing = priceMap[designId] || { price: 0, priceMultiplier: 1 };
//     const itemCost = pricing.price * pricing.priceMultiplier;

//     const imgElement = new Image();
//     imgElement.crossOrigin = 'Anonymous';

//     imgElement.onload = function () {
//       const img = new fabric.Image(imgElement, {
//         left,
//         top,
//         width: 150,
//         height: 150,
//         opacity: 1,
//         shadow: new fabric.Shadow({
//           color: 'rgba(0,0,0,0.2)',
//           blur: 5,
//           offsetX: 3,
//           offsetY: 3
//         }),
//         cornerStyle: 'circle',
//         cornerColor: '#007bff',
//         cornerSize: 12,
//         transparentCorners: false
//       });

//       const canvasWidth = canvas.getWidth();
//       const canvasHeight = canvas.getHeight();
//       if (img.width > canvasWidth || img.height > canvasHeight) {
//         img.scaleToWidth(canvasWidth * 0.8);
//         img.scaleToHeight(canvasHeight * 0.8);
//       }

//       canvas.add(img);
//       canvas.setActiveObject(img);
//       canvas.renderAll();

//       const historyItem = { obj: img, designId, cost: itemCost };
//       setHistory((prev) => [...prev, historyItem]);
//       setTotalPrice((prev) => prev + itemCost);
//     };

//     imgElement.onerror = function (error) {
//       console.error('Error loading image:', error);
//       setError('Error loading image for design ID: ' + designId);
//     };

//     imgElement.src = imageUrl;
//   };

//   const handleSaveAsImage = () => {
//     const canvas = canvasRef.current;
//     if (!canvas) return;

//     const dataURL = canvas.toDataURL({ format: 'png', quality: 1.0 });
//     const link = document.createElement('a');
//     link.href = dataURL;
//     link.download = `custom-design-${new Date().toISOString().slice(0, 10)}.png`;
//     document.body.appendChild(link);
//     link.click();
//     document.body.removeChild(link);
//   };

//   const handlePlaceOrder = async () => {
//     const canvas = canvasRef.current;
//     if (!canvas || history.length === 0) {
//       alert('Please add designs to your canvas before placing an order.');
//       return;
//     }
  
//     const base64Image = canvas.toDataURL({ format: 'png', quality: 1 });
//     const fakeProductId = Math.floor(9000000 + Math.random() * 100000); // Reserved range
//     console.log("FAKE:" ,fakeProductId);
//     const customCartItem = {
//       productid: fakeProductId,
//       productName: `Custom Design - ${new Date().toLocaleDateString()}`,
//       new_price: totalPrice,
//       quantity: 1,
//       isInCart: true,
//       images: [base64Image],
//       custom: true // <- used to let backend skip Product check
//     };
  
//     try {
//       const response = await fetch('http://localhost:4000/api/cart/add', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//           Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
//         },
//         body: JSON.stringify(customCartItem),
//       });
  
//       const data = await response.json();
//       if (response.ok) {
//         alert('Custom item added to cart!');
//         canvas.clear();
//         setHistory([]);
//         setTotalPrice(0);
//       } else {
//         console.error('Add to cart error:', data);
//         alert(`Error: ${data.message}`);
//       }
//     } catch (err) {
//       console.error('Network error adding to cart:', err);
//       alert('Something went wrong. Please try again.');
//     }
//   };
  

//   const handleDragStart = (e, imageUrl, designId) => {
//     e.dataTransfer.setData('text/plain', imageUrl);
//     e.dataTransfer.setData('designId', designId);
//   };

//   const handleDrop = (e) => {
//     e.preventDefault();
//     const canvas = canvasRef.current;
//     if (!canvas) return;

//     const boundingRect = canvas.getElement().getBoundingClientRect();
//     let left = e.clientX - boundingRect.left;
//     let top = e.clientY - boundingRect.top;

//     const imageWidth = 150;
//     const imageHeight = 150;
//     const canvasWidth = canvas.getWidth();
//     const canvasHeight = canvas.getHeight();

//     if (left + imageWidth > canvasWidth) left = canvasWidth - imageWidth;
//     if (left < 0) left = 0;
//     if (top + imageHeight > canvasHeight) top = canvasHeight - imageHeight;
//     if (top < 0) top = 0;

//     const imageUrl = e.dataTransfer.getData('text/plain');
//     const designId = e.dataTransfer.getData('designId');
//     addCustomDesign(imageUrl, left, top, designId);
//   };

//   const handleDragOver = (e) => e.preventDefault();

//   const startErasing = () => {
//     const canvas = canvasRef.current;
//     setIsEraser(true);
//     setActiveTool('eraser');
//     canvas.isDrawingMode = false;

//     canvas.on('mouse:down', (e) => {
//       const obj = canvas.getActiveObject();
//       if (obj) {
//         const historyItem = history.find((item) => item.obj === obj);
//         if (historyItem) {
//           canvas.remove(obj);
//           setHistory((prev) => prev.filter((item) => item.obj !== obj));
//           setTotalPrice((prev) => prev - historyItem.cost);
//         }
//       }
//     });
//   };

//   const undo = () => {
//     const canvas = canvasRef.current;
//     const lastItem = history[history.length - 1];
//     if (lastItem) {
//       canvas.remove(lastItem.obj);
//       setHistory((prev) => prev.slice(0, -1));
//       setTotalPrice((prev) => prev - lastItem.cost);
//     }
//   };

//   const clearCanvas = () => {
//     const canvas = canvasRef.current;
//     if (window.confirm('Are you sure you want to clear the canvas?')) {
//       canvas.clear();
//       setHistory([]);
//       setTotalPrice(0);
//     }
//   };

//   const changeColor = (color) => {
//     const canvas = canvasRef.current;
//     const activeObject = canvas.getActiveObject();
//     if (activeObject) {
//       activeObject.set({ fill: color });
//       canvas.renderAll();
//     }
//     setShowColorPicker(false);
//   };

//   const toggleColorPicker = () => {
//     setShowColorPicker(!showColorPicker);
//     setActiveTool(showColorPicker ? null : 'color');
//   };

//   const toggleCategory = (category) => {
//   setOpenCategories((prev) => ({
//     ...prev,
//     [category]: !prev[category],
//   }));
// };

//   return (
//     <div className="design-studio-container">
//       <header className="design-header">
//         <h1>Custom Design Studio</h1>
//         <div className="design-summary">
//           <div className="summary-item">
//             <span className="summary-label">Items:</span>
//             <span className="summary-value">{history.length}</span>
//           </div>
//           <div className="summary-item">
//             <span className="summary-label">Total:</span>
//             <span className="summary-value">₹{totalPrice.toFixed(2)}</span>
//           </div>
//         </div>
//       </header>

//       <main className="design-workspace">
//         <aside className="design-toolbar">
//           <section className="tool-section">
//             <h3 className="section-title">Design Elements</h3>
//             {loading ? (
//               <div className="loading-state">
//                 <div className="loading-spinner"></div>
//                 <p>Loading designs...</p>
//               </div>
//             ) : error ? (
//               <div className="error-state">
//                 <i className="fa fa-exclamation-triangle"></i>
//                 <p>{error}</p>
//               </div>
//             ) : Object.keys(customDesigns).length === 0 ? (
//               <div className="empty-state">
//                 <p>No designs available</p>
//               </div>
//             ) : (
//               <div className="design-categories">
//                 {Object.keys(customDesigns).map((category) => (
//   <div key={category} className="design-category">
//     <h4 className="category-title" onClick={() => toggleCategory(category)}>
//       {category}
//       <span className="category-toggle">
//         {openCategories[category] ? '▲' : '▼'}
//       </span>
//     </h4>
//     {openCategories[category] && (
//       <div className="design-items-grid">
//         {customDesigns[category].map((design) => {
//           const pricing = priceMap[design._id] || { price: 0, priceMultiplier: 1 };
//           const itemCost = (pricing.price * pricing.priceMultiplier).toFixed(2);
//           return (
//             <div
//               key={design._id}
//               className="design-item"
//               draggable
//               onDragStart={(e) => handleDragStart(e, design.image, design._id)}
//             >
//               <img src={design.image} alt={design.name} className="design-thumbnail" />
//               <div className="design-meta">
//                 <span className="design-name">{design.name}</span>
//                 <span className="design-price">₹{itemCost}</span>
//               </div>
//             </div>
//           );
//         })}
//       </div>
//     )}
//   </div>
// ))}
//               </div>
//             )}
//           </section>

//           <section className="tool-section">
//             <h3 className="section-title">Design Tools</h3>
//             <div className="tool-grid">
//               <button 
//                 className={`tool-button ${activeTool === 'eraser' ? 'active' : ''}`}
//                 onClick={startErasing}
//                 title="Eraser Tool"
//               >
//                 <i className="fa fa-eraser"></i>
//                 <span>Eraser</span>
//               </button>
              
//               <button 
//                 className="tool-button" 
//                 onClick={undo}
//                 title="Undo Last Action"
//                 disabled={history.length === 0}
//               >
//                 <i className="fa fa-undo"></i>
//                 <span>Undo</span>
//               </button>
              
//               <button 
//                 className="tool-button" 
//                 onClick={clearCanvas}
//                 title="Clear Canvas"
//                 disabled={history.length === 0}
//               >
//                 <i className="fa fa-trash"></i>
//                 <span>Clear</span>
//               </button>
              
//               <div className="tool-button-wrapper">
//                 <button 
//                   className={`tool-button ${activeTool === 'color' ? 'active' : ''}`}
//                   onClick={toggleColorPicker}
//                   title="Change Color"
//                 >
//                   <i className="fa fa-tint"></i>
//                   <span>Color</span>
//                 </button>
//                 {showColorPicker && (
//                   <div className="color-picker-dropdown">
//                     <input 
//                       type="color" 
//                       onChange={(e) => changeColor(e.target.value)}
//                       onClick={(e) => e.stopPropagation()}
//                     />
//                   </div>
//                 )}
//               </div>
//             </div>
//           </section>
//         </aside>

//         <section 
//           className="canvas-area"
//           onDrop={handleDrop} 
//           onDragOver={handleDragOver}
//         >
//           <canvas id="designCanvas"></canvas>
//           <div className="canvas-controls">
//             <button 
//               className="save-button primary-button"
//               onClick={handleSaveAsImage}
//               disabled={history.length === 0}
//             >
//               <i className="fa fa-download"></i> Export Design
//             </button>
//             <button 
//               className="place-order-button primary-button"
//               onClick={handlePlaceOrder}
//               disabled={history.length === 0}
//             >
//               <i className="fa fa-shopping-cart"></i> Place Order
//             </button>
//           </div>
//         </section>
//       </main>
//     </div>
//   );
// };

// export default CustomDesignPage;

import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as fabric from 'fabric';
import './CustomDesignPage.css';
import 'font-awesome/css/font-awesome.min.css';

const CANVAS_W = 680;
const CANVAS_H = 480;

const JEWELRY_TYPES = [
  { id: 'bracelet',  label: 'Bracelet',  icon: '📿', desc: 'Design your own bracelet with beads, charms & closures' },
  { id: 'anklet',    label: 'Anklet',    icon: '🦶', desc: 'Create a beautiful anklet with your favourite elements' },
  { id: 'neckpiece', label: 'Neckpiece', icon: '💎', desc: 'Design a stunning neckpiece with pendants & beads' },
  { id: 'earrings',  label: 'Earrings',  icon: '✨', desc: 'Craft unique earrings with charms & decorative elements' },
];

/* ── Size guides per jewelry type ── */
const SIZE_GUIDES = {
  bracelet:  { label: 'Wrist size',  unit: 'cm', min: 13, max: 22, default: 16, tip: 'Measure around your wrist with a tape. Add 1–2 cm for comfort.' },
  anklet:    { label: 'Ankle size',  unit: 'cm', min: 19, max: 28, default: 23, tip: 'Measure around the narrowest part of your ankle.' },
  neckpiece: { label: 'Neck length', unit: 'cm', min: 35, max: 65, default: 45, tip: 'Choker ~35 cm · Princess ~45 cm · Matinee ~55 cm' },
  earrings:  { label: 'Drop length', unit: 'mm', min: 10, max: 80, default: 30, tip: 'Measured from the earring hook to the lowest point.' },
};

// const DELIVERY_DAYS = 7; // business days for custom orders

const DRAFT_KEY = 'jewelry_studio_draft';

/* ─────────────────────────────────────
   Helper: save / load draft
───────────────────────────────────── */
const saveDraft = (data) => {
  try { localStorage.setItem(DRAFT_KEY, JSON.stringify(data)); } catch (_) {}
};
const loadDraft = () => {
  try { return JSON.parse(localStorage.getItem(DRAFT_KEY)); } catch (_) { return null; }
};
const clearDraft = () => { try { localStorage.removeItem(DRAFT_KEY); } catch (_) {} };

/* ─────────────────────────────────────
   Helper: delivery date string
───────────────────────────────────── */
// const getDeliveryRange = () => {
//   const now = new Date();
//   const add = (d, days) => { const x = new Date(d); x.setDate(x.getDate() + days); return x; };
//   const fmt = (d) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
//   return `${fmt(add(now, DELIVERY_DAYS))} – ${fmt(add(now, DELIVERY_DAYS + 3))}`;
// };

/* ─────────────────────────────────────
   Main component
───────────────────────────────────── */
const CustomDesignPage = () => {
  const canvasRef          = useRef(null);
  const [selectedJewelry,  setSelectedJewelry]  = useState(null);
  const [setupComplete,    setSetupComplete]     = useState(false);
  const [selectedString,   setSelectedString]    = useState(null);
  const [selectedClosure,  setSelectedClosure]   = useState(null);
  const [history,          setHistory]           = useState([]);
  const [addedItems,       setAddedItems]        = useState([]);
  const [customDesigns,    setCustomDesigns]     = useState({});
  const [loading,          setLoading]           = useState(true);
  const [error,            setError]             = useState(null);
  const [totalPrice,       setTotalPrice]        = useState(0);
  const [priceMap,         setPriceMap]          = useState({});
  const [activeTool,       setActiveTool]        = useState(null);
  const [showColorPicker,  setShowColorPicker]   = useState(false);
  const [openCategories,   setOpenCategories]    = useState({});
  const [designMap,        setDesignMap]         = useState({});

  /* NEW state */
  const [jewelrySize,      setJewelrySize]       = useState(null);   // step 2 size
  const [giftMessage,      setGiftMessage]       = useState('');
  const [isGift,           setIsGift]            = useState(false);
  const [zoom,             setZoom]              = useState(1);
  const [previewMode,      setPreviewMode]       = useState(false);
  const [engravingText,    setEngravingText]     = useState('');
  const [engravingFont,    setEngravingFont]     = useState('Georgia');
  const [showDraftBanner,  setShowDraftBanner]   = useState(false);
  const [pendingDraft,     setPendingDraft]      = useState(null);
  const [showShareModal,   setShowShareModal]    = useState(false);
  const [shareUrl,         setShareUrl]          = useState('');
  const [uploadError,      setUploadError]       = useState('');

  /* ─── Fetch designs & prices ─── */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const priceRes  = await fetch('http://localhost:4000/api/custom-designs/price-details');
        if (!priceRes.ok) throw new Error('Failed to fetch pricing details');
        setPriceMap(await priceRes.json());

        const designRes = await fetch('http://localhost:4000/api/custom-designs');
        if (!designRes.ok) throw new Error('Failed to fetch custom designs');
        const designsData = await designRes.json();

        const dMap = {};
        designsData.forEach(d => { dMap[d._id] = d; });
        setDesignMap(dMap);

        const categorized = designsData.reduce((acc, design) => {
          const cat = design.category[0] || 'Uncategorized';
          if (!acc[cat]) acc[cat] = [];
          acc[cat].push(design);
          return acc;
        }, {});
        setCustomDesigns(categorized);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();

    /* Check for saved draft */
    const draft = loadDraft();
    if (draft) {
      setPendingDraft(draft);
      setShowDraftBanner(true);
    }
  }, []);

  /* ─── Draw template ─── */
  const drawJewelryTemplate = useCallback((canvas, type) => {
    const templateObjects = canvas.getObjects().filter(o => o._isTemplate);
    templateObjects.forEach(o => canvas.remove(o));
    const mkOpts = extra => ({ selectable: false, evented: false, _isTemplate: true, ...extra });

    if (type === 'bracelet' || type === 'anklet') {
      canvas.add(
        new fabric.Ellipse(mkOpts({
          rx: CANVAS_W * 0.38, ry: CANVAS_H * 0.18,
          left: CANVAS_W / 2, top: CANVAS_H / 2,
          originX: 'center', originY: 'center',
          fill: 'transparent', stroke: '#c9b99a',
          strokeWidth: 3, strokeDashArray: [8, 5],
        })),
        new fabric.Text(type === 'bracelet' ? '— Bracelet Canvas —' : '— Anklet Canvas —', mkOpts({
          left: CANVAS_W / 2, top: CANVAS_H * 0.82,
          originX: 'center', originY: 'center',
          fontSize: 13, fill: '#b0a090',
        }))
      );
    } else if (type === 'neckpiece') {
      canvas.add(
        new fabric.Path(
          `M ${CANVAS_W*0.15} ${CANVAS_H*0.25} Q ${CANVAS_W*0.5} ${CANVAS_H*0.72} ${CANVAS_W*0.85} ${CANVAS_H*0.25}`,
          mkOpts({ fill: 'transparent', stroke: '#c9b99a', strokeWidth: 3, strokeDashArray: [8, 5] })
        ),
        new fabric.Text('— Neckpiece Canvas —', mkOpts({
          left: CANVAS_W / 2, top: CANVAS_H * 0.88,
          originX: 'center', originY: 'center',
          fontSize: 13, fill: '#b0a090',
        }))
      );
    } else if (type === 'earrings') {
      [CANVAS_W * 0.3, CANVAS_W * 0.7].forEach(lx =>
        canvas.add(new fabric.Ellipse(mkOpts({
          rx: CANVAS_W * 0.1, ry: CANVAS_H * 0.22,
          left: lx, top: CANVAS_H * 0.45,
          originX: 'center', originY: 'center',
          fill: 'transparent', stroke: '#c9b99a',
          strokeWidth: 3, strokeDashArray: [6, 4],
        })))
      );
      canvas.add(new fabric.Text('— Earrings Canvas —', mkOpts({
        left: CANVAS_W / 2, top: CANVAS_H * 0.88,
        originX: 'center', originY: 'center',
        fontSize: 13, fill: '#b0a090',
      })));
    }
    canvas.renderAll();
  }, []);

  /* ─── Init canvas ─── */
  useEffect(() => {
    if (!selectedJewelry || !setupComplete) return;
    if (canvasRef.current) { canvasRef.current.dispose(); canvasRef.current = null; }

    const timer = setTimeout(() => {
      const canvasEl = document.getElementById('designCanvas');
      if (!canvasEl) return;
      canvasEl.width  = CANVAS_W;
      canvasEl.height = CANVAS_H;

      const canvas = new fabric.Canvas('designCanvas', {
        width: CANVAS_W, height: CANVAS_H,
        backgroundColor: '#ffffff',
        selectionColor: 'rgba(67,97,238,0.2)',
        selectionBorderColor: '#4361ee',
        selectionLineWidth: 2,
      });
      canvas.setWidth(CANVAS_W);
      canvas.setHeight(CANVAS_H);
      canvas.renderAll();
      canvasRef.current = canvas;

      setTimeout(() => drawJewelryTemplate(canvas, selectedJewelry), 60);
    }, 150);

    return () => {
      clearTimeout(timer);
      if (canvasRef.current) { canvasRef.current.dispose(); canvasRef.current = null; }
    };
  }, [selectedJewelry, setupComplete, drawJewelryTemplate]);

  /* ─── Auto-save draft every time history changes ─── */
  useEffect(() => {
    if (!setupComplete || !selectedJewelry) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const draftData = {
      selectedJewelry,
      selectedString,
      selectedClosure,
      jewelrySize,
      addedItems,
      totalPrice,
      canvasJSON: canvas.toJSON(),
      savedAt: new Date().toISOString(),
    };
    saveDraft(draftData);
  }, [history]); // eslint-disable-line

  /* ─── Restore draft ─── */
  const restoreDraft = () => {
    if (!pendingDraft) return;
    setSelectedJewelry(pendingDraft.selectedJewelry);
    setSelectedString(pendingDraft.selectedString);
    setSelectedClosure(pendingDraft.selectedClosure);
    setJewelrySize(pendingDraft.jewelrySize);
    setAddedItems(pendingDraft.addedItems || []);
    setTotalPrice(pendingDraft.totalPrice || 0);
    setShowDraftBanner(false);

    // Canvas will init via effect; we'll load JSON after init
    setTimeout(() => {
      const canvas = canvasRef.current;
      if (canvas && pendingDraft.canvasJSON) {
        canvas.loadFromJSON(pendingDraft.canvasJSON, () => {
          canvas.renderAll();
        });
      }
    }, 600);
    setSetupComplete(true);
  };

  /* ─── Add design to canvas ─── */
  const addCustomDesign = (imageUrl, left, top, designId) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pricing  = priceMap[designId] || { price: 0, priceMultiplier: 1 };
    const itemCost = pricing.price * pricing.priceMultiplier;
    const design   = designMap[designId];

    const imgEl = new Image();
    imgEl.crossOrigin = 'Anonymous';
    imgEl.onload = () => {
      const img = new fabric.Image(imgEl, {
        left, top,
        scaleX: 60 / imgEl.width,
        scaleY: 60 / imgEl.height,
        shadow: new fabric.Shadow({ color: 'rgba(0,0,0,0.15)', blur: 4, offsetX: 2, offsetY: 2 }),
        cornerStyle: 'circle', cornerColor: '#4361ee',
        cornerSize: 10, transparentCorners: false,
      });
      canvas.add(img);
      canvas.setActiveObject(img);
      canvas.renderAll();
      setHistory(prev => [...prev, { obj: img, designId, cost: itemCost }]);
      setTotalPrice(prev => prev + itemCost);
      setAddedItems(prev => {
        const existing = prev.find(i => i.designId === designId);
        if (existing) return prev.map(i =>
          i.designId === designId ? { ...i, qty: i.qty + 1, total: i.total + itemCost } : i
        );
        return [...prev, { designId, name: design?.name || 'Design', image: imageUrl, price: itemCost, qty: 1, total: itemCost }];
      });
    };
    imgEl.onerror = () => setError('Error loading image');
    imgEl.src = imageUrl;
  };

  /* ─── Upload custom photo charm ─── */
  const handlePhotoCharmUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadError('');
    if (!file.type.startsWith('image/')) { setUploadError('Please upload an image file (PNG, JPG).'); return; }
    if (file.size > 5 * 1024 * 1024) { setUploadError('Image must be under 5 MB.'); return; }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const imgEl = new Image();
      imgEl.onload = () => {
        const img = new fabric.Image(imgEl, {
          left: CANVAS_W / 2 - 30, top: CANVAS_H / 2 - 30,
          scaleX: 60 / imgEl.width, scaleY: 60 / imgEl.height,
          cornerStyle: 'circle', cornerColor: '#f72585',
          cornerSize: 10, transparentCorners: false,
        });
        canvas.add(img);
        canvas.setActiveObject(img);
        canvas.renderAll();
        const PHOTO_CHARM_PRICE = 150;
        const designId = `photo_charm_${Date.now()}`;
        setHistory(prev => [...prev, { obj: img, designId, cost: PHOTO_CHARM_PRICE }]);
        setTotalPrice(prev => prev + PHOTO_CHARM_PRICE);
        setAddedItems(prev => [...prev, {
          designId, name: 'Custom Photo Charm', image: ev.target.result,
          price: PHOTO_CHARM_PRICE, qty: 1, total: PHOTO_CHARM_PRICE,
        }]);
      };
      imgEl.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  /* ─── Add engraving text to canvas ─── */
  const addEngraving = () => {
    const canvas = canvasRef.current;
    if (!canvas || !engravingText.trim()) return;
    const ENGRAVING_PRICE = 50;
    const text = new fabric.IText(engravingText.trim(), {
      left: CANVAS_W / 2, top: CANVAS_H / 2,
      originX: 'center', originY: 'center',
      fontFamily: engravingFont,
      fontSize: 26,
      fill: '#7c6e5a',
      fontStyle: 'italic',
      shadow: new fabric.Shadow({ color: 'rgba(0,0,0,0.1)', blur: 2, offsetX: 1, offsetY: 1 }),
      cornerStyle: 'circle', cornerColor: '#f72585',
      cornerSize: 10, transparentCorners: false,
    });
    canvas.add(text);
    canvas.setActiveObject(text);
    canvas.renderAll();
    const designId = `engraving_${Date.now()}`;
    setHistory(prev => [...prev, { obj: text, designId, cost: ENGRAVING_PRICE }]);
    setTotalPrice(prev => prev + ENGRAVING_PRICE);
    setAddedItems(prev => [...prev, {
      designId, name: `Engraving: "${engravingText.trim()}"`,
      image: null, price: ENGRAVING_PRICE, qty: 1, total: ENGRAVING_PRICE,
    }]);
    setEngravingText('');
  };

  /* ─── Zoom ─── */
  const applyZoom = useCallback((newZoom) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const clamped = Math.min(3, Math.max(0.5, newZoom));
    canvas.setZoom(clamped);
    canvas.setWidth(CANVAS_W * clamped);
    canvas.setHeight(CANVAS_H * clamped);
    setZoom(clamped);
  }, []);

  /* ─── Preview mode ─── */
  const togglePreview = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const entering = !previewMode;
    canvas.getObjects().forEach(o => {
      if (o._isTemplate) {
        o.set({ opacity: entering ? 0 : 1 });
      }
    });
    if (entering) {
      canvas.discardActiveObject();
      canvas.selection = false;
      canvas.getObjects().forEach(o => { if (!o._isTemplate) o.set({ hasControls: false, hasBorders: false }); });
    } else {
      canvas.selection = true;
      canvas.getObjects().forEach(o => { if (!o._isTemplate) o.set({ hasControls: true, hasBorders: true }); });
    }
    canvas.renderAll();
    setPreviewMode(entering);
  };

  /* ─── Share design ─── */
  const handleShareDesign = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const json = JSON.stringify({
        jewelry: selectedJewelry,
        canvasJSON: canvas.toJSON(),
        items: addedItems,
        total: totalPrice,
        size: jewelrySize,
      });
      const encoded = btoa(encodeURIComponent(json));
      const url = `${window.location.origin}${window.location.pathname}?design=${encoded}`;
      setShareUrl(url);
      setShowShareModal(true);
    } catch {
      setShareUrl('');
      setShowShareModal(true);
    }
  };

  const copyShareUrl = () => {
    if (!shareUrl) return;
    navigator.clipboard.writeText(shareUrl).catch(() => {
      const el = document.createElement('textarea');
      el.value = shareUrl;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    });
  };

  /* ─── Drag & Drop ─── */
  const handleDragStart = (e, imageUrl, designId) => {
    e.dataTransfer.setData('text/plain', imageUrl);
    e.dataTransfer.setData('designId', designId);
  };
  const handleDrop = (e) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getElement().getBoundingClientRect();
    const left = Math.max(0, Math.min((e.clientX - rect.left) / zoom, CANVAS_W - 60));
    const top  = Math.max(0, Math.min((e.clientY - rect.top)  / zoom, CANVAS_H - 60));
    addCustomDesign(e.dataTransfer.getData('text/plain'), left, top, e.dataTransfer.getData('designId'));
  };
  const handleDragOver = (e) => e.preventDefault();

  /* ─── Tools ─── */
  const startErasing = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setActiveTool('eraser');
    canvas.off('mouse:down');
    canvas.on('mouse:down', () => {
      const obj = canvas.getActiveObject();
      if (!obj) return;
      setHistory(prev => {
        const item = prev.find(h => h.obj === obj);
        if (!item) return prev;
        canvas.remove(obj); canvas.renderAll();
        setTotalPrice(p => p - item.cost);
        setAddedItems(ai => ai.map(i => {
          if (i.designId !== item.designId) return i;
          if (i.qty <= 1) return null;
          return { ...i, qty: i.qty - 1, total: i.total - item.cost };
        }).filter(Boolean));
        return prev.filter(h => h.obj !== obj);
      });
    });
  };
  const stopErasing = () => {
    const canvas = canvasRef.current;
    if (canvas) canvas.off('mouse:down');
    setActiveTool(null);
  };
  const undo = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setHistory(prev => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      if (last.obj) { canvas.remove(last.obj); canvas.renderAll(); }
      setTotalPrice(p => p - last.cost);
      setAddedItems(ai => ai.map(i => {
        if (i.designId !== last.designId) return i;
        if (i.qty <= 1) return null;
        return { ...i, qty: i.qty - 1, total: i.total - last.cost };
      }).filter(Boolean));
      return prev.slice(0, -1);
    });
  };
  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !window.confirm('Clear the canvas?')) return;
    canvas.clear();
    canvas.backgroundColor = '#ffffff';
    drawJewelryTemplate(canvas, selectedJewelry);
    const baseItems = [];
    if (selectedString) baseItems.push({ designId: selectedString._id, name: selectedString.name, image: selectedString.image, price: selectedString.cost, qty: 1, total: selectedString.cost });
    if (selectedClosure && selectedClosure !== 'none') baseItems.push({ designId: selectedClosure._id, name: selectedClosure.name, image: selectedClosure.image, price: selectedClosure.cost, qty: 1, total: selectedClosure.cost });
    setAddedItems(baseItems);
    setTotalPrice(baseItems.reduce((s, i) => s + i.total, 0));
    setHistory(baseItems.map(i => ({ designId: i.designId, cost: i.price, obj: null })));
    setZoom(1);
    applyZoom(1);
  };
  const changeColor = (color) => {
    const canvas = canvasRef.current;
    const obj = canvas?.getActiveObject();
    if (obj) { obj.set({ fill: color }); canvas.renderAll(); }
    setShowColorPicker(false); setActiveTool(null);
  };
  const handleSaveAsImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Temporarily reset zoom to export at full resolution
    const currentZoom = canvas.getZoom();
    canvas.setZoom(1);
    canvas.setWidth(CANVAS_W); canvas.setHeight(CANVAS_H);
    const dataURL = canvas.toDataURL({ format: 'png', quality: 1.0 });
    canvas.setZoom(currentZoom);
    canvas.setWidth(CANVAS_W * currentZoom); canvas.setHeight(CANVAS_H * currentZoom);
    const link = document.createElement('a');
    link.href = dataURL;
    link.download = `custom-${selectedJewelry}-${new Date().toISOString().slice(0, 10)}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  const handlePlaceOrder = async () => {
  const token = localStorage.getItem('auth_token');
if (!token) {
  alert('Please log in to submit your design.');
  return;
}
  const canvas = canvasRef.current;
  if (!canvas || addedItems.length === 0) {
    alert('Please add elements to the canvas first.');
    return;
  }

  const currentZoom = canvas.getZoom();
  canvas.setZoom(1);
  canvas.setWidth(CANVAS_W);
  canvas.setHeight(CANVAS_H);
  const base64Image = canvas.toDataURL({ format: 'png', quality: 1 });
  canvas.setZoom(currentZoom);
  canvas.setWidth(CANVAS_W * currentZoom);
  canvas.setHeight(CANVAS_H * currentZoom);

  try {
    const res = await fetch('http://localhost:4000/api/custom-design-orders/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
      },
      body: JSON.stringify({
        jewelryType: selectedJewelry,
        canvasImage: base64Image,
        items: addedItems,
        stringName: selectedString?.name,
        closureName: selectedClosure !== 'none' ? selectedClosure?.name : null,
        size: jewelrySize,
        sizeUnit: sizeGuide?.unit,
        originalPrice: totalPrice,
        designName: `Custom ${jewelryLabel} - ${new Date().toLocaleDateString()}`,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      alert('✅ Design submitted for approval!\nCheck My Designs in your profile to track status.');
      canvas.clear();
      canvas.backgroundColor = '#ffffff';
      drawJewelryTemplate(canvas, selectedJewelry);
      setHistory([]);
      setAddedItems([]);
      setTotalPrice(0);
    } else {
      alert(`Error: ${data.message}`);
    }
  } catch (err) {
    alert('Something went wrong: ' + err.message);
  }
};
  const removeItemFromPanel = (designId) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const toRemove = history.filter(h => h.designId === designId && h.obj);
    toRemove.forEach(h => canvas.remove(h.obj));
    canvas.renderAll();
    const removedCost = toRemove.reduce((s, h) => s + h.cost, 0);
    setHistory(prev => prev.filter(h => h.designId !== designId));
    setTotalPrice(prev => prev - removedCost);
    setAddedItems(prev => prev.filter(i => i.designId !== designId));
  };
  const handleBackToSelection = () => {
    if (history.filter(h => h.obj).length > 0 && !window.confirm('Going back will clear your design. Continue?')) return;
    if (canvasRef.current) { canvasRef.current.dispose(); canvasRef.current = null; }
    setSelectedJewelry(null); setSetupComplete(false); setSelectedString(null);
    setSelectedClosure(null); setJewelrySize(null); setHistory([]);
    setAddedItems([]); setTotalPrice(0); setActiveTool(null); setZoom(1);
  };
  const handleBackToSetup = () => {
    if (history.filter(h => h.obj).length > 0 && !window.confirm('Going back will clear your canvas. Continue?')) return;
    if (canvasRef.current) { canvasRef.current.dispose(); canvasRef.current = null; }
    setSetupComplete(false); setSelectedString(null); setSelectedClosure(null);
    setHistory([]); setAddedItems([]); setTotalPrice(0); setActiveTool(null); setZoom(1);
  };
  const toggleCategory = (cat) => setOpenCategories(prev => ({ ...prev, [cat]: !prev[cat] }));

  /* ════════════════════════════════════════
     STEP 1 — Jewelry type selection
  ════════════════════════════════════════ */
  if (!selectedJewelry) {
    return (
      <div className="jewelry-selection-screen">
        {/* Draft restore banner */}
        {showDraftBanner && pendingDraft && (
          <div className="draft-banner">
            <span>🎨 You have an unsaved design from {new Date(pendingDraft.savedAt).toLocaleDateString()}</span>
            <div className="draft-banner-actions">
              <button className="draft-restore-btn" onClick={() => {
                setSelectedJewelry(pendingDraft.selectedJewelry);
                setShowDraftBanner(false);
                restoreDraft();
              }}>Continue designing →</button>
              <button className="draft-discard-btn" onClick={() => { clearDraft(); setShowDraftBanner(false); }}>Discard</button>
            </div>
          </div>
        )}
        <div className="selection-header">
          <h1>✦ Custom Design Studio</h1>
          <p>What would you like to customize today?</p>
        </div>
        <div className="jewelry-type-grid">
          {JEWELRY_TYPES.map(type => (
            <div key={type.id} className="jewelry-type-card" onClick={() => setSelectedJewelry(type.id)}>
              <div className="jewelry-icon">{type.icon}</div>
              <h3>{type.label}</h3>
              <p>{type.desc}</p>
              <button className="select-btn">Start Designing →</button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const jewelryLabel = JEWELRY_TYPES.find(t => t.id === selectedJewelry)?.label;
  const sizeGuide    = SIZE_GUIDES[selectedJewelry];

  /* ════════════════════════════════════════
     STEP 2 — String, Closure & Size setup
  ════════════════════════════════════════ */
  if (!setupComplete) {
    const stringOptions  = loading ? [] : (customDesigns['Strings']  || []);
    const closureOptions = loading ? [] : (customDesigns['Closures'] || []);

    return (
      <div className="setup-selection-screen">
        <div className="setup-header">
          <button className="back-btn" onClick={() => setSelectedJewelry(null)}>← Back</button>
          <h2>✦ Setup Your {jewelryLabel}</h2>
          <p>Choose your base string, closure and size before designing</p>
        </div>

        <div className="setup-body">
          {/* STRING */}
          <div className="setup-section">
            <h3 className="setup-section-title">
              <span className="step-badge">1</span>
              Select a String <span className="required-tag">Required</span>
            </h3>
            {loading ? (
              <div className="loading-state"><div className="loading-spinner"/><p>Loading...</p></div>
            ) : stringOptions.length === 0 ? (
              <div className="empty-state">No strings available</div>
            ) : (
              <div className="setup-items-grid">
                {stringOptions.map(item => {
                  const pricing = priceMap[item._id] || { price: 0, priceMultiplier: 1 };
                  const cost = (pricing.price * pricing.priceMultiplier).toFixed(2);
                  return (
                    <div key={item._id}
                      className={`setup-item-card ${selectedString?._id === item._id ? 'selected' : ''}`}
                      onClick={() => setSelectedString({ ...item, cost: parseFloat(cost) })}>
                      <img src={item.image} alt={item.name} className="setup-item-img"/>
                      <div className="setup-item-name">{item.name}</div>
                      <div className="setup-item-price">₹{cost}</div>
                      {selectedString?._id === item._id && <div className="selected-check">✓</div>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* CLOSURE */}
          <div className="setup-section">
            <h3 className="setup-section-title">
              <span className="step-badge">2</span>
              Select a Closure <span className="optional-tag">Optional</span>
            </h3>
            {loading ? (
              <div className="loading-state"><div className="loading-spinner"/><p>Loading...</p></div>
            ) : (
              <div className="setup-items-grid">
                <div className={`setup-item-card no-closure-card ${selectedClosure === 'none' ? 'selected' : ''}`}
                  onClick={() => setSelectedClosure('none')}>
                  <div className="no-closure-icon">✕</div>
                  <div className="setup-item-name">No Closure</div>
                  <div className="setup-item-price">Free</div>
                  {selectedClosure === 'none' && <div className="selected-check">✓</div>}
                </div>
                {closureOptions.map(item => {
                  const pricing = priceMap[item._id] || { price: 0, priceMultiplier: 1 };
                  const cost = (pricing.price * pricing.priceMultiplier).toFixed(2);
                  return (
                    <div key={item._id}
                      className={`setup-item-card ${selectedClosure?._id === item._id ? 'selected' : ''}`}
                      onClick={() => setSelectedClosure({ ...item, cost: parseFloat(cost) })}>
                      <img src={item.image} alt={item.name} className="setup-item-img"/>
                      <div className="setup-item-name">{item.name}</div>
                      <div className="setup-item-price">₹{cost}</div>
                      {selectedClosure?._id === item._id && <div className="selected-check">✓</div>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── NEW: SIZE SELECTOR ── */}
          <div className="setup-section">
            <h3 className="setup-section-title">
              <span className="step-badge">3</span>
              {sizeGuide.label} <span className="required-tag">Required</span>
            </h3>
            <div className="size-selector-block">
              <div className="size-tip">📏 {sizeGuide.tip}</div>
              <div className="size-input-row">
                <input
                  type="number"
                  className="size-input"
                  min={sizeGuide.min}
                  max={sizeGuide.max}
                  step="0.5"
                  placeholder={`e.g. ${sizeGuide.default}`}
                  value={jewelrySize || ''}
                  onChange={e => setJewelrySize(e.target.value ? parseFloat(e.target.value) : null)}
                />
                <span className="size-unit">{sizeGuide.unit}</span>
              </div>
              <div className="size-range-hint">Standard range: {sizeGuide.min}–{sizeGuide.max} {sizeGuide.unit}</div>
              {/* Quick-pick common sizes */}
              <div className="size-quick-picks">
                {[sizeGuide.min, sizeGuide.default, sizeGuide.max].map(s => (
                  <button key={s} className={`size-quick-btn ${jewelrySize === s ? 'active' : ''}`}
                    onClick={() => setJewelrySize(s)}>
                    {s} {sizeGuide.unit}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="setup-footer">
          <div className="setup-summary">
            {selectedString && <span className="setup-summary-tag">🧵 {selectedString.name} — ₹{selectedString.cost.toFixed(2)}</span>}
            {selectedClosure && selectedClosure !== 'none' && <span className="setup-summary-tag">🔗 {selectedClosure.name} — ₹{selectedClosure.cost.toFixed(2)}</span>}
            {selectedClosure === 'none' && <span className="setup-summary-tag muted">No closure</span>}
            {jewelrySize && <span className="setup-summary-tag">📏 {jewelrySize} {sizeGuide.unit}</span>}
          </div>
          <button
            className="primary-button start-design-btn"
            disabled={!selectedString || !selectedClosure || !jewelrySize}
            onClick={() => {
              const baseItems = [{ designId: selectedString._id, name: selectedString.name, image: selectedString.image, price: selectedString.cost, qty: 1, total: selectedString.cost }];
              if (selectedClosure !== 'none') baseItems.push({ designId: selectedClosure._id, name: selectedClosure.name, image: selectedClosure.image, price: selectedClosure.cost, qty: 1, total: selectedClosure.cost });
              setAddedItems(baseItems);
              setTotalPrice(baseItems.reduce((s, i) => s + i.total, 0));
              setHistory(baseItems.map(i => ({ designId: i.designId, cost: i.price, obj: null })));
              setSetupComplete(true);
            }}>
            ✦ Start Designing →
          </button>
        </div>
      </div>
    );
  }

  /* ════════════════════════════════════════
     STEP 3 — Design Studio
  ════════════════════════════════════════ */
  const draggedCount = history.filter(h => h.obj !== null).length;

  return (
    <div className="design-studio-container">
      {/* Share modal */}
      {showShareModal && (
        <div className="modal-overlay" onClick={() => setShowShareModal(false)}>
          <div className="share-modal" onClick={e => e.stopPropagation()}>
            <h3>📤 Share Your Design</h3>
            <p>Send this link to a friend to show them your design!</p>
            {shareUrl ? (
              <>
                <div className="share-url-box">{shareUrl.slice(0, 60)}...</div>
                <button className="primary-button" onClick={copyShareUrl}>📋 Copy Link</button>
              </>
            ) : (
              <p className="muted-text">Could not generate share link. Try saving and reloading.</p>
            )}
            <button className="back-btn" style={{marginTop:'0.75rem'}} onClick={() => setShowShareModal(false)}>Close</button>
          </div>
        </div>
      )}

      <header className="design-header">
        <div className="header-left">
          <button className="back-btn" onClick={handleBackToSelection}>← Jewelry</button>
          <button className="back-btn" onClick={handleBackToSetup}>← Setup</button>
          <h1>✦ Designing: <span className="jewelry-type-label">{jewelryLabel}</span></h1>
          {jewelrySize && sizeGuide && (
            <span className="header-size-badge">📏 {jewelrySize} {sizeGuide.unit}</span>
          )}
        </div>
        <div className="design-summary">
          <div className="summary-item">
            <span className="summary-label">Items:</span>
            <span className="summary-value">{history.length}</span>
          </div>
          <div className="summary-item">
            <span className="summary-label">Total:</span>
            <span className="summary-value">₹{totalPrice.toFixed(2)}</span>
          </div>
          
        </div>
      </header>

      <main className="design-workspace">
        {/* ── Left panel ── */}
        <aside className="design-toolbar">
          <div className="how-to-use">
            <h4>📖 How to Use</h4>
            <ol>
              <li><strong>Click</strong> a category to expand</li>
              <li><strong>Drag</strong> element onto the canvas</li>
              <li><strong>Select</strong> to move or resize</li>
              <li><strong>Tools</strong> to edit or remove</li>
              <li><strong>Place Order</strong> when done!</li>
            </ol>
          </div>

          {/* ── NEW: Engraving ── */}
          <section className="tool-section">
            <h3 className="section-title">✍️ Name / Engraving</h3>
            <div className="engraving-block">
              <input
                type="text"
                className="engraving-input"
                placeholder="Type a name or word..."
                maxLength={20}
                value={engravingText}
                onChange={e => setEngravingText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addEngraving()}
              />
              <select className="engraving-font-select" value={engravingFont} onChange={e => setEngravingFont(e.target.value)}>
                <option value="Georgia">Georgia (Serif)</option>
                <option value="'Dancing Script', cursive">Script</option>
                <option value="'Courier New', monospace">Courier (Mono)</option>
                <option value="Arial">Arial (Sans)</option>
              </select>
              <button className="engraving-add-btn" onClick={addEngraving} disabled={!engravingText.trim()}>
                + Add to canvas <span className="price-chip">+₹50</span>
              </button>
            </div>
          </section>

          {/* ── NEW: Photo charm upload ── */}
          <section className="tool-section">
            <h3 className="section-title">📸 Custom Photo Charm</h3>
            <div className="photo-charm-block">
              <p className="photo-charm-hint">Upload your own photo (pet, baby, memory) as a charm</p>
              {uploadError && <div className="upload-error">{uploadError}</div>}
              <label className="photo-upload-label">
                <i className="fa fa-upload"/> Choose Photo
                <span className="price-chip">+₹150</span>
                <input type="file" accept="image/*" onChange={handlePhotoCharmUpload} hidden/>
              </label>
            </div>
          </section>

          {/* Design elements */}
          <section className="tool-section">
            <h3 className="section-title">Design Elements</h3>
            {loading ? (
              <div className="loading-state"><div className="loading-spinner"/><p>Loading...</p></div>
            ) : error ? (
              <div className="error-state"><i className="fa fa-exclamation-triangle"/><p>{error}</p></div>
            ) : Object.keys(customDesigns).length === 0 ? (
              <div className="empty-state"><p>No designs available</p></div>
            ) : (
              <div className="design-categories">
                {Object.keys(customDesigns).filter(cat => cat !== 'Strings' && cat !== 'Closures').map(category => (
                  <div key={category} className="design-category">
                    <h4 className="category-title" onClick={() => toggleCategory(category)}>
                      {category}
                      <span className="category-toggle">{openCategories[category] ? '▲' : '▼'}</span>
                    </h4>
                    {openCategories[category] && (
                      <div className="design-items-grid">
                        {customDesigns[category].map(design => {
                          const pricing  = priceMap[design._id] || { price: 0, priceMultiplier: 1 };
                          const itemCost = (pricing.price * pricing.priceMultiplier).toFixed(2);
                          return (
                            <div key={design._id} className="design-item" draggable
                              onDragStart={e => handleDragStart(e, design.image, design._id)}
                              title={`Drag to canvas — ₹${itemCost}`}>
                              <img src={design.image} alt={design.name} className="design-thumbnail"/>
                              <div className="design-meta">
                                <span className="design-name">{design.name}</span>
                                <span className="design-price">₹{itemCost}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Design Tools */}
          <section className="tool-section">
            <h3 className="section-title">Design Tools</h3>
            <div className="tool-grid">
              <button className={`tool-button ${activeTool === 'eraser' ? 'active' : ''}`}
                onClick={activeTool === 'eraser' ? stopErasing : startErasing}>
                <i className="fa fa-eraser"/><span>{activeTool === 'eraser' ? 'Done' : 'Eraser'}</span>
              </button>
              <button className="tool-button" onClick={undo} disabled={history.length === 0}>
                <i className="fa fa-undo"/><span>Undo</span>
              </button>
              <button className="tool-button" onClick={clearCanvas} disabled={addedItems.length === 0}>
                <i className="fa fa-trash"/><span>Clear</span>
              </button>
              <div className="tool-button-wrapper">
  <button
    className={`tool-button ${activeTool === 'color' ? 'active' : ''}`}
    onClick={() => { setShowColorPicker(p => !p); setActiveTool(prev => prev === 'color' ? null : 'color'); }}>
    <i className="fa fa-tint"/><span>Color</span>
  </button>
  {showColorPicker && (
    <div className="color-picker-dropdown" onClick={e => e.stopPropagation()}>
      <p style={{fontSize:'0.7rem', color:'#6c757d', marginBottom:'4px'}}>
        Select element first, then pick color
      </p>
      <input
        type="color"
        defaultValue="#ff0000"
        onChange={(e) => {
          const canvas = canvasRef.current;
          if (!canvas) return;
          const activeObject = canvas.getActiveObject();
          if (activeObject) {
            activeObject.set({ fill: e.target.value });
            canvas.renderAll();
          }
        }}
        style={{ width: '100%', height: '44px', cursor: 'pointer', border: 'none', borderRadius: '6px' }}
      />
    </div>
  )}
</div>
              {/* NEW: Preview */}
              <button className={`tool-button ${previewMode ? 'active' : ''}`} onClick={togglePreview}>
                <i className="fa fa-eye"/><span>{previewMode ? 'Edit' : 'Preview'}</span>
              </button>
              {/* NEW: Share */}
              <button className="tool-button" onClick={handleShareDesign} disabled={addedItems.length === 0}>
                <i className="fa fa-share-alt"/><span>Share</span>
              </button>
            </div>

            {/* NEW: Zoom controls */}
            <div className="zoom-controls">
              <span className="zoom-label">Zoom</span>
              <button className="zoom-btn" onClick={() => applyZoom(zoom - 0.25)} disabled={zoom <= 0.5}>−</button>
              <span className="zoom-value">{Math.round(zoom * 100)}%</span>
              <button className="zoom-btn" onClick={() => applyZoom(zoom + 0.25)} disabled={zoom >= 3}>+</button>
              <button className="zoom-reset-btn" onClick={() => applyZoom(1)}>Reset</button>
            </div>
          </section>
        </aside>

        {/* ── Canvas area ── */}
        <section className="canvas-area" onDrop={handleDrop} onDragOver={handleDragOver}>
          {draggedCount === 0 && (
            <div className="canvas-drop-hint">
              <span>🎨</span>
              <p>Drag elements from the left panel onto the canvas</p>
            </div>
          )}
          {previewMode && (
            <div className="preview-mode-badge">👁 Preview Mode — click Edit to resume designing</div>
          )}
          <div className="canvas-wrapper">
            <canvas id="designCanvas"/>
          </div>
          <div className="canvas-controls">
            <div className="canvas-info">
              {draggedCount > 0
                ? `${history.length} element${history.length !== 1 ? 's' : ''} placed`
                : 'Canvas is empty — drag elements to start'}
            </div>
            <div className="canvas-buttons">
              <button className="primary-button save-button" onClick={handleSaveAsImage} disabled={addedItems.length === 0}>
  <i className="fa fa-download"/> Export PNG
</button>
<button className="primary-button place-order-button" onClick={handlePlaceOrder} disabled={addedItems.length === 0}>
  <i className="fa fa-paper-plane"/> Submit for Approval
</button>
            </div>
          </div>
        </section>

        {/* ── Right preview panel ── */}
        <aside className="design-preview-panel">
          <h3 className="preview-title">🛒 Your Design</h3>
          <div className="preview-jewelry-type">
            <span>{JEWELRY_TYPES.find(t => t.id === selectedJewelry)?.icon}</span>
            <span>{jewelryLabel}</span>
            {jewelrySize && sizeGuide && <span className="preview-size-tag">{jewelrySize} {sizeGuide.unit}</span>}
          </div>

          {addedItems.length === 0 ? (
            <div className="preview-empty">
              <p>No elements added yet.</p>
              <p>Drag items from the left panel!</p>
            </div>
          ) : (
            <>
              <div className="preview-items">
                {addedItems.map(item => (
                  <div key={item.designId} className="preview-item">
                    {item.image
                      ? <img src={item.image} alt={item.name} className="preview-item-img"/>
                      : <div className="preview-item-icon">✍️</div>
                    }
                    <div className="preview-item-info">
                      <span className="preview-item-name">{item.name}</span>
                      <span className="preview-item-price">₹{item.price.toFixed(2)} × {item.qty}</span>
                      <span className="preview-item-total">= ₹{item.total.toFixed(2)}</span>
                    </div>
                    <button className="preview-item-remove" onClick={() => removeItemFromPanel(item.designId)} title="Remove">✕</button>
                  </div>
                ))}
              </div>

              {/* ── Price breakdown ── */}
              <div className="price-breakdown">
                <div className="price-breakdown-title">Price breakdown</div>
                {addedItems.map(item => (
                  <div key={item.designId} className="price-breakdown-row">
                    <span>{item.name} {item.qty > 1 ? `×${item.qty}` : ''}</span>
                    <span>₹{item.total.toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="preview-total">
                <span>Total</span>
                <span className="preview-total-price">₹{totalPrice.toFixed(2)}</span>
              </div>

              <button className="primary-button place-order-button preview-order-btn"
  onClick={handlePlaceOrder} disabled={addedItems.length === 0}>
  <i className="fa fa-paper-plane"/> Submit for Approval
</button>
            </>
          )}
        </aside>
      </main>
    </div>
  );
};

export default CustomDesignPage;