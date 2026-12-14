/* Importador de fornecedores: CSV, Excel e PDF. Todos os registos entram como rascunho. */
(function () {
  "use strict";
  let pending = [];
  const el = id => document.getElementById(id);
  const text = v => String(v == null ? "" : v).trim();
  const norm = v => text(v).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  function money(v) {
    const raw = text(v).replace(/[^0-9,.-]/g, "").replace(/\.(?=\d{3}(?:\D|$))/g, "").replace(",", ".");
    const n = Number(raw); return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0;
  }
  function parse(rows) {
    if (!rows.length) return [];
    const h = rows[0].map(norm);
    const col = terms => h.findIndex(v => terms.some(t => v.includes(t)));
    const ix = {name:col(["produto","designacao","descricao","artigo","product","name"]), brand:col(["marca","brand"]), cost:col(["custo","preco compra","preco fornecedor"]), price:col(["preco venda","preco","pvp","price"]), stock:col(["stock","quantidade","qtd"])};
    if (ix.name < 0) throw Error("Não foi encontrada a coluna Produto/Designação.");
    return rows.slice(1).filter(r => text(r[ix.name])).map((r,i) => ({
      name:text(r[ix.name]), brand:ix.brand < 0 ? "" : text(r[ix.brand]),
      supplierCost:ix.cost >= 0 ? money(r[ix.cost]) : (ix.price >= 0 ? money(r[ix.price]) : null), price:ix.cost >= 0 ? Math.round(money(r[ix.cost])*1.25) : (ix.price >= 0 ? Math.round(money(r[ix.price])*1.25) : null),
      stock:ix.stock < 0 ? 0 : Math.max(0,parseInt(r[ix.stock],10)||0),
      category:"informatica", promo:null, warranty:"", image:"assets/catalogo/produtos/informatica.svg",
      specs:"", description:"Importado de fornecedor; confirmar especificações.",
      status:"rascunho", priceConfirmed:false, stockConfirmed:false, importSource:"fornecedor",
      importRow:i+2, createdAt:new Date().toISOString()
    }));
  }
  function csvRows(value) {
    const first=value.split(/\r?\n/)[0]||"", sep=(first.match(/;/g)||[]).length>(first.match(/,/g)||[]).length?";":",";
    return value.split(/\r?\n/).filter(Boolean).map(line => {
      const out=[]; let v="", quoted=false;
      for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'&&line[i+1]==='"'&&quoted){v+='"';i++;}else if(c==='"')quoted=!quoted;else if(c===sep&&!quoted){out.push(v);v="";}else v+=c;}
      out.push(v); return out;
    });
  }
  async function read(file) {
    const ext=file.name.toLowerCase().split(".").pop();
    if(ext==="json") { const data=JSON.parse(await file.text()); if(!Array.isArray(data.products)) throw Error("JSON sem lista products."); return data.products.map(p=>({...p,price:null,supplierCost:null,stock:0,status:"rascunho",priceConfirmed:false,stockConfirmed:false})); }
    if(ext==="csv") return parse(csvRows(await file.text()));
    if(ext==="xlsx"||ext==="xls") {
      if(!window.XLSX) throw Error("Leitor Excel indisponível.");
      const wb=XLSX.read(new Uint8Array(await file.arrayBuffer()),{type:"array"});
      return parse(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:""}));
    }
    if(ext==="pdf") {
      if(!window.pdfjsLib) throw Error("Leitor PDF indisponível.");
      pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      const pdf=await pdfjsLib.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise, lines=[];
      for(let p=1;p<=pdf.numPages;p++){const page=await pdf.getPage(p),content=await page.getTextContent(),map=new Map();content.items.forEach(item=>{const y=Math.round(item.transform[5]),x=item.transform[4];if(!map.has(y))map.set(y,[]);map.get(y).push({x,text:item.str});});lines.push(...Array.from(map.entries()).sort((a,b)=>b[0]-a[0]).map(([y,items])=>items.sort((a,b)=>a.x-b.x).reduce((line,item,index,arr)=>line+(index&&item.x-arr[index-1].x>18?"  ":" ")+item.text,"").trim()));}
      const acail=lines.map(line=>line.trim()).map(line=>{const m=line.match(/^(\S+)\s{2,}(.+?)\s{2,}(\d{2}-\d{2}-\d{4})\s+(\S+)\s+([\d ]+,\d{2})$/);return m?{code:m[1],name:m[2].trim(),date:m[3],unit:m[4],supplierCost:money(m[5])}:null;}).filter(Boolean);
      if(acail.length) return acail.map((p,i)=>({name:p.name,brand:"Acail",supplierCode:p.code,supplierCost:p.supplierCost,price:Math.round(p.supplierCost*1.25),unit:p.unit,category:"siderurgia",stock:0,promo:null,status:"rascunho",priceConfirmed:false,stockConfirmed:false,image:"assets/catalogo/produtos/siderurgia.svg",description:"Preço conforme Tabela Geral de Preços 2026, sem IVA; confirmar disponibilidade e validade.",importSource:"Acail — Tabela de Preços 2026",importRow:i+1,createdAt:new Date().toISOString()}));
      const rows=lines.map(line=>line.trim().split(/\s{2,}|\t/).filter(Boolean));
      if(rows.length<2) throw Error("PDF digitalizado ou sem tabela reconhecível. Converta para Excel/CSV; OCR não está ativo.");
      return parse(rows);
    }
    throw Error("Formato não suportado. Use CSV, XLSX ou PDF.");
  }
  function esc(v){return String(v).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
  window.DPEDRO_IMPORT={
    loadHanko:async function(){try{const response=await fetch("assets/data/fornecedores/hanko-solar.json",{cache:"no-store"});if(!response.ok)throw Error("Catálogo Hanko indisponível.");const data=await response.json();pending=data.products.map(p=>({...p,price:null,supplierCost:null,stock:0,status:"rascunho",priceConfirmed:false,stockConfirmed:false}));el("importPreview").innerHTML="<p>"+pending.length+" modelos Hanko encontrados; todos sem preço e stock confirmados.</p><ul>"+pending.map(p=>"<li>"+p.name+" — bateria "+p.batteryCapacityKWh+" kWh; "+p.panelRangeW+"</li>").join("")+"</ul>";el("importCommit").disabled=!pending.length;el("importStatus").textContent="Dados técnicos extraídos dos PDFs. Aguarda preços e disponibilidade do fornecedor.";}catch(e){el("importStatus").textContent=e.message;}},
    preview:async function(){
      const file=el("supplierFile")?.files?.[0]; if(!file){el("importStatus").textContent="Selecione um ficheiro.";return;}
      el("importStatus").textContent="A analisar ficheiro…";
      try{
        pending=await read(file);
        el("importPreview").innerHTML="<p>"+pending.length+" artigos encontrados. Pré-visualização:</p><table class='admin-table'><thead><tr><th>Produto</th><th>Marca</th><th>Custo</th><th>Preço</th><th>Stock</th></tr></thead><tbody>"+pending.slice(0,100).map(p=>"<tr><td>"+esc(p.name)+"</td><td>"+esc(p.brand)+"</td><td>"+(p.supplierCost||"Por confirmar")+"</td><td>"+(p.price||"Por confirmar")+"</td><td>"+p.stock+"</td></tr>").join("")+"</tbody></table>";
        el("importCommit").disabled=!pending.length; el("importStatus").textContent="Reveja os dados. Preço de venda calculado com margem padrão de 25%; todos entram como rascunho para validação.";
      }catch(error){pending=[];el("importCommit").disabled=true;el("importPreview").textContent="";el("importStatus").textContent=error.message;}
    },
    commit:function(){
      if(!pending.length||!window.DPEDRO_DB)return;
      const current=window.DPEDRO_DB.loadProducts();let id=current.reduce((m,p)=>Math.max(m,Number(p.id)||0),0)+1;
      const additions=pending.map(p=>({...p,id:id++}));window.DPEDRO_DB.saveProducts(current.concat(additions));pending=[];
      el("importCommit").disabled=true;el("importPreview").textContent="";
      el("importStatus").textContent=additions.length+" artigos guardados como rascunho. Confirme dados antes de publicar.";
    }
  };
})();