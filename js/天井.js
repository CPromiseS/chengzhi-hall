/**
 * 承志堂 · 天井科普交互
 * 完整保留转盘动画，适配3个导航项，并增加控制台日志便于调试
 */
$(document).ready(function () {
    console.log('初始化转盘...');
    $('.slideshow').imagesLoaded({ background: true })
        .done(function () {
            console.log('图片加载完成');
            var slideshow = $(".slideshow"),
                navigation = $(".navigation"),
                navigationItem = $(".navigation-item"),
                detailItem = $(".detail-item"),
                rotation,
                type = '_short';

            // 拆分headline字母（动画用）
            $('.headline').each(function () {
                $(this).html($(this).text().replace(/([^\x00-\x80]|\w)/g, "<span class='letter'>$&</span>"));
            });

            // 设置圆形导航位置（根据实际项目数量自动计算角度）
            navigationItem.each(function (index, elem) {
                var angle = 90 + (index * 360 / navigationItem.length);
                TweenMax.set(elem, {
                    left: navigation.width() / 2 - navigationItem.width() / 2 - 10,
                    rotation: angle,
                    transformOrigin: "50% " + navigation.width() / 2 + "px"
                });
                TweenMax.set($(elem).find('.rotate-holder'), {
                    text: String(index * 360 / navigationItem.length)
                });
                TweenMax.set($(elem).find('.background-holder'), {
                    rotation: -90 - (index * 360 / navigationItem.length),
                });
                console.log('导航项 ' + index + ' 角度: ' + angle);
            });

            // 获取当前旋转值（悬停时记录）
            function setTweenValues() {
                rotation = Number($(this).find('.rotate-holder').text());
                console.log('悬停记录旋转值: ' + rotation);
            }

            // 执行切换动画（核心转盘动画）
            function doTween(target) {
                var targetIndex = navigationItem.index(target),
                    timeline = new TimelineMax();

                console.log('切换到索引: ' + targetIndex);

                // 更新激活状态
                navigationItem.each(function () { $(this).removeClass('active'); });
                $(target).addClass('active');

                detailItem.each(function () {
                    $(this).removeClass('active');
                    var vid = $(this).find('video')[0];
                    if (vid && !vid.paused) {
                        vid.pause();
                        vid.currentTime = 0;
                    }
                });
                $(detailItem[targetIndex]).addClass('active');

                // 启动新激活的视频
                var activeVideo = $(detailItem[targetIndex]).find('video')[0];
                if (activeVideo) {
                    activeVideo.play().catch(e => console.log("视频自动播放被阻止，用户点击后可能播放"));
                }

                // 转盘旋转 + 字母/背景动画
                timeline
                    .to(navigation, 0.6, {
                        rotation: -rotation + type,
                        transformOrigin: "50% 50%",
                        ease: Sine.easeInOut
                    })
                    .staggerTo(navigationItem.find('.background-holder'), 0.6, {
                        cycle: {
                            rotation: function (index, element) {
                                var val = -90 - Number($(element).prev('.rotate-holder').text()) + rotation + type;
                                return val;
                            }
                        },
                        transformOrigin: "50% 50%",
                        ease: Sine.easeInOut,
                    }, 0, '-=0.6')
                    .staggerFromTo($('.active').find('.letter'), 0.3, {
                        autoAlpha: 0,
                        x: -100,
                    }, {
                        autoAlpha: 1,
                        x: 0,
                        ease: Sine.easeInOut,
                    }, 0.025, '-=0.3')
                    .fromTo($('.active').find('.background, .video-background'), 0.9, {
                        autoAlpha: 0,
                        x: -100,
                    }, {
                        autoAlpha: 1,
                        x: 0,
                        ease: Sine.easeInOut,
                    }, 0.05, '+=0.3')
                    .call(function() { console.log('动画完成'); });
            }

            // 绑定事件
            navigationItem.on('mouseenter', setTweenValues);
            navigationItem.on('click', function () { doTween($(this)); });

            // 初始显示
            TweenMax.to(slideshow, 1, { autoAlpha: 1 });
            TweenMax.to($('.active').find('.letter'), 0.7, { autoAlpha: 1, x: 0 });
            TweenMax.to($('.active').find('.background, .video-background'), 0.7, { autoAlpha: 1, x: 0 });

            // 启动初始视频（若有）
            var firstVideo = $('.detail-item.active').find('video')[0];
            if (firstVideo) firstVideo.play().catch(e => console.log("初始视频自动播放被阻止"));

            console.log('转盘初始化完成');
        });

    // 窗口resize时刷新（保持圆形布局精准）
    (function () {
        var width = window.innerWidth;
        window.addEventListener('resize', function () {
            if (window.innerWidth !== width) {
                console.log('窗口尺寸变化，刷新页面以重绘转盘');
                window.location.reload(true);
            }
        });
    })();
});