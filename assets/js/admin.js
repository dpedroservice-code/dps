/* =========================================================
   D.PEDRO SOLUÇÕES — ADMIN AVANÇADO
   CRUD + Estados + Partilha + ERP
   ========================================================= */
'use strict';

(function () {
  const STORAGE_ORDERS = 'dpedro_orders';

  let products = [];
  let currentFilter = 'all';
  let currentSearch = '';

  function escapeHtml(s) {
    const d = document.createElement('div'); d.textContent = s || ''; return d.innerHTML;
  }
  function showToast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2500);
  }

  // ---------- LOGIN ----------
  async function doLogin() {
    const pass = document.getElementById('adminPassword')?.value || '';
    const error = document.getElementById('loginError');
    try {
      const response = await fetch('/.netlify/functions/admin-auth', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({password:pass}) });
      const result = await response.json();
      if (!response.ok || !result.token) throw new Error(result.error || 'Credenciais inválidas.');
      sessionStorage.setItem('dpedro_admin_token', result.token);
      document.getElementById('loginScreen').style.display = 'none';
      document.getElementById('adminPanel').style.display = 'block';
      products = window.DPEDRO_DB.loadProducts();
      renderAdmin();
      showToast('Login efetuado.');
    } catch (e) { if (error) error.textContent = e.message || 'Não foi possível autenticar.'; }
  }
  function logout() {
    sessionStorage.removeItem('dpedro_admin_token');
    location.reload();
  }

  // ---------- FILTROS ----------
  function setFilter(f) {
    currentFilter = f;
    document.querySelectorAll('[data-filter]').forEach(b => {
      b.classList.toggle('active', b.dataset.filter === f);
    });
    renderAdmin();
  }
  function setSearch(v) { currentSearch = v.toLowerCase(); renderAdmin(); }

  function filteredProducts() {
    return products.filter(p => {
      const matchStatus = currentFilter === 'all' || p.status === currentFilter;
      const matchSearch = !currentSearch || p.name.toLowerCase().includes(currentSearch) ||
                          (p.brand || '').toLowerCase().includes(currentSearch);
      return matchStatus && matchSearch;
    });
  }

  // ---------- RENDER ----------
  function renderAdmin() {
    products = window.DPEDRO_DB.loadProducts();
    // stats
    const counts = {
      total: products.length,
      publicado: products.filter(p => p.status === 'publicado').length,
      rascunho: products.filter(p => p.status === 'rascunho').length,
      partilhado: products.filter(p => p.status === 'partilhado').length,
      stockOut: products.filter(p => p.stock === 0).length
    };
    setText('statTotal', counts.total);
    setText('statPublicado', counts.publicado);
    setText('statRascunho', counts.rascunho);
    setText('statPartilhado', counts.partilhado);
    setText('statOut', counts.stockOut);

    const list = filteredProducts();
    const tbody = document.getElementById('adminTableBody');
    if (!tbody) return;

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:2rem;color:var(--text-muted);">Nenhum produto encontrado.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map(p => `
      <tr>
        <td><img src="${p.image}" onerror="this.src='https://placehold.co/44x44/2563eb/white?text=P'" style="width:44px;height:44px;object-fit:cover;border-radius:6px;"></td>
        <td>
          <strong>${escapeHtml(p.name)}</strong>
          <div style="font-size:.75rem;color:var(--text-muted)">${escapeHtml(p.brand || '—')}</div>
        </td>
        <td>${window.DPEDRO_DB.categories.find(c => c.id === p.category)?.name || p.category}</td>
        <td>${p.promo ? '<span style="color:var(--warning);font-weight:700">' + window.DPEDRO_DB.fmtKz(p.promo) + '</span>' : window.DPEDRO_DB.fmtKz(p.price)}</td>
        <td>${p.stock}</td>
        <td>${badgeStatus(p.status)}</td>
        <td style="white-space:nowrap;">
          <button class="btn-icon-sm" style="background:var(--warning);color:#fff;" onclick="ADMIN.openForm(${p.id})" title="Editar"><i class="fas fa-edit"></i></button>
          <button class="btn-icon-sm" style="background:${p.status === 'publicado' ? 'var(--success)' : 'var(--primary)'};color:#fff;" onclick="ADMIN.toggleStatus(${p.id})" title="Publicar/Despublicar"><i class="fas fa-${p.status === 'publicado' ? 'eye-slash' : 'eye'}"></i></button>
          <button class="btn-icon-sm" style="background:#0ea5e9;color:#fff;" onclick="ADMIN.shareProduct(${p.id})" title="Partilhar"><i class="fas fa-share-alt"></i></button>
          <button class="btn-icon-sm" style="background:var(--danger);color:#fff;" onclick="ADMIN.deleteProduct(${p.id})" title="Eliminar"><i class="fas fa-trash"></i></button>
        </td>
      </tr>
    `).join('');
  }

  function badgeStatus(s) {
    const map = {
      publicado: { bg:'var(--success)', txt:'Publicado' },
      rascunho:  { bg:'#64748b',        txt:'Rascunho' },
      partilhado:{ bg:'#0ea5e9',        txt:'Partilhado' }
    };
    const v = map[s] || map.rascunho;
    return `<span style="background:${v.bg};color:#fff;padding:.2rem .6rem;border-radius:20px;font-size:.72rem;font-weight:700;">${v.txt}</span>`;
  }

  function setText(id, v) { const el = document.getElementById(id); if (el) el.textContent = v; }

  // ---------- FORM ----------
  function openForm(id) {
    document.getElementById('formTitle').innerHTML = id ? '<i class="fas fa-edit"></i> Editar Produto' : '<i class="fas fa-plus"></i> Novo Produto';
    document.getElementById('formId').value = id || '';
    const sel = document.getElementById('formCategory');
    sel.innerHTML = window.DPEDRO_DB.categories.filter(c => c.id !== 'all')
      .map(c => `<option value="${c.id}">${c.name}</option>`).join('');

    const selStatus = document.getElementById('formStatus');
    if (selStatus) {
      selStatus.innerHTML = `
        <option value="publicado">Publicado</option>
        <option value="rascunho">Rascunho</option>
        <option value="partilhado">Partilhado</option>`;
    }

    if (id) {
      const p = products.find(x => x.id === id);
      if (p) {
        document.getElementById('formName').value = p.name || '';
        document.getElementById('formCategory').value = p.category || 'informatica';
        document.getElementById('formStatus').value = p.status || 'rascunho';
        document.getElementById('formBrand').value = p.brand || '';
        document.getElementById('formPrice').value = p.price || '';
        document.getElementById('formPromo').value = p.promo || '';
        document.getElementById('formStock').value = p.stock || 0;
        document.getElementById('formWarranty').value = p.warranty || '';
        document.getElementById('formImage').value = p.image || '';
        document.getElementById('formSpecs').value = p.specs || '';
        document.getElementById('formDescription').value = p.description || '';
      }
    } else {
      ['formName','formBrand','formPrice','formPromo','formStock','formWarranty','formImage','formSpecs','formDescription']
        .forEach(k => document.getElementById(k).value = '');
      document.getElementById('formCategory').value = 'informatica';
      if (selStatus) selStatus.value = 'rascunho';
    }
    const preview=document.getElementById('formImagePreview');
    if(preview){const src=document.getElementById('formImage').value;preview.src=src||'';preview.style.display=src?'block':'none';}
    const fileInput=document.getElementById('formImageFile');if(fileInput)fileInput.value='';
    document.getElementById('formModal').classList.add('active');
  }
  function closeForm() { document.getElementById('formModal').classList.remove('active'); }

  function readImageFile(file) {
    return new Promise((resolve,reject)=>{
      if(!file){resolve('');return;}
      if(!file.type.startsWith('image/')){reject(new Error('Selecione um ficheiro de imagem.'));return;}
      if(file.size>1200000){reject(new Error('Imagem demasiado grande. Use uma imagem até 1,2 MB.'));return;}
      const reader=new FileReader();
      reader.onload=()=>resolve(String(reader.result||''));
      reader.onerror=()=>reject(new Error('Não foi possível ler a imagem.'));
      reader.readAsDataURL(file);
    });
  }

  async function saveForm() {
    const id = document.getElementById('formId').value;
    const name = document.getElementById('formName').value.trim();
    const price = parseInt(document.getElementById('formPrice').value);
    const status = document.getElementById('formStatus')?.value || 'rascunho';
    if (!name || (!price && status === 'publicado')) { alert('Indique o nome e um preço válido para publicar. Rascunhos podem ficar sem preço.'); return; }

    let uploadedImage = '';
    try { uploadedImage = await readImageFile(document.getElementById('formImageFile')?.files?.[0]); }
    catch (error) { alert(error.message); return; }
    const selectedCategory = window.DPEDRO_DB.categories.find(c => c.id === document.getElementById('formCategory').value);
    const data = {
      name,
      category: document.getElementById('formCategory').value,
      status,
      brand: document.getElementById('formBrand').value.trim(),
      price: Number.isFinite(price) && price > 0 ? price : null,
      promo: parseInt(document.getElementById('formPromo').value) || null,
      stock: parseInt(document.getElementById('formStock').value) || 0,
      warranty: document.getElementById('formWarranty').value.trim(),
      image: uploadedImage || document.getElementById('formImage').value.trim() ||
             (selectedCategory?.image || 'assets/catalogo/produtos/informatica.svg'),
      specs: document.getElementById('formSpecs').value.trim(),
      description: document.getElementById('formDescription').value.trim(),
      updatedAt: new Date().toISOString()
    };

    if (id) {
      const idx = products.findIndex(p => p.id === parseInt(id));
      if (idx > -1) products[idx] = { ...products[idx], ...data };
    } else {
      const newId = products.length ? Math.max(...products.map(p => p.id)) + 1 : 1;
      products.push({ id: newId, createdAt: new Date().toISOString(), ...data });
    }

    window.DPEDRO_DB.saveProducts(products);
    closeForm();
    renderAdmin();
    showToast('✅ Produto guardado');

    // sincroniza com ERP
    if (window.ERP_BRIDGE && data.status === 'publicado') {
      window.ERP_BRIDGE.webhookProductPublish(data).catch(() => {});
    }
  }

  function editProduct(id) { openForm(id); }

  function toggleStatus(id) {
    const p = products.find(x => x.id === id);
    if (!p) return;
    p.status = p.status === 'publicado' ? 'rascunho' : 'publicado';
    p.updatedAt = new Date().toISOString();
    window.DPEDRO_DB.saveProducts(products);
    renderAdmin();
    showToast(`Estado: ${p.status}`);
    if (window.ERP_BRIDGE && p.status === 'publicado') {
      window.ERP_BRIDGE.webhookProductPublish(p).catch(() => {});
    }
  }

  function deleteProduct(id) {
    if (!confirm('Eliminar este produto?')) return;
    products = products.filter(p => p.id !== id);
    window.DPEDRO_DB.saveProducts(products);
    renderAdmin();
    showToast('🗑️ Produto eliminado');
  }

  function shareProduct(id) {
    const p = products.find(x => x.id === id);
    if (!p) return;
    p.status = 'partilhado';
    p.shared = true;
    p.updatedAt = new Date().toISOString();
    window.DPEDRO_DB.saveProducts(products);
    renderAdmin();

    const msg = `*${p.name}*\n${window.DPEDRO_DB.fmtKz(p.promo || p.price)}\n\n${p.description || ''}\n\n👉 https://dpedrosolucoes.shop/loja.html#produto-${p.id}`;
    if (navigator.share) {
      navigator.share({ title: p.name, text: msg, url: `https://dpedrosolucoes.shop/loja.html#produto-${p.id}` }).catch(() => {});
    } else {
      navigator.clipboard.writeText(msg).then(() => showToast('📋 Link copiado'));
    }
  }

  // ---------- EXPORT / RESET ----------
  function exportAll() {
    const data = {
      products,
      orders: JSON.parse(localStorage.getItem(STORAGE_ORDERS) || '[]'),
      logs: window.ERP_BRIDGE ? window.ERP_BRIDGE.loadLogs() : []
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'backup-dpedro-' + Date.now() + '.json'; a.click();
    URL.revokeObjectURL(url);
  }

  function resetAll() {
    if (!confirm('⚠️ APAGAR TODOS OS DADOS e restaurar os 100 produtos originais?')) return;
    localStorage.removeItem('dpedro_products_v3');
    localStorage.removeItem(STORAGE_ORDERS);
    if (window.ERP_BRIDGE) window.ERP_BRIDGE.clearLogs();
    products = window.DPEDRO_DB.loadProducts();
    renderAdmin();
    showToast('🔄 Dados restaurados');
  }

  // ---------- CATEGORIAS ---------- 
  function renderCategories() {
    const list=document.getElementById('categoriesAdminList');if(!list)return;
    const cats=window.DPEDRO_DB.loadCategories();
    list.innerHTML=cats.filter(x=>x.id!=='all').map(x=>`<div style="display:flex;align-items:center;gap:.8rem;padding:.75rem;border:1px solid var(--border);border-radius:.7rem;margin:.5rem 0;background:var(--card);">
      <img src="${escapeHtml(x.image||'assets/catalogo/produtos/informatica.svg')}" alt="" style="width:54px;height:48px;object-fit:contain">
      <div style="flex:1"><strong>${escapeHtml(x.name)}</strong><small style="display:block;color:var(--text-muted)">${escapeHtml(x.id)}</small></div>
      <button class="btn btn-secondary" type="button" onclick="ADMIN.editCategory('${escapeHtml(x.id)}')">Editar</button>
      <button class="btn btn-danger" type="button" onclick="ADMIN.deleteCategory('${escapeHtml(x.id)}')">Eliminar</button>
    </div>`).join('');
  }
  function clearCategoryForm(){['categoryName','categoryId','categoryIcon','categoryImage'].forEach(id=>{const e=document.getElementById(id);if(e)e.value='';});const file=document.getElementById('categoryImageFile');if(file)file.value='';}
  function editCategory(id){const c=window.DPEDRO_DB.loadCategories().find(x=>x.id===id);if(!c)return;setVal('categoryName',c.name);setVal('categoryId',c.id);setVal('categoryIcon',c.icon||'');setVal('categoryImage',c.image||'');}
  async function saveCategory(){
    const name=document.getElementById('categoryName').value.trim(),id=document.getElementById('categoryId').value.trim().toLowerCase().replace(/[^a-z0-9_-]/g,'-');
    if(!name||!id){showToast('Indique o nome e identificador da categoria.');return;}
    const cats=window.DPEDRO_DB.loadCategories(),old=cats.find(x=>x.id===id);
    if(!old&&cats.some(x=>x.id===id)){showToast('Este identificador já existe.');return;}
    let image=document.getElementById('categoryImage').value.trim();
    try{image=await readImageFile(document.getElementById('categoryImageFile')?.files?.[0])||image;}catch(e){showToast(e.message);return;}
    const item={id,name,icon:document.getElementById('categoryIcon').value.trim()||'fa-folder',image:image||(old?.image||'assets/catalogo/produtos/informatica.svg')};
    if(old){const i=cats.findIndex(x=>x.id===id);cats[i]=item;}else cats.push(item);
    window.DPEDRO_DB.saveCategories(cats);clearCategoryForm();renderCategories();showToast('Categoria guardada neste navegador.');
  }
  function deleteCategory(id){
    if(products.some(p=>p.category===id)){showToast('Não pode eliminar: existem produtos nesta categoria. Edite os produtos primeiro.');return;}
    if(!confirm('Eliminar esta categoria?'))return;
    window.DPEDRO_DB.saveCategories(window.DPEDRO_DB.loadCategories().filter(x=>x.id!==id));renderCategories();showToast('Categoria eliminada.');
  }

  // ---------- ERP TAB ----------
  function renderErp() {
    if (!window.ERP_BRIDGE) return;
    const cfg = window.ERP_BRIDGE.getConfig();
    setVal('erpBaseUrl', cfg.baseURL);
    setVal('erpApiKey', cfg.apiKey);
    setVal('erpStoreId', cfg.storeId);

    const pluginsBox = document.getElementById('erpPlugins');
    if (pluginsBox) {
      pluginsBox.innerHTML = window.ERP_BRIDGE.loadPlugins().map(pl => `
        <div style="display:flex;align-items:center;justify-content:space-between;padding:.8rem;background:var(--bg);border-radius:.6rem;margin-bottom:.5rem;">
          <div style="display:flex;align-items:center;gap:.6rem;">
            <i class="fab ${pl.icon} fa-lg" style="color:var(--primary);"></i>
            <strong>${pl.name}</strong>
          </div>
          <button class="btn ${pl.connected ? 'btn-success' : 'btn-primary'}" style="padding:.4rem 1rem;font-size:.8rem;" onclick="ADMIN.togglePlugin('${pl.id}')">
            ${pl.connected ? '✓ Conectado' : 'Conectar'}
          </button>
        </div>
      `).join('');
    }

    const logsBox = document.getElementById('erpLogs');
    if (logsBox) {
      const logs = window.ERP_BRIDGE.loadLogs().slice(-20).reverse();
      logsBox.innerHTML = logs.length
        ? logs.map(l => `<div style="font-size:.78rem;padding:.4rem .6rem;border-left:3px solid var(--primary);margin-bottom:.3rem;background:var(--bg);">
            <strong>${l.type}</strong> · ${new Date(l.date).toLocaleString('pt-AO')}
          </div>`).join('')
        : '<div style="color:var(--text-muted);font-size:.85rem;">Sem eventos.</div>';
    }
  }
  function setVal(id, v) { const el = document.getElementById(id); if (el) el.value = v || ''; }

  function saveErpConfig() {
    if (!window.ERP_BRIDGE) return;
    window.ERP_BRIDGE.saveConfig({
      baseURL: document.getElementById('erpBaseUrl').value.trim(),
      apiKey: document.getElementById('erpApiKey').value.trim(),
      storeId: document.getElementById('erpStoreId').value.trim()
    });
    showToast('✅ Configuração ERP guardada');
  }
  function togglePlugin(id) {
    if (!window.ERP_BRIDGE) return;
    window.ERP_BRIDGE.togglePlugin(id);
    renderErp();
  }
  function syncProducts() {
    if (!window.ERP_BRIDGE) return;
    window.ERP_BRIDGE.syncProducts().then(r => {
      showToast(`🔄 ${r.total} produtos sincronizados`);
      renderErp();
    });
  }

  function savePricing() {
    if (!window.DPEDRO_PRICING) return;
    const c=window.DPEDRO_PRICING.config();
    const n=id=>Number(document.getElementById(id).value);
    const next={...c,marginPercent:n('marginPercent'),promoPercent:n('promoPercent'),promoEnabled:document.getElementById('promoEnabled').checked,promoStart:document.getElementById('promoStart').value,promoEnd:document.getElementById('promoEnd').value,laborExternalPercent:n('laborExternalPercent'),laborStoreDiscountPercent:n('laborStoreDiscountPercent'),deliveryRatePerKm:document.getElementById('deliveryRatePerKm').value===''?null:n('deliveryRatePerKm'),deliveryBaseFee:n('deliveryBaseFee')};
    if(next.marginPercent<0||next.promoPercent<0||next.promoPercent>100||next.laborExternalPercent<0||next.laborStoreDiscountPercent<0||next.laborStoreDiscountPercent>100){showToast('Verifique as percentagens.');return;}
    window.DPEDRO_PRICING.save(next);
    document.getElementById('pricingPreview').textContent='Regras guardadas neste navegador. Custo Kz 100.000 → venda Kz '+window.DPEDRO_PRICING.product(100000).regularPrice.toLocaleString('pt-AO')+'.';
    showToast('Regras comerciais guardadas.');
  }
  function calculateDelivery() {
    const c=window.DPEDRO_PRICING.config(),km=Number(document.getElementById('deliveryDistance').value),rate=Number(document.getElementById('deliveryRatePerKm').value),base=Number(document.getElementById('deliveryBaseFee').value||0);
    if(document.getElementById('deliveryRatePerKm').value===''||!Number.isFinite(km)||km<0){document.getElementById('deliveryCalcResult').textContent='Defina uma taxa por km e uma distância válida.';return;}
    const amount=window.DPEDRO_PRICING.delivery(km,rate,base);
    document.getElementById('deliveryCalcResult').textContent='Deslocação local estimada: '+window.DPEDRO_PRICING.format(amount)+'. Confirme a distância real antes de apresentar ao cliente.';
  }
  function calculateLabor() {
    const amount=Number(document.getElementById('laborProductPrice').value);
    const source=document.getElementById('laborProductSource').value;
    if(!amount||amount<=0){document.getElementById('laborCalcResult').textContent='Introduza um preço de produto válido.';return;}
    const r=window.DPEDRO_PRICING.labor(amount,source);
    document.getElementById('laborCalcResult').textContent=(source==='store'?'Produto comprado na loja: ':'Produto comprado fora: ')+'Mão de obra base '+r.percent+'% = '+window.DPEDRO_PRICING.format(r.gross)+'. '+(r.discount?'Desconto 25% = '+window.DPEDRO_PRICING.format(r.discount)+'. ':'')+'Total de mão de obra: '+window.DPEDRO_PRICING.format(r.total)+'.';
  }
  function loadPricingForm() {
    if(!window.DPEDRO_PRICING)return;
    const c=window.DPEDRO_PRICING.config();
    Object.entries({marginPercent:c.marginPercent,promoPercent:c.promoPercent,promoEnabled:c.promoEnabled,promoStart:c.promoStart,promoEnd:c.promoEnd,laborExternalPercent:c.laborExternalPercent,laborStoreDiscountPercent:c.laborStoreDiscountPercent,deliveryRatePerKm:c.deliveryRatePerKm??'',deliveryBaseFee:c.deliveryBaseFee??0}).forEach(([id,v])=>{const e=document.getElementById(id);if(e){if(e.type==='checkbox')e.checked=!!v;else e.value=v??'';}});
  }

  // ---------- SWITCH TABS ----------
  function switchTab(tab, btn) {
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.admin-content').forEach(c => c.style.display = 'none');
    document.getElementById('tab' + tab.charAt(0).toUpperCase() + tab.slice(1)).style.display = 'block';
    if (tab === 'orders') renderOrders();
    if (tab === 'erp') renderErp();
    if (tab === 'tools') loadPricingForm();
    if (tab === 'categories') renderCategories();
  }

  function renderOrders() {
    let orders = [];
    try { orders = JSON.parse(localStorage.getItem(STORAGE_ORDERS) || '[]'); } catch (e) {}
    const list = document.getElementById('ordersList');
    if (!list) return;
    if (!orders.length) {
      list.innerHTML = '<div style="text-align:center;padding:3rem;color:var(--text-muted);"><i class="fas fa-receipt" style="font-size:3rem;margin-bottom:1rem;display:block;"></i>Nenhum pedido</div>';
      return;
    }
    list.innerHTML = orders.slice().reverse().map(o => `
      <div style="background:var(--bg);padding:1rem;border-radius:var(--radius-sm);margin-bottom:.8rem;">
        <div style="display:flex;justify-content:space-between;margin-bottom:.5rem;flex-wrap:wrap;gap:.5rem;">
          <strong>#${o.id.toString().slice(-6)}</strong>
          <small style="color:var(--text-muted)">${new Date(o.date).toLocaleString('pt-AO')}</small>
          <span style="color:var(--success);font-weight:700;">${window.DPEDRO_DB.fmtKz(o.total)}</span>
          <span style="background:var(--primary);color:#fff;padding:.2rem .6rem;border-radius:20px;font-size:.75rem;">${o.method}</span>
        </div>
        <div style="font-size:.85rem;color:var(--text-muted);">
          ${o.items.map(i => `• ${escapeHtml(i.name)} (x${i.qty}) - ${window.DPEDRO_DB.fmtKz(i.price * i.qty)}`).join('<br>')}
        </div>
      </div>
    `).join('');
  }

  // ---------- INIT ----------
  document.addEventListener('DOMContentLoaded', async () => {
    products = window.DPEDRO_DB.loadProducts();
    const token = sessionStorage.getItem('dpedro_admin_token');
    if (token) {
      try {
        const response = await fetch('/.netlify/functions/admin-auth', { headers:{ Authorization:'Bearer '+token } });
        if (response.ok) {
          const ls=document.getElementById('loginScreen'), ap=document.getElementById('adminPanel');
          if(ls) ls.style.display='none'; if(ap) ap.style.display='block'; renderAdmin();
        } else sessionStorage.removeItem('dpedro_admin_token');
      } catch (_) { sessionStorage.removeItem('dpedro_admin_token'); }
    }
    document.getElementById('formModal')?.addEventListener('click', e => { if (e.target.id === 'formModal') closeForm(); });
    document.getElementById('formImage')?.addEventListener('input',e=>{const p=document.getElementById('formImagePreview');if(p){p.src=e.target.value;p.style.display=e.target.value?'block':'none';}});
  });

  window.ADMIN = {
    doLogin, logout, setFilter, setSearch,
    openForm, closeForm, saveForm, editProduct,
    toggleStatus, deleteProduct, shareProduct,
    exportAll, resetAll, switchTab, savePricing, calculateLabor, calculateDelivery,
    renderErp, saveErpConfig, togglePlugin, syncProducts,
    renderOrders, saveCategory, editCategory, deleteCategory, clearCategoryForm, renderCategories
  };
  window.doLogin = doLogin;
  window.openForm = openForm;
  window.closeForm = closeForm;
  window.saveForm = saveForm;
  window.editProduct = editProduct;
  window.deleteProduct = deleteProduct;
})();