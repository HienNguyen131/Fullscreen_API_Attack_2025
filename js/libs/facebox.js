(function($) {
  $.facebox = function(data, klass) {
    $.facebox.loading();

    if (data && data.ajax)        fillFaceboxFromAjax(data.ajax, klass);
    else if (data && data.image)  fillFaceboxFromImage(data.image, klass);
    else if (data && data.div)    fillFaceboxFromHref(data.div, klass);
    else if ($.isFunction(data))  data.call($);
    else                          $.facebox.reveal(data, klass);
  };

  $.extend($.facebox, {
    settings: {
      opacity      : 0.2,
      overlay      : true,
      loadingImage : 'img/facebox/loading.gif',
      closeImage   : 'img/facebox/closelabel.png',
      imageTypes   : [ 'png', 'jpg', 'jpeg', 'gif' ],
      faceboxHtml  :
          '<div id="facebox" style="display:none;">' +
          '<div class="popup">' +
          '<div class="fbx-content"></div>' +
          '<a href="#" class="close"><img src="" title="close" class="close_image" /></a>' +
          '</div>' +
          '</div>'
    },

    loading: function() {
      init();
      if ($('#facebox .loading').length === 1) return true;

      showOverlay();

      $('#facebox .fbx-content')
          .empty()
          .append('<div class="loading"><img src="' + $.facebox.settings.loadingImage + '"/></div>');

      $('#facebox').css({
        top:  getPageScroll()[1] + (getPageHeight() / 10),
        left: $(window).width() / 2 - 205
      }).show();

      $(document).bind('keydown.facebox', function(e) {
        if (e.keyCode === 27) $.facebox.close();
        return true;
      });

      $(document).trigger('loading.facebox');
    },

    reveal: function(data, klass) {
      $(document).trigger('beforeReveal.facebox');
      if (klass) $('#facebox .fbx-content').addClass(klass);
      $('#facebox .fbx-content').append(data);
      $('#facebox .loading').remove();
      $('#facebox .fbx-content').children().show();

      $('#facebox').css('left',
          $(window).width() / 2 - ($('#facebox .popup').width() / 2)
      );

      $(document).trigger('reveal.facebox').trigger('afterReveal.facebox');
    },

    close: function() {
      $(document).trigger('close.facebox');
      return false;
    }
  });

  $.fn.facebox = function(settings) {
    if (!this.length) return this;
    init(settings);

    function clickHandler(e) {
      e.preventDefault();
      $.facebox.loading(true);

      var rel   = this.rel || '';
      var match = rel.match(/facebox\[?\.(\w+)\]?/);
      var klass = match ? match[1] : null;

      fillFaceboxFromHref(this.href, klass);
      return false;
    }

    return this.on('click.facebox', clickHandler);
  };

  // ===== Private =====
  function init(settings) {
    if ($.facebox.settings.inited) return true;
    $.facebox.settings.inited = true;

    $(document).trigger('init.facebox');
    makeCompatible();

    var imageTypes = $.facebox.settings.imageTypes.join('|');
    $.facebox.settings.imageTypesRegexp = new RegExp('\.(' + imageTypes + ')$', 'i');

    if (settings) $.extend($.facebox.settings, settings);
    $('body').append($.facebox.settings.faceboxHtml);

    var preload = [ new Image(), new Image() ];
    preload[0].src = $.facebox.settings.closeImage;
    preload[1].src = $.facebox.settings.loadingImage;

    $('#facebox .close').click($.facebox.close);
    $('#facebox .close_image').attr('src', $.facebox.settings.closeImage);
  }

  function getPageScroll() {
    var xScroll, yScroll;
    if (self.pageYOffset) {
      yScroll = self.pageYOffset; xScroll = self.pageXOffset;
    } else if (document.documentElement && document.documentElement.scrollTop) {
      yScroll = document.documentElement.scrollTop; xScroll = document.documentElement.scrollLeft;
    } else if (document.body) {
      yScroll = document.body.scrollTop; xScroll = document.body.scrollLeft;
    }
    return [xScroll, yScroll];
  }

  function getPageHeight() {
    if (self.innerHeight) return self.innerHeight;
    if (document.documentElement && document.documentElement.clientHeight) return document.documentElement.clientHeight;
    if (document.body) return document.body.clientHeight;
    return 600;
  }

  function makeCompatible() {
    var $s = $.facebox.settings;
    $s.loadingImage = $s.loading_image || $s.loadingImage;
    $s.closeImage   = $s.close_image   || $s.closeImage;
    $s.imageTypes   = $s.image_types   || $s.imageTypes;
    $s.faceboxHtml  = $s.facebox_html  || $s.faceboxHtml;
  }

  function fillFaceboxFromHref(href, klass) {
    if (/#/.test(href)) {
      var url    = window.location.href.split('#')[0];
      var target = href.replace(url,'');
      if (target === '#') return;
      var html = $(target).clone().show()[0].outerHTML;
      $.facebox.reveal(html, klass);
    } else if ($.facebox.settings.imageTypesRegexp.test(href)) {
      fillFaceboxFromImage(href, klass);
    } else {
      fillFaceboxFromAjax(href, klass);
    }
  }

  function fillFaceboxFromImage(href, klass) {
    var image = new Image();
    image.onload = function() {
      $.facebox.reveal('<div class="image"><img src="' + image.src + '" /></div>', klass);
    };
    image.onerror = function() {
      $.facebox.reveal('<div class="image">Không thể tải ảnh.</div>', klass);
    };
    image.src = href;
  }

  function fillFaceboxFromAjax(href, klass) {
    $.get(href, function(data) { $.facebox.reveal(data, klass); });
  }

  function skipOverlay() {
    return ($.facebox.settings.overlay === false || $.facebox.settings.opacity === null);
  }

  function showOverlay() {
    if (skipOverlay()) return;
    if (!$('#facebox_overlay').length) {
      $('body').append('<div id="facebox_overlay" class="facebox_hide"></div>');
    }

    $('#facebox_overlay')
        .hide()
        .addClass('facebox_overlayBG')
        .css('opacity', $.facebox.settings.opacity)
        .click(function(){ $(document).trigger('close.facebox'); })
        .show();
  }

  function hideOverlay() {
    if (skipOverlay()) return;
    $('#facebox_overlay')
        .hide()
        .removeClass('facebox_overlayBG')
        .addClass('facebox_hide')
        .remove();
  }

  $(document).bind('close.facebox', function() {
    $(document).unbind('keydown.facebox');
    $('#facebox').hide();
    $('#facebox .fbx-content').removeClass('loading').empty();
    $('#facebox .loading').remove();
    $(document).trigger('afterClose.facebox');
    hideOverlay();
  });

})(jQuery);
