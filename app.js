const $ = s => document.querySelector(s);
let products = [];
let slides = {};
const money = n => new Intl.NumberFormat("vi-VN").format(Number(n)||0) + "đ";
async function loadProducts(){
  const grid=$("#product-grid");
  try{
    const r=await fetch("/api/products");
    const d=await r.json();
    if(!r.ok) throw new Error(d.error||"Không tải được dữ liệu");
    products=d.products||[];
    const cats=[...new Set(products.map(p=>p.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"vi"));
    $("#category").innerHTML='<option value="">Tất cả danh mục</option>'+cats.map(c=>`<option>${escapeHtml(c)}</option>`).join("");
    renderProducts();
  }catch(e){grid.innerHTML=`<div class="empty">${escapeHtml(e.message)}. Hãy kiểm tra cấu hình Netlify và thử tải lại.</div>`;$("#product-count").textContent="0 sản phẩm";}
}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderProducts(){
  const term=$("#search").value.trim().toLocaleLowerCase("vi"), cat=$("#category").value;
  const list=products.filter(p=>(!cat||p.category===cat)&&(!term||p.name.toLocaleLowerCase("vi").includes(term)));
  $("#product-count").textContent=`${list.length} / ${products.length} sản phẩm`;
  $("#product-grid").innerHTML=list.length?list.map(p=>{
    const imgs=p.images||[], idx=Math.min(slides[p.id]||0,Math.max(0,imgs.length-1));
    const image=imgs[idx]||"";
    return `<article class="product-card"><div class="photo-wrap">${image?`<img src="${image}" alt="${escapeHtml(p.name)}">`:'<div class="empty">Chưa có hình ảnh</div>'}${imgs.length>1?`<button class="photo-arrow prev" data-slide="${p.id}" data-dir="-1" aria-label="Ảnh trước">‹</button><button class="photo-arrow next" data-slide="${p.id}" data-dir="1" aria-label="Ảnh tiếp">›</button>`:""}</div>${imgs.length>1?`<div class="dots">${idx+1} / ${imgs.length}</div>`:""}<h3>${escapeHtml(p.name)}</h3><div class="price">${money(p.price)}</div>${p.category?`<span class="category-pill">${escapeHtml(p.category)}</span>`:""}<div class="collected">Số lượng đã gom: <strong>${Number(p.collected)||0}</strong></div>${p.dlck?`<div class="product-meta">DLCK: ${escapeHtml(p.dlck)}</div>`:""}</article>`;
  }).join(""):'<div class="empty">Không tìm thấy sản phẩm phù hợp.</div>';
}
$("#product-grid").addEventListener("click",e=>{const b=e.target.closest("[data-slide]");if(!b)return;const p=products.find(x=>x.id===b.dataset.slide);if(!p)return;slides[p.id]=((slides[p.id]||0)+Number(b.dataset.dir)+(p.images.length))%p.images.length;renderProducts();});
$("#search").addEventListener("input",renderProducts);$("#category").addEventListener("change",renderProducts);
$("#lookup-form").addEventListener("submit",async e=>{
  e.preventDefault();const name=$("#facebook-name").value.trim(), out=$("#lookup-result");out.innerHTML='<p class="muted">Đang tìm đơn hàng...</p>';
  try{const r=await fetch("/api/lookup?name="+encodeURIComponent(name));const d=await r.json();if(!r.ok)throw new Error(d.error||"Có lỗi xảy ra");if(!d.orders.length){out.innerHTML='<div class="result-card">Không tìm thấy đơn hàng phù hợp với tên Facebook này.</div>';return;}
    out.innerHTML=d.orders.map(o=>`<article class="result-card"><h3>${escapeHtml(o.productName)}</h3><div class="muted">Facebook: ${escapeHtml(o.facebookName)} · Số lượng: ${o.quantity}</div><p><span class="status" data-status="${escapeHtml(o.status)}">${escapeHtml(o.status)}</span></p>${o.note?`<div class="order-detail">${escapeHtml(o.note)}</div>`:""}</article>`).join("");
  }catch(err){out.innerHTML=`<div class="result-card error">${escapeHtml(err.message)}</div>`;}
});
loadProducts();
