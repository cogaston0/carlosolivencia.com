(function(){
  function make(cls){
    var a=document.createElement('a');
    a.href='pay.html';
    a.textContent='Pay Here';
    a.className=(cls||'')+' pay-here-btn';
    return a;
  }
  function add(){
    var links=document.querySelectorAll('a[href="client-login.html"]');
    links.forEach(function(l){
      if(l.parentNode.querySelector('.pay-here-btn'))return;
      var b=make(l.className);
      l.parentNode.insertBefore(b,l);
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
})();
