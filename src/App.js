// test update)
import './index.css';
import React, { useState, useEffect } from 'react';
import { initializeApp } from "firebase/app";
import { getDatabase, ref, onValue, push, remove, update } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyC7u7-chtB8c44fHh36GsvjkbMFZcFaUns",
  authDomain: "beautyglowpos.firebaseapp.com",
  databaseURL: "https://beautyglowpos-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "beautyglowpos",
  storageBucket: "beautyglowpos.firebasestorage.app",
  messagingSenderId: "380775430447",
  appId: "1:380775430447:web:5153d7072035572f2849da",
  measurementId: "G-Y7R7X4SX08"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export default function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]); 
  const [selectedCat, setSelectedCat] = useState("All");
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({ name: "", phone: "", address: "" });

  const [newProductName, setNewProductName] = useState("");
  const [newProductPrice, setNewProductPrice] = useState("");
  const [newProductStock, setNewProductStock] = useState("");
  const [newProductCat, setNewProductCat] = useState("General");
  const [newProductImage, setNewProductImage] = useState("");
  const [newCatInput, setNewCatInput] = useState("");

  const TELEGRAM_BOT_TOKEN = "8328942310:AAHZlzz0xc6yQUnsmvb4Naz9Xquclywhpdo";
  const TELEGRAM_CHAT_ID = "5424820382"; 

  useEffect(() => {
    onValue(ref(db, 'products'), (snapshot) => {
      const data = snapshot.val();
      if (data) setProducts(Object.entries(data).map(([id, val]) => ({ ...val, firebaseId: id })));
      else setProducts([]);
    });
    onValue(ref(db, 'categories'), (snapshot) => {
      const data = snapshot.val();
      if (data) setCategories(Object.entries(data).map(([id, name]) => ({ id, name })));
      else setCategories([]);
    });
  }, []);

  const handleAddProduct = (e) => {
    e.preventDefault();
    if (!newProductName || !newProductPrice) return alert("အချက်အလက်ဖြည့်ပါ");
    push(ref(db, 'products'), {
      name: newProductName,
      price: Number(newProductPrice),
      stock: Number(newProductStock) || 0,
      category: newProductCat,
      image: newProductImage || "https://via.placeholder.com/150"
    });
    setNewProductName(""); setNewProductPrice(""); setNewProductStock("");
  };

  const handleAddCategory = () => {
    if (!newCatInput) return;
    push(ref(db, 'categories'), newCatInput);
    setNewCatInput("");
  };

  const handleDeleteCategory = (id, name) => {
    if (window.confirm(`"${name}" Category ကို ဖျက်မလား?`)) remove(ref(db, `categories/${id}`));
  };

  const handleFinalCheckout = async () => {
    if (!customerInfo.name || !customerInfo.phone) return alert("အမည်နှင့် ဖုန်းဖြည့်ပါ");
    let message = `🛍️ *New Order: Beauty Glow*\n👤 Name: ${customerInfo.name}\n📞 Phone: ${customerInfo.phone}\n📍 Address: ${customerInfo.address}\n\n🛒 *Items:*\n`;
    cart.forEach((item, i) => message += `${i+1}. ${item.name} (${item.qty} pcs)\n`);
    message += `\n💰 Total: ${cart.reduce((s,i)=>s+(i.price*i.qty),0).toLocaleString()} Ks`;
    
    try {
      await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text: message, parse_mode: "Markdown" })
      });
      cart.forEach(item => update(ref(db, `products/${item.firebaseId}`), { stock: item.stock - item.qty }));
      setCart([]); setShowCheckoutModal(false);
      alert("Order အောင်မြင်ပါသည်။");
    } catch (e) { alert("Error!"); }
  };

  return (
    <div className="flex h-screen bg-[#0f172a] text-white font-sans overflow-hidden">
      {/* Product List Section */}
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-black text-pink-500 italic uppercase">BEAUTY GLOW</h1>
          <button onClick={() => isAdminMode ? setIsAdminMode(false) : setShowAdminLogin(true)} className="text-[10px] bg-[#1e293b] px-4 py-2 rounded-xl border border-gray-700 font-bold">
            {isAdminMode ? "Logout Admin" : "Admin Panel"}
          </button>
        </div>

        {isAdminMode && (
          <div className="bg-[#1e293b] p-6 rounded-3xl border border-pink-500/20 mb-8 space-y-6">
            <h2 className="text-pink-400 font-bold text-xs uppercase tracking-widest">Settings</h2>
            
            <div className="flex gap-2 border-b border-gray-700 pb-4 flex-wrap">
              <input placeholder="New Category" className="bg-[#0f172a] p-2 rounded-lg text-xs border border-gray-700 outline-none w-40" value={newCatInput} onChange={e=>setNewCatInput(e.target.value)} />
              <button onClick={handleAddCategory} className="bg-green-600 px-4 py-2 rounded-lg text-xs font-bold">ADD</button>
              <div className="flex gap-2">
                {categories.map(c => (
                  <span key={c.id} className="bg-gray-800 px-2 py-1 rounded text-[10px] flex items-center gap-2">
                    {c.name} <button onClick={()=>handleDeleteCategory(c.id, c.name)} className="text-red-500 font-bold">✕</button>
                  </span>
                ))}
              </div>
            </div>

            <form onSubmit={handleAddProduct} className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
              <input placeholder="Name" className="bg-[#0f172a] p-2 rounded-xl text-xs border border-gray-700" value={newProductName} onChange={e=>setNewProductName(e.target.value)} />
              <input placeholder="Price" type="number" className="bg-[#0f172a] p-2 rounded-xl text-xs border border-gray-700" value={newProductPrice} onChange={e=>setNewProductPrice(e.target.value)} />
              <input placeholder="Stock" type="number" className="bg-[#0f172a] p-2 rounded-xl text-xs border border-gray-700" value={newProductStock} onChange={e=>setNewProductStock(e.target.value)} />
              <select className="bg-[#0f172a] p-2 rounded-xl text-xs border border-gray-700" value={newProductCat} onChange={e=>setNewProductCat(e.target.value)}>
                {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
              <input type="file" className="text-[10px] self-center" onChange={e => {
                const r = new FileReader(); r.onload = () => setNewProductImage(r.result); r.readAsDataURL(e.target.files[0]);
              }} />
              <button className="bg-blue-600 rounded-xl text-xs font-bold py-2">SAVE</button>
            </form>
          </div>
        )}

        <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
          <button onClick={() => setSelectedCat("All")} className={`px-5 py-2 rounded-full text-xs font-bold whitespace-nowrap ${selectedCat === "All" ? 'bg-pink-600' : 'bg-[#1e293b]'}`}>All</button>
          {categories.map(cat => (
            <button key={cat.id} onClick={() => setSelectedCat(cat.name)} className={`px-5 py-2 rounded-full text-xs font-bold whitespace-nowrap ${selectedCat === cat.name ? 'bg-pink-600' : 'bg-[#1e293b]'}`}>{cat.name}</button>
          ))}
        </div>

        <input type="text" placeholder="🔍 Search products..." className="w-full bg-[#1e293b] p-4 rounded-2xl mb-6 border border-gray-800 outline-none focus:border-pink-500 transition-all" onChange={e=>setSearch(e.target.value)} />

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.filter(p => (selectedCat === "All" || p.category === selectedCat) && p.name.toLowerCase().includes(search.toLowerCase())).map(p => (
            <div key={p.firebaseId} className="relative bg-[#1e293b] p-3 rounded-3xl border border-gray-800 group transition-all">
              {isAdminMode && (
                <div className="absolute top-2 right-2 flex gap-1 z-10">
                  <button onClick={() => { const amt = window.prompt("Add Stock:"); if(amt) update(ref(db, `products/${p.firebaseId}`), { stock: p.stock + Number(amt) }) }} className="bg-blue-600 w-7 h-7 rounded-full text-[10px]">➕</button>
                  <button onClick={() => { if(window.confirm("Delete?")) remove(ref(db, `products/${p.firebaseId}`)) }} className="bg-red-600 w-7 h-7 rounded-full text-[10px]">✕</button>
                </div>
              )}
              <img src={p.image} className="w-full h-32 object-cover rounded-2xl mb-2" alt="" />
              
              {p.stock <= 5 && <span className="absolute top-3 left-3 bg-red-600 text-[8px] px-2 py-1 rounded-full font-bold animate-bounce shadow-lg">Low Stock: {p.stock}</span>}
              
              <h3 className="text-[11px] font-bold truncate">{p.name}</h3>
              <p className="text-pink-500 font-black text-sm my-1">{p.price.toLocaleString()} Ks</p>
              <button disabled={p.stock <= 0} onClick={() => {
                const ex = cart.find(i=>i.firebaseId===p.firebaseId);
                if(ex) setCart(cart.map(i=>i.firebaseId===p.firebaseId ? {...i, qty: i.qty+1} : i));
                else setCart([...cart, {...p, qty: 1}]);
              }} className="w-full bg-pink-600 py-2 rounded-xl text-[10px] font-bold">
                {p.stock <= 0 ? "SOLD OUT" : "ADD TO CART"}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Sidebar */}
      <div className="w-80 bg-[#1e293b] p-5 border-l border-gray-800 flex flex-col">
        <div className="flex-1 overflow-y-auto">
          <h2 className="text-lg font-bold mb-4">🛒 Cart List</h2>
          <div className="space-y-2 mb-8">
            {cart.map(item => (
              <div key={item.firebaseId} className="bg-[#0f172a] p-3 rounded-xl flex justify-between items-center text-[10px] border border-gray-800">
                <div className="w-2/3 truncate font-bold">{item.name}</div>
                <div className="flex items-center gap-2">
                  <span className="bg-pink-600/20 px-2 py-1 rounded text-pink-500">{item.qty}</span>
                  <button onClick={()=>setCart(cart.filter(i=>i.firebaseId!==item.firebaseId))} className="text-red-500">✕</button>
                </div>
              </div>
            ))}
          </div>

          {/* Contact Us - Telegram Username Updated! */}
          <div className="border-t border-gray-800 pt-6 mt-4">
            <h3 className="text-[10px] font-bold text-gray-500 uppercase mb-4 tracking-tighter">Contact Support</h3>
            <div className="space-y-3">
              <a href="tel:09673600808" className="flex items-center gap-3 bg-[#0f172a] p-3 rounded-xl border border-gray-800 hover:border-pink-500/50 transition-all">
                <span className="text-pink-500">📞</span>
                <div><p className="text-[9px] text-gray-400">Main Line</p><p className="text-[11px] font-bold">09 673 600 808</p></div>
              </a>
              <a href="tel:09687662111" className="flex items-center gap-3 bg-[#0f172a] p-3 rounded-xl border border-gray-800 hover:border-pink-500/50 transition-all">
                <span className="text-pink-500">📞</span>
                <div><p className="text-[9px] text-gray-400">Order Hot-Line</p><p className="text-[11px] font-bold">09 687 662 111</p></div>
              </a>
              {/* Updated Telegram Link */}
              <a href="https://t.me/BeautyGlow79771_bot" target="_blank" rel="noreferrer" className="flex items-center gap-3 bg-[#0088cc]/10 p-3 rounded-xl border border-[#0088cc]/30 hover:bg-[#0088cc] group transition-all">
                <span className="group-hover:scale-110 transition-all">✈️</span>
                <div><p className="text-[9px] text-[#0088cc] group-hover:text-white uppercase">Telegram Bot</p><p className="text-[11px] font-bold group-hover:text-white italic">@BeautyGlow79771_bot</p></div>
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700 pt-4 mt-4">
          <div className="flex justify-between items-center mb-4">
            <span className="text-gray-400 text-xs">Total</span>
            <span className="text-xl font-black text-pink-500">{cart.reduce((s,i)=>s+(i.price*i.qty),0).toLocaleString()} Ks</span>
          </div>
          <button onClick={()=>setShowCheckoutModal(true)} disabled={cart.length===0} className="w-full bg-pink-600 py-4 rounded-2xl font-bold shadow-lg shadow-pink-600/20 active:scale-95 transition-all">CHECKOUT</button>
        </div>
      </div>

      {showCheckoutModal && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center p-4 z-[300] backdrop-blur-sm">
          <div className="bg-[#1e293b] p-8 rounded-[40px] w-full max-w-sm border border-pink-500/20">
            <h2 className="text-center font-bold mb-6 text-pink-500 uppercase italic">Delivery Info</h2>
            <div className="space-y-3">
              <input placeholder="Name" className="w-full bg-[#0f172a] p-4 rounded-2xl text-sm border border-gray-800 outline-none focus:border-pink-500" onChange={e=>setCustomerInfo({...customerInfo, name:e.target.value})} />
              <input placeholder="Phone" className="w-full bg-[#0f172a] p-4 rounded-2xl text-sm border border-gray-800 outline-none focus:border-pink-500" onChange={e=>setCustomerInfo({...customerInfo, phone:e.target.value})} />
              <textarea placeholder="Address" className="w-full bg-[#0f172a] p-4 rounded-2xl text-sm border border-gray-800 outline-none h-24 focus:border-pink-500" onChange={e=>setCustomerInfo({...customerInfo, address:e.target.value})} />
            </div>
            <button onClick={handleFinalCheckout} className="w-full bg-pink-600 py-4 rounded-2xl font-bold mt-6">SUBMIT ORDER</button>
            <button onClick={()=>setShowCheckoutModal(false)} className="w-full text-[10px] text-gray-500 mt-4 uppercase font-bold">Cancel</button>
          </div>
        </div>
      )}

      {showAdminLogin && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[300] backdrop-blur-md">
          <form onSubmit={e => { e.preventDefault(); if(passwordInput==="Nlhsurn79771"){setIsAdminMode(true); setShowAdminLogin(false);} else alert("Error"); }} className="bg-[#1e293b] p-8 rounded-3xl border border-pink-500/20">
            <input type="password" placeholder="Admin Key" className="bg-[#0f172a] p-4 rounded-xl mb-4 text-center border border-gray-800 outline-none w-64 focus:border-pink-500" onChange={e=>setPasswordInput(e.target.value)} autoFocus />
            <button className="w-full bg-pink-600 py-3 rounded-xl font-bold">LOGIN</button>
          </form>
        </div>
      )}
    </div>
  );
}