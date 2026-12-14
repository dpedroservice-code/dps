/* Pedidos de orçamento de serviços — abre WhatsApp com dados e condições */
(function(){
 'use strict';
 const WA='244946299834';
 function ask(label){const value=window.prompt(label);return value===null?null:value.trim();}
 function requestQuote(service,description){
  const name=ask('Nome do cliente ou empresa:');if(name===null)return;
  const phone=ask('Telefone/WhatsApp para contacto:');if(phone===null)return;
  const location=ask('Localização da instalação/serviço (município e bairro):');if(location===null)return;
  const details=ask('Descreva quantidades, medidas, equipamentos existentes e o que pretende:');if(details===null)return;
  const timing=ask('Prazo desejado ou data preferida (opcional):');if(timing===null)return;
  const msg=[
   '*PEDIDO DE ORÇAMENTO — D.PEDRO SOLUÇÕES*','',
   '*Serviço:* '+service,
   '*Descrição:* '+description,
   '*Cliente:* '+(name||'Não indicado'),
   '*Telefone:* '+(phone||'Não indicado'),
   '*Localização:* '+(location||'A confirmar'),
   '*Necessidade:* '+(details||'A detalhar pela equipa'),
   '*Prazo pretendido:* '+(timing||'A combinar'),
   '',
   '*Condições para análise:*',
   '• Este contacto é um pedido de orçamento, não constitui aceitação de proposta nem reserva de agenda.',
   '• O preço final será confirmado após análise dos requisitos e, quando necessário, visita técnica/levantamento no local.',
   '• Materiais/equipamentos, mão de obra, deslocação local e eventuais trabalhos adicionais serão discriminados na proposta.',
   '• A deslocação local será calculada conforme distância até ao cliente e confirmada antes da aprovação.',
   '• Transporte internacional, quando aplicável, será cotado separadamente por operador logístico, conforme peso, volume, origem, destino e modalidade.',
   '• Prazo, disponibilidade, garantia aplicável, forma de pagamento e validade da proposta serão confirmados no orçamento.',
   '',
   'Solicito a análise e o envio de uma proposta comercial. Obrigado.'
  ].join('\n');
  window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(msg),'_blank','noopener');
 }
 document.addEventListener('click',function(e){
  const btn=e.target.closest('[data-service-quote]');
  if(!btn)return;
  e.preventDefault();
  requestQuote(btn.dataset.serviceQuote||'Serviço',btn.dataset.description||'Orçamento personalizado');
 });
 window.DPEDRO_SERVICE_QUOTES={request:requestQuote};
})();