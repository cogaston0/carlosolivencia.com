(function(){
  var box=document.createElement('div');box.className='office-bg';box.setAttribute('aria-hidden','true');
  var v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','');
  v.poster='public/video/office-city.jpg';v.src='public/video/office-city.mp4';
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){v.autoplay=true}
  box.appendChild(v);document.body.prepend(box);
  if(v.autoplay){var p=v.play();if(p)p.catch(function(){})}
})();
