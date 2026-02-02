<template>
  <div class="timeline-container">
    <div class="section-header">
      <h2>何以徽州：历史脉络</h2>
      <p class="subtitle">唐宋至明清，北方移民、徽商兴起如何影响建筑风格演变</p>
    </div>

    <!-- 时间轴主体 -->
    <div class="timeline-wrapper">
      <!-- 时间标签 -->
      <div class="time-labels">
        <div 
          v-for="(period, index) in timelineData" 
          :key="index"
          :class="['time-label', { active: activeIndex === index }]"
          @click="goToSlide(index)"
        >
          <span class="dynasty">{{ period.dynasty }}</span>
          <span class="years">{{ period.years }}</span>
        </div>
      </div>

      <!-- Swiper 时间轴内容 -->
      <swiper
        ref="timelineSwiper"
        :slidesPerView="1"
        :spaceBetween="50"
        :centeredSlides="true"
        :loop="false"
        :speed="800"
        :effect="'slide'"
        :parallax="true"
        @slideChange="onSlideChange"
        class="timeline-swiper"
      >
        <swiper-slide
          v-for="(period, index) in timelineData"
          :key="index"
          :class="['timeline-slide', `period-${index}`]"
        >
          <div class="slide-content">
            <!-- 左侧：图片区域 -->
            <div class="image-container" :data-swiper-parallax="-200">
              <div class="image-wrapper">
                <div class="image-placeholder" :style="{
                  backgroundImage: period.image ? `url(${period.image})` : 'linear-gradient(135deg, #8B7355 0%, #A0522D 100%)',
                  backgroundColor: period.color
                }">
                  <div v-if="!period.image" class="placeholder-text">
                    {{ period.dynasty }}徽州建筑<br/>图片占位符
                  </div>
                  <div class="image-overlay">
                    <span class="image-caption">{{ period.imageCaption }}</span>
                  </div>
                </div>
              </div>
              <div class="period-tag" :style="{ backgroundColor: period.color }">
                {{ period.dynasty }}
              </div>
            </div>

            <!-- 右侧：文字内容 -->
            <div class="text-container" :data-swiper-parallax="100">
              <div class="period-header">
                <h3 class="period-title">{{ period.title }}</h3>
                <div class="period-meta">
                  <span class="duration">{{ period.duration }}</span>
                  <span class="key-events">关键事件: {{ period.keyEvents }}</span>
                </div>
              </div>

              <div class="period-content">
                <div class="description">
                  <p>{{ period.description }}</p>
                </div>

                <!-- 建筑特征 -->
                <div class="arch-features">
                  <h4>建筑特征演变：</h4>
                  <ul>
                    <li v-for="(feature, featureIndex) in period.features" :key="featureIndex">
                      <span class="feature-icon">🏛️</span>
                      {{ feature }}
                    </li>
                  </ul>
                </div>

                <!-- 影响因子 -->
                <div class="influence-factors">
                  <h4>主要影响因素：</h4>
                  <div class="factors-tags">
                    <span 
                      v-for="(factor, factorIndex) in period.factors" 
                      :key="factorIndex"
                      class="factor-tag"
                    >
                      {{ factor }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </swiper-slide>
      </swiper>

      <!-- 导航按钮 -->
      <div class="timeline-controls">
        <button 
          class="nav-btn prev-btn" 
          @click="slidePrev"
          :disabled="activeIndex === 0"
        >
          <svg width="24" height="24" viewBox="0 0 24 24">
            <path d="M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z"/>
          </svg>
          <span>上一时期</span>
        </button>
        
        <div class="timeline-progress">
          <div 
            class="progress-bar" 
            :style="{ width: `${((activeIndex + 1) / timelineData.length) * 100}%` }"
          ></div>
        </div>
        
        <button 
          class="nav-btn next-btn" 
          @click="slideNext"
          :disabled="activeIndex === timelineData.length - 1"
        >
          <span>下一时期</span>
          <svg width="24" height="24" viewBox="0 0 24 24">
            <path d="M8.59 16.59L10 18l6-6-6-6-1.41 1.41L13.17 12z"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- 时间线提示 -->
    <div class="timeline-hint">
      <span class="hint-text">← 拖动时间轴或点击时间标签查看不同时期 →</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Navigation, Parallax, EffectFade } from 'swiper'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/effect-fade'

// Swiper 模块
const modules = [Navigation, Parallax, EffectFade]

const timelineSwiper = ref(null)
const activeIndex = ref(0)

// 时间轴数据
const timelineData = ref([
  {
    dynasty: '唐代',
    years: '618-907',
    duration: '约300年',
    keyEvents: '北方移民南迁',
    title: '徽州建筑雏形期',
    description: '唐代北方移民南迁，带来了中原建筑技术，与当地干栏式建筑结合，形成徽派建筑早期雏形。建筑风格朴素，以实用为主。',
    features: [
      '木结构为主，夯土墙常见',
      '屋顶坡度较缓，覆盖小青瓦',
      '开始出现天井的雏形'
    ],
    factors: ['北方移民', '中原文化', '地理环境'],
    color: '#8B7355',
    image: '',
    imageCaption: '唐代徽州民居复原图'
  },
  {
    dynasty: '宋代',
    years: '960-1279',
    duration: '约320年',
    keyEvents: '程朱理学兴起',
    title: '风格形成期',
    description: '程朱理学兴起，强调礼制秩序，徽州建筑开始注重轴线对称和等级规制。砖雕、木雕工艺开始发展。',
    features: [
      '马头墙开始出现',
      '穿斗式结构普及',
      '装饰开始丰富'
    ],
    factors: ['程朱理学', '经济发展', '工艺进步'],
    color: '#A0522D',
    image: '',
    imageCaption: '宋代徽州书院建筑'
  },
  {
    dynasty: '元代',
    years: '1271-1368',
    duration: '约100年',
    keyEvents: '民族融合',
    title: '融合演变期',
    description: '蒙古文化影响下，建筑出现了一些新的元素，但徽派主体风格保持稳定，装饰更加多样化。',
    features: [
      '保留宋代形制',
      '装饰融合多元文化',
      '砖石使用增多'
    ],
    factors: ['民族融合', '贸易发展', '技术进步'],
    color: '#8B4513',
    image: '',
    imageCaption: '元代徽州寺庙建筑'
  },
  {
    dynasty: '明代',
    years: '1368-1644',
    duration: '约280年',
    keyEvents: '徽商崛起',
    title: '鼎盛发展期',
    description: '徽商崛起带来财富积累，建筑规模扩大，装饰豪华，"三雕"艺术达到顶峰，形成完整的徽派建筑体系。',
    features: [
      '"三雕"技艺成熟',
      '天井制度完善',
      '建筑组合更复杂'
    ],
    factors: ['徽商财富', '文化繁荣', '宗族制度'],
    color: '#D2691E',
    image: '',
    imageCaption: '明代徽商大宅'
  },
  {
    dynasty: '清代',
    years: '1644-1912',
    duration: '约270年',
    keyEvents: '建筑定型',
    title: '成熟定型期',
    description: '徽派建筑风格完全定型，形成严格的营造法则。虽受西洋建筑影响，但主体风格保持传统。',
    features: [
      '形制规范化',
      '装饰程式化',
      '园林艺术成熟'
    ],
    factors: ['传统固化', '西风东渐', '工艺传承'],
    color: '#CD853F',
    image: '',
    imageCaption: '清代徽州园林宅第'
  }
])

const onSlideChange = (swiper) => {
  activeIndex.value = swiper.activeIndex
}

const goToSlide = (index) => {
  if (timelineSwiper.value && timelineSwiper.value.swiper) {
    timelineSwiper.value.swiper.slideTo(index)
  }
}

const slidePrev = () => {
  if (timelineSwiper.value && timelineSwiper.value.swiper) {
    timelineSwiper.value.swiper.slidePrev()
  }
}

const slideNext = () => {
  if (timelineSwiper.value && timelineSwiper.value.swiper) {
    timelineSwiper.value.swiper.slideNext()
  }
}

onMounted(() => {
  // 初始化完成后的逻辑
})
</script>

<style scoped>
.timeline-container {
  padding: 60px 20px;
  background: linear-gradient(135deg, #f5f1eb 0%, #f0e6d6 100%);
  min-height: 100vh;
}

.section-header {
  text-align: center;
  margin-bottom: 50px;
}

.section-header h2 {
  font-size: 2.5rem;
  color: #2c3e50;
  margin-bottom: 10px;
  position: relative;
  display: inline-block;
}

.section-header h2::after {
  content: '';
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 80px;
  height: 3px;
  background: linear-gradient(90deg, #8B7355, #D2691E);
  border-radius: 2px;
}

.subtitle {
  font-size: 1.1rem;
  color: #7f8c8d;
  margin-top: 20px;
}

.timeline-wrapper {
  max-width: 1200px;
  margin: 0 auto;
  position: relative;
}

/* 时间标签样式 */
.time-labels {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-bottom: 40px;
  flex-wrap: wrap;
}

.time-label {
  padding: 12px 24px;
  background: white;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  border: 2px solid transparent;
  text-align: center;
  min-width: 120px;
}

.time-label:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

.time-label.active {
  border-color: #D2691E;
  background: linear-gradient(135deg, #fff8f0, #ffe8d6);
}

.time-label.active .dynasty {
  color: #D2691E;
  font-weight: 600;
}

.dynasty {
  display: block;
  font-size: 1.2rem;
  font-weight: 500;
  color: #2c3e50;
  margin-bottom: 4px;
}

.years {
  display: block;
  font-size: 0.9rem;
  color: #7f8c8d;
}

/* Swiper 样式 */
.timeline-swiper {
  height: 600px;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(139, 115, 85, 0.2);
}

.timeline-slide {
  height: 100%;
  background: white;
}

.slide-content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  height: 100%;
  padding: 30px;
  gap: 40px;
}

/* 左侧图片区域 */
.image-container {
  position: relative;
  height: 100%;
}

.image-wrapper {
  height: 100%;
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.image-placeholder {
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.placeholder-text {
  color: rgba(255, 255, 255, 0.8);
  text-align: center;
  font-size: 1.2rem;
  padding: 20px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 10px;
  backdrop-filter: blur(5px);
}

.image-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 15px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
  color: white;
}

.image-caption {
  font-size: 0.9rem;
  opacity: 0.9;
}

.period-tag {
  position: absolute;
  top: 20px;
  left: 20px;
  padding: 8px 20px;
  border-radius: 20px;
  color: white;
  font-weight: 600;
  font-size: 0.9rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}

/* 右侧文字区域 */
.text-container {
  overflow-y: auto;
  padding-right: 10px;
}

.period-header {
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 2px solid #f0e6d6;
}

.period-title {
  font-size: 2rem;
  color: #2c3e50;
  margin-bottom: 10px;
}

.period-meta {
  display: flex;
  gap: 20px;
  font-size: 0.95rem;
  color: #7f8c8d;
}

.duration::before {
  content: '🕰️ ';
}

.key-events::before {
  content: '📜 ';
}

.description {
  margin-bottom: 30px;
  line-height: 1.8;
  color: #555;
  font-size: 1.05rem;
}

.arch-features h4,
.influence-factors h4 {
  color: #2c3e50;
  margin-bottom: 15px;
  font-size: 1.2rem;
  display: flex;
  align-items: center;
}

.arch-features h4::before {
  content: '🏛️';
  margin-right: 10px;
}

.arch-features ul {
  list-style: none;
  padding: 0;
}

.arch-features li {
  padding: 8px 0;
  padding-left: 30px;
  position: relative;
  color: #666;
}

.feature-icon {
  position: absolute;
  left: 0;
  top: 8px;
}

.influence-factors {
  margin-top: 30px;
}

.factors-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.factor-tag {
  padding: 6px 15px;
  background: linear-gradient(135deg, #f0e6d6, #e8d8c4);
  border-radius: 15px;
  font-size: 0.9rem;
  color: #8B7355;
  border: 1px solid #d4c4a8;
}

/* 导航控制 */
.timeline-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 40px;
  padding: 0 20px;
}

.nav-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 25px;
  background: white;
  border: 2px solid #e0d6c2;
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.95rem;
  color: #8B7355;
  font-weight: 500;
}

.nav-btn:hover:not(:disabled) {
  background: #f8f4e9;
  border-color: #D2691E;
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(210, 105, 30, 0.1);
}

.nav-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.nav-btn svg {
  fill: currentColor;
}

.timeline-progress {
  flex: 1;
  height: 6px;
  background: #f0e6d6;
  border-radius: 3px;
  margin: 0 30px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #8B7355, #D2691E);
  border-radius: 3px;
  transition: width 0.5s ease;
}

/* 提示文字 */
.timeline-hint {
  text-align: center;
  margin-top: 30px;
  opacity: 0.7;
  animation: pulse 2s infinite;
}

.hint-text {
  font-size: 0.9rem;
  color: #7f8c8d;
}

@keyframes pulse {
  0%, 100% { opacity: 0.7; }
  50% { opacity: 0.9; }
}

/* 响应式设计 */
@media (max-width: 992px) {
  .slide-content {
    grid-template-columns: 1fr;
    gap: 30px;
  }
  
  .timeline-swiper {
    height: auto;
    min-height: 800px;
  }
  
  .image-container {
    height: 300px;
  }
}

@media (max-width: 768px) {
  .section-header h2 {
    font-size: 2rem;
  }
  
  .timeline-controls {
    flex-direction: column;
    gap: 20px;
  }
  
  .timeline-progress {
    width: 100%;
    margin: 10px 0;
  }
  
  .time-label {
    padding: 8px 16px;
    min-width: 100px;
  }
  
  .timeline-swiper {
    border-radius: 15px;
  }
}

@media (max-width: 480px) {
  .slide-content {
    padding: 20px;
  }
  
  .period-title {
    font-size: 1.6rem;
  }
  
  .time-labels {
    gap: 10px;
  }
  
  .nav-btn {
    padding: 10px 20px;
    font-size: 0.9rem;
  }
}
</style>