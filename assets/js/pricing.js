/* D.PEDRO SOLUÇÕES — motor de preços e mão de obra (versão 1.0) */
(function(){
 'use strict';
 const KEY='dpedro_pricing_config';
 const DEFAULT={marginPercent:25,promoPercent:15,promoEnabled:false,promoStart:'',promoEnd:'',laborStoreDiscountPercent:25,laborExternalPercent:50,deliveryRatePerKm:null,deliveryBaseFee:0,deliveryMode:'quote',internationalFreightMode:'third_party_quote',currency:'AOA'};
 function config(){try{return {...DEFAULT,...JSON.parse(localStorage.getItem(KEY)||'{}')};}catch(_){return {...DEFAULT};}}
 function save(value){const c={...DEFAULT,...value};localStorage.setItem(KEY,JSON.stringify(c));window.dispatchEvent(new CustomEvent('dpedro:pricing-updated',{detail:c}));return c;}
 function round(n){return Math.round((Number(n)+Number.EPSILON)*100)/100;}
 function activePromo(c,now=new Date()){if(!c.promoEnabled)return false;const t=now.getTime(),s=c.promoStart?new Date(c.promoStart+'T00:00:00').getTime():-Infinity,e=c.promoEnd?new Date(c.promoEnd+'T23:59:59').getTime():Infinity;return t>=s&&t<=e;}
 function discountSalePrice(sale,opts={}){const c=config();const base=Number(sale);if(!Number.isFinite(base)||base<=0)return null;return activePromo(c)&&opts.promoEligible!==false?round(base*(1-c.promoPercent/100)):round(base);}
 function product(cost,opts={}){const c=config(),base=Number(cost);if(!Number.isFinite(base)||base<=0)return {cost:null,regularPrice:null,promoPrice:null,finalPrice:null,marginPercent:c.marginPercent,promoApplied:false};const regular=round(base*(1+c.marginPercent/100)),promo=activePromo(c)&&opts.promoEligible!==false?round(regular*(1-c.promoPercent/100)):null;return {cost:round(base),regularPrice:regular,promoPrice:promo,finalPrice:promo||regular,marginPercent:c.marginPercent,promoPercent:c.promoPercent,promoApplied:promo!==null};}
 function labor(productBase,source='store'){const c=config(),base=Number(productBase);if(!Number.isFinite(base)||base<=0)return {base:null,discount:0,total:null,percent:null};const rate=c.laborExternalPercent/100,discountRate=source==='store'?c.laborStoreDiscountPercent/100:0;const gross=round(base*rate),discount=round(gross*discountRate);return {base:round(base),percent:c.laborExternalPercent,discountPercent:source==='store'?c.laborStoreDiscountPercent:0,gross,discount,total:round(gross-discount),source};}
 function delivery(distanceKm,ratePerKm,baseFee=0){const d=Number(distanceKm),r=Number(ratePerKm),b=Number(baseFee)||0;if(!Number.isFinite(d)||d<0||!Number.isFinite(r)||r<0)return null;return round(b+d*r);}
 function quote(item,opts={}){const p=product(item.supplierCost??item.cost??item.price,{promoEligible:item.promoEligible});const l=opts.includeLabor?labor(p.finalPrice,opts.source||'store'):null;return {product:p,labor:l,delivery:null,internationalFreight:null,total:round(p.finalPrice+(l?l.total:0))};}
 window.DPEDRO_PRICING={defaults:DEFAULT,config,save,activePromo,product,discountSalePrice,labor,delivery,quote,format:n=>'Kz '+Number(n||0).toLocaleString('pt-AO')};
})();