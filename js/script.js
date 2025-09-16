(function ($) {
  'use strict';


  var ASSETS = {
    loadingGif : 'img/facebox/loading.gif',
    closePng   : 'img/facebox/closelabel.png',
    soundMp3   : 'sound/mario-death.mp3',
    soundOgg   : 'sound/mario-death.ogg'
  };

  if ($.facebox && $.facebox.settings) {
    $.facebox.settings.loadingImage = ASSETS.loadingGif;
    $.facebox.settings.closeImage   = ASSETS.closePng;
  }


  (function injectFaceboxCSS(){
    var css =
        '#facebox{position:fixed;left:50%;transform:translateX(-50%);z-index:2147483647;text-align:left;}' +
        '#facebox_overlay{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:2147483646;}' +
        '#facebox .fbx-content{display:block!important;background:#fff!important;color:#111!important;width:420px!important;max-width:92vw!important;padding:16px 18px!important;border-radius:8px!important;line-height:1.45!important;}' +
        '#facebox .fbx-content *{color:inherit!important;}' +
        '#facebox .fbx-content img{display:block!important;max-width:100%!important;height:auto!important;margin:8px auto!important;}' +
        '#facebox .close{position:absolute;right:-10px;top:-10px;background:#fff;border-radius:999px;padding:2px;}';
    var s = document.createElement('style');
    s.type = 'text/css';
    s.appendChild(document.createTextNode(css));
    document.head.appendChild(s);
  })();


  var fbOpen = false;

  function requestFullScreen() {
    var el = document.documentElement;
    if (el.requestFullscreen) return el.requestFullscreen();
    if (el.webkitRequestFullscreen) return el.webkitRequestFullscreen(Element.ALLOW_KEYBOARD_INPUT);
    if (el.mozRequestFullScreen) return el.mozRequestFullScreen();
    if (el.msRequestFullscreen) return el.msRequestFullscreen();
    return Promise.reject(new Error('Fullscreen API not supported'));
  }

  function inFullscreen() {
    return !!(document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.mozFullScreenElement ||
        document.msFullscreenElement);
  }

  function playFailSound() {
    $('#__demo_fail_audio').remove();
    $('body').append(
        '<audio id="__demo_fail_audio" preload="auto" autoplay>' +
        '<source src="'+ASSETS.soundMp3+'" />' +
        '<source src="'+ASSETS.soundOgg+'" />' +
        '</audio>'
    );
  }

  function openPhishPopup() {
    playFailSound();
    if ($.fn.effect) {
      $('#spoofHeader').stop().effect('shake', { distance: 8, times: 3 }, 250, function () {
        $.facebox({ div: '#phished' });
      });
    } else {
      $.facebox({ div: '#phished' });
    }
  }


  $(function () {

    $('#spoofSite img').each(function () {
      var i = new Image();
      i.src = this.src;
    });

    (function preloadFaceboxAssets(){
      [ASSETS.loadingGif, ASSETS.closePng].forEach(function (u) {
        var i = new Image(); i.src = u;
      });
    })();


    if (window.BrowserDetect) {
      try {
        if (BrowserDetect.browser) $('html').addClass(BrowserDetect.browser.toLowerCase());
        if (BrowserDetect.OS) $('html').addClass(BrowserDetect.OS.toLowerCase());
      } catch(e){}
    }


    var errorStr = '';
    if (!window.fullscreenSupport) {
      errorStr = "Your browser does not support the Fullscreen API. Try Chrome/Firefox/Safari.";
    }


    (function () {
      var ignoreNextClick = false;
      var spoofHandlerAttached = false;

      function attachSpoofHandler() {
        if (spoofHandlerAttached) return;

        $('html').on('click.spoof', function (ev) {

          if (ignoreNextClick) { ignoreNextClick = false; return; }

          if ($(ev.target).closest('#facebox, #facebox_overlay, .close').length) return;

          if (fbOpen) {

            try { $(document).trigger('close.facebox'); } catch(_) {}
            fbOpen = false;
            setTimeout(openPhishPopup, 0);
            return;
          }

          openPhishPopup();
        });
        $('#spoofSite').on('click.spoofblock', 'a', function(e){
          if (inFullscreen()) e.preventDefault();
        });

        spoofHandlerAttached = true;
      }

      function detachSpoofHandler() {
        if (!spoofHandlerAttached) return;
        $('html').off('click.spoof');
        $('#spoofSite').off('click.spoofblock', 'a');
        spoofHandlerAttached = false;
      }


      $('html').off('click', '.spoofLink').on('click', '.spoofLink', function (e) {
        if (!inFullscreen()) {
          e.preventDefault();
          e.stopPropagation();
          if (!window.fullscreenSupport) {
            $.facebox(errorStr || 'Fullscreen not supported');
            return;
          }
          var p = requestFullScreen();
          if (p && p.catch) {
            p.catch(function(err){
              $.facebox('Không thể vào fullscreen: ' + (err && err.message ? err.message : err));
            });
          }
          $('#spoofSite').css({
            top: $('#spoofHeader').height() || 0,
            height: $(window).height()
          });
          ignoreNextClick = true;
          if (inFullscreen()) attachSpoofHandler();
        } else {
          e.preventDefault();
        }
      });


      function onFsChange() {
        var isFs = inFullscreen();
        $('html').toggleClass('fullscreened', isFs)
            .toggleClass('not-fullscreened', !isFs);
        if (isFs) {
          attachSpoofHandler();
        } else {
          detachSpoofHandler();
        }
      }


      $(document).off('fullscreenchange webkitfullscreenchange mozfullscreenchange MSFullscreenChange');
      $(document).on('fullscreenchange webkitfullscreenchange mozfullscreenchange MSFullscreenChange', onFsChange);

      onFsChange();

      $(document).on('reveal.facebox', function(){ fbOpen = true; });
      $(document).on('afterClose.facebox', function(){ fbOpen = false; });
    })();

  });

})(jQuery);
