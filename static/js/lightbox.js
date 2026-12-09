document.addEventListener('DOMContentLoaded', function() {
  initLightbox();
});

function initLightbox(){
  let currentIndex = 0;
  let lightbox = document.querySelector('.lightbox');
  let lightboxImg = document.querySelector('.lightbox img');
  let next = document.querySelector('.lightbox-next');
  let prev = document.querySelector('.lightbox-prev');
  let close = document.querySelector('.lightbox-close');
  let loader1 = document.querySelector('.lightbox-loader div:first-child');
  let loader2 = document.querySelector('.lightbox-loader div:last-child');

  let triggers = document.querySelectorAll('.image-wrapper');
  for(let i = 0; i < triggers.length; i++){
    let trigger = triggers[i];
    trigger.addEventListener('click', function(){

      currentIndex = parseInt(trigger.getAttribute('data-index'));
      
      let colorAverage = trigger.getAttribute('data-color-average');

      lightbox.style.backgroundColor = colorAverage;

      updateLightbox();
      lightbox.setAttribute('data-open','');
    })
  }

  next.addEventListener('click',function(){ updateIndex(1) });
  prev.addEventListener('click',function(){ updateIndex(-1) });

  close.addEventListener('click',function(){ 
    lightbox.removeAttribute('data-open');
  });

  lightboxImg.addEventListener('load',function(){
    lightboxImg.setAttribute('data-loaded','');
  });

  document.onkeydown = function (e) {
    if(lightbox.hasAttribute('data-open')){
      let code = e.code;
      if(code == 'ArrowRight'){
        updateIndex(1)
      }else if(code == 'ArrowLeft'){
        updateIndex(-1)
      }else if(code == 'Escape'){
        lightbox.removeAttribute('data-open');
      }
    }

  };

  function updateIndex(dir){
    currentIndex += dir;
    if(currentIndex < 0){ currentIndex = triggers.length - 1}
    currentIndex = currentIndex % triggers.length;
    updateLightbox()
  }
  function updateLightbox(){
    let el = document.querySelector('.image-wrapper[data-index="'+currentIndex+'"]');
    let minSrc = el.getAttribute('data-mini-src');
    let src = el.getAttribute('data-src');
    let colorAverage = el.getAttribute('data-color-average');
    

    let transition = anime({
      targets: lightbox,
      background: colorAverage,
      easing: 'easeOutQuad',
      duration: 1000
    });

    lightboxImg.removeAttribute('data-loaded');

    lightboxImg.setAttribute('src',src);
    
  }

  let touchstartX = 0;
  let touchendX = 0;
      
  function checkDirection() {
    if (touchendX < touchstartX){updateIndex(1)};
    if (touchendX > touchstartX){updateIndex(-1)};
  }

  lightbox.addEventListener('touchstart', e => {
    touchstartX = e.changedTouches[0].screenX
  });


  lightbox.addEventListener('touchend', e => {
    touchendX = e.changedTouches[0].screenX
    checkDirection()
  });

}
