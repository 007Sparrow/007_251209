// 定义按钮颜色样式，与奶奶茶主题色一致
const buttonStyles = `
  .btn-info {
    --bs-btn-color: #fff;
    --bs-btn-bg: #ff9e6d;
    --bs-btn-border-color: #ff9e6d;
    --bs-btn-hover-color: #fff;
    --bs-btn-hover-bg: #ff8a55;
    --bs-btn-hover-border-color: #ff8a55;
    --bs-btn-focus-shadow-rgb: 255, 158, 109;
    --bs-btn-active-color: #fff;
    --bs-btn-active-bg: #ff8a55;
    --bs-btn-active-border-color: #ff8a55;
  }
`;

// 添加样式到页面
const styleSheet = document.createElement('style');
styleSheet.innerText = buttonStyles;
document.head.appendChild(styleSheet);

// 轮播图功能
class Carousel {
  constructor(element) {
    this.element = element;
    this.inner = element.querySelector('.carousel-inner');
    this.items = Array.from(element.querySelectorAll('.carousel-item'));
    this.indicators = Array.from(element.querySelectorAll('[data-bs-slide-to]'));
    this.currentIndex = 0;
    this.autoPlayInterval = null;
    this.autoPlayDelay = parseInt(this.element.getAttribute('data-bs-interval')) || 5000; // 使用 data-bs-interval 或默认 5 秒

    // 确保至少有一个激活项
    if (this.items.length > 0 && !this.items.some(item => item.classList.contains('active'))) {
      this.items[0].classList.add('active');
    }

    this.init();
  }

  init() {
    // 绑定控制按钮事件
    const prevBtn = this.element.querySelector('[data-bs-slide="prev"]');
    const nextBtn = this.element.querySelector('[data-bs-slide="next"]');

    if (prevBtn) prevBtn.addEventListener('click', (e) => {
      e.preventDefault();
      this.prev();
      this.resetAutoPlay();
    });

    if (nextBtn) nextBtn.addEventListener('click', (e) => {
      e.preventDefault();
      this.next();
      this.resetAutoPlay();
    });

    // 绑定指示器事件
    this.indicators.forEach((indicator, index) => {
      indicator.addEventListener('click', (e) => {
        e.preventDefault();
        this.goTo(parseInt(indicator.dataset.bsSlideTo));
        this.resetAutoPlay();
      });
    });

    // 自动播放
    this.startAutoPlay();
  }

  goTo(index) {
    if (index < 0 || index >= this.items.length || index === this.currentIndex) return;

    // 移除所有激活状态
    this.items[this.currentIndex].classList.remove('active');
    const currentIndicator = this.element.querySelector(`[data-bs-slide-to="${this.currentIndex}"]`);
    if (currentIndicator) {
      currentIndicator.classList.remove('active');
    }

    // 设置新的激活状态
    this.currentIndex = index;
    this.items[this.currentIndex].classList.add('active');
    const newIndicator = this.element.querySelector(`[data-bs-slide-to="${this.currentIndex}"]`);
    if (newIndicator) {
      newIndicator.classList.add('active');
    }
  }

  next() {
    const nextIndex = (this.currentIndex + 1) % this.items.length;
    this.goTo(nextIndex);
  }

  prev() {
    const prevIndex = (this.currentIndex - 1 + this.items.length) % this.items.length;
    this.goTo(prevIndex);
  }

  startAutoPlay() {
    // 清除现有的定时器
    if (this.autoPlayInterval) {
      clearInterval(this.autoPlayInterval);
    }

    // 设置新的定时器
    this.autoPlayInterval = setInterval(() => {
      this.next();
    }, this.autoPlayDelay);
  }

  resetAutoPlay() {
    // 重置自动播放定时器
    this.startAutoPlay();
  }
}

// 表单验证
class FormValidator {
  constructor(form) {
    this.form = form;
    this.inputs = form.querySelectorAll('input, textarea');
    this.init();
  }

  init() {
    this.inputs.forEach(input => {
      input.addEventListener('blur', () => this.validateField(input));
      input.addEventListener('input', () => this.clearError(input));
    });

    this.form.addEventListener('submit', (e) => this.validateForm(e));
  }

  validateField(field) {
    const value = field.value.trim();
    let isValid = true;
    let errorMessage = '';

    // 必填字段验证
    if (field.hasAttribute('required') && !value) {
      isValid = false;
      errorMessage = '此字段为必填项';
    }

    // 邮箱验证
    if (field.type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        isValid = false;
        errorMessage = '请输入有效的邮箱地址';
      }
    }

    // 用户名验证
    if (field.name === 'username' && value) {
      if (value.length < 3) {
        isValid = false;
        errorMessage = '用户名至少需要3个字符';
      }
    }

    // 密码验证
    if (field.name === 'password' && value) {
      if (value.length < 6) {
        isValid = false;
        errorMessage = '密码至少需要6个字符';
      }
    }

    this.showFieldStatus(field, isValid, errorMessage);
    return isValid;
  }

  showFieldStatus(field, isValid, message) {
    // 清除之前的状态
    field.classList.remove('is-valid', 'is-invalid');
    let feedback = field.parentNode.querySelector('.invalid-feedback');

    if (feedback) {
      feedback.remove();
    }

    if (isValid) {
      field.classList.add('is-valid');
    } else {
      field.classList.add('is-invalid');
      if (message) {
        feedback = document.createElement('div');
        feedback.className = 'invalid-feedback';
        feedback.textContent = message;
        field.parentNode.appendChild(feedback);
      }
    }
  }

  clearError(field) {
    field.classList.remove('is-invalid');
    const feedback = field.parentNode.querySelector('.invalid-feedback');
    if (feedback) {
      feedback.remove();
    }
  }

  validateForm(e) {
    let isFormValid = true;

    this.inputs.forEach(input => {
      if (!this.validateField(input)) {
        isFormValid = false;
      }
    });

    if (!isFormValid) {
      e.preventDefault();
    }
  }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function () {
  // 初始化轮播图
  const carouselElement = document.querySelector('.carousel');
  if (carouselElement) {
    new Carousel(carouselElement);
  }

  // 初始化表单验证
  const forms = document.querySelectorAll('form');
  forms.forEach(form => {
    new FormValidator(form);
  });

  // 注意：页面上的品牌加载功能已移至index.ejs中，此处不再重复实现
});