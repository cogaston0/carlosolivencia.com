(function(){
  // Paste each page address between the quotes. A blank one stays hidden.
  var social=[['X','x-twitter','https://x.com/cogaston'],['Facebook','facebook-f','https://www.facebook.com/profile.php?id=100069766781262'],['Instagram','instagram','https://www.instagram.com/carlos.olivencia/'],['LinkedIn','linkedin-in','https://www.linkedin.com/in/carlosolivencia/']];
  var cols=[
    ['Taxes',[['Tax Preparation','tax-preparation.html'],['Business Taxes','business-taxes.html'],['Self-Employed Taxes','self-employed-taxes.html'],['ITIN Applications','itin.html'],['IRS Letters','irs-letters.html']]],
    ['Documents',[['Document Preparation','document-preparation.html'],['Notary Services','notary-services.html'],['Translation Services','translation-services.html'],['Accounting Services','quickbooks-accounting.html'],['N-400 Interview Practice','n400-practice.html']]],
    ['Helpful links',[["IRS: Where's my refund",'https://www.irs.gov/wheres-my-refund'],['New York refund status','https://www.tax.ny.gov/pit/file/refund.htm'],['IRS: How to get an ITIN','https://www.irs.gov/tin/itin/how-to-apply-for-an-itin'],['IRS: Tax scams','https://www.irs.gov/help/tax-scams'],['USCIS: Form N-400','https://www.uscis.gov/n-400']]],
    ['About',[['Home','index.html'],['All Services','services.html'],['About Carlos','about.html'],['Contact','contact.html'],['Weekly Tax Desk','tax-updates.html'],['Login/Create account','client-login.html']]],
    ['Contact',[['917-530-0000','tel:+19175300000'],['cogaston@carlosolivencia.com','mailto:cogaston@carlosolivencia.com'],['P.O. Box 740162, Bronx, NY 10474','']]]
  ];
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
  var f=el('footer','site-footer'),top=el('div','sf-top'),icons=el('div','sf-social');
  top.appendChild(el('strong','','Carlos Olivencia'));
  social.filter(function(s){return s[2]}).forEach(function(s){
    var a=el('a');a.title=s[0];a.setAttribute('aria-label',s[0]);
    a.href=s[2];a.target='_blank';a.rel='noopener';
    var i=el('img');i.src='public/social/'+s[1]+'.svg';i.alt=s[0];a.appendChild(i);icons.appendChild(a);
  });
  top.appendChild(icons);f.appendChild(top);
  var grid=el('nav','sf-grid');
  cols.forEach(function(c){
    var d=el('div');d.appendChild(el('h4','',c[0]));
    c[1].forEach(function(l){
      var a=el(l[1]?'a':'span','',l[0]);
      if(l[1]){a.href=l[1];if(l[1].indexOf('https:')===0){a.target='_blank';a.rel='noopener'}}
      d.appendChild(a);
    });
    grid.appendChild(d);
  });
  f.appendChild(grid);f.appendChild(el('p','sf-copy','© 2026 Carlos Olivencia Professional Services'));
  var old=document.querySelector('body > footer');
  if(old)old.replaceWith(f);else document.body.appendChild(f);
})();
