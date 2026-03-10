/**
 * 古村意象.js
 * 左侧圆形导航交互，文字动画，背景切换
 * 基于原demo.js修改，移除黑色遮罩相关，保留核心幻灯片效果
 */

$('.slideshow').imagesLoaded({ background: true })
  .done(function() {
    // 隐藏loader (原demo有，这里保留但无loader)
    // $('.loader').addClass('is-loaded');  // 无loader，注释掉
    
    // 初始化变量
    var slideshow = $(".slideshow"),
      navigation = $(".navigation"),
      navigationItem = $(".navigation-item"),
      detailItem = $(".detail-item"),
      rotation,
      type = '_short';

    // 将每个headline的文字拆分为字母span (用于逐字动画)
    $('.headline').each(function() {
      $(this).html($(this).text().replace(/([^\x00-\x80]|\w)/g, "<span class='letter'>$&</span>"));
    });

    // 设置导航项的位置 (圆形布局)
    navigationItem.each(function(index, elem) {
      TweenMax.set(elem, {
        left: navigation.width() / 2 - navigationItem.width() / 2 - 10,
        rotation: 90 + (index * 360 / navigationItem.length),
        transformOrigin: "50% " + navigation.width() / 2 + "px"
      });
      TweenMax.set($(elem).find('.rotate-holder'), {
        text: String(index * 360 / navigationItem.length)
      });
      TweenMax.set($(elem).find('.background-holder'), {
        rotation: -90 - (index * 360 / navigationItem.length),
      });
    });
    
    // 获取当前旋转值
    function setTweenValues() {
      rotation = Number($(this).find('.rotate-holder').text());
    }

    // 执行切换动画
    function doTween(target) {
      var targetIndex = navigationItem.index(target),
        timeline = new TimelineMax();

      // 更新导航和详情项的active类
      navigationItem.each(function() {
        $(this).removeClass('active');
        if ($(this).index() == $(target).index()) {
          $(this).addClass('active');
        }
      });
      detailItem.each(function() {
        $(this).removeClass('active');
        if ($(this).index() == $(target).index()) {
          $(this).addClass('active');
        }
      });

      timeline
        .to(navigation, 0.6, {
          rotation: -rotation + type,
          transformOrigin: "50% 50%",
          ease: Sine.easeInOut
        })
        .staggerTo(navigationItem.find('.background-holder'), 0.6, {
          cycle: {
            rotation: function(index, element) {
              return -90 - Number($(element).prev('.rotate-holder').text()) + rotation + type;
            }
          },
          transformOrigin: "50% 50%",
          ease: Sine.easeInOut,
        }, 0, '-=0.6')
        .staggerFromTo($('.active').find('.letter'), 0.3, {
          autoAlpha: 0,
          x: -100,
        },
        {
          autoAlpha: 1,
          x: 0,
          ease: Sine.easeInOut,
        }, 0.025, '-=0.3')
        .fromTo($('.active').find('.background'), 0.9, {
          autoAlpha: 0,
          x: -100,
        },
        {
          autoAlpha: 1,
          x: 0,
          ease: Sine.easeInOut,
        }, 0.05, '+=0.3');
    }

    // 绑定鼠标进入和点击事件
    navigationItem.on('mouseenter', setTweenValues);
    navigationItem.on('click', function() { doTween($(this)); });

    // 初始显示slideshow以及第一个激活项的字母和背景
    TweenMax.to(slideshow, 1, { autoAlpha: 1 });
    TweenMax.to($('.active').find('.letter'), 0.7, { autoAlpha: 1, x: 0 });
    TweenMax.to($('.active').find('.background'), 0.7, { autoAlpha: 1, x: 0 });

  });

// 窗口resize快速刷新（仅demo环境，保留原样）
(function () {
  var width = window.innerWidth;
  window.addEventListener('resize', function () {
    if (window.innerWidth !== width) {
      window.location.reload(true);
    }
  });
})();