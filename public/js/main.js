// 轮播图功能
class Carousel {
  constructor(element) {
    this.element = element;
    this.inner = element.querySelector('.carousel-inner');
    this.items = Array.from(element.querySelectorAll('.carousel-item'));
    this.indicators = Array.from(element.querySelectorAll('.indicator'));
    this.currentIndex = 0;
    
    this.init();
  }
  
  init() {
    // 绑定控制按钮事件
    const prevBtn = this.element.querySelector('.prev');
    const nextBtn = this.element.querySelector('.next');
    
    if (prevBtn) prevBtn.addEventListener('click', () => this.prev());
    if (nextBtn) nextBtn.addEventListener('click', () => this.next());
    
    // 绑定指示器事件
    this.indicators.forEach((indicator, index) => {
      indicator.addEventListener('click', () => this.goTo(index));
    });
    
    // 自动播放
    this.startAutoPlay();
  }
  
  goTo(index) {
    if (index < 0 || index >= this.items.length) return;
    
    this.currentIndex = index;
    this.updateCarousel();
  }
  
  next() {
    this.currentIndex = (this.currentIndex + 1) % this.items.length;
    this.updateCarousel();
  }
  
  prev() {
    this.currentIndex = (this.currentIndex - 1 + this.items.length) % this.items.length;
    this.updateCarousel();
  }
  
  updateCarousel() {
    // 更新轮播项位置
    this.inner.style.transform = `translateX(-${this.currentIndex * 100}%)`;
    
    // 更新指示器状态
    this.indicators.forEach((indicator, index) => {
      if (index === this.currentIndex) {
        indicator.classList.add('active');
      } else {
        indicator.classList.remove('active');
      }
    });
  }
  
  startAutoPlay() {
    setInterval(() => {
      this.next();
    }, 5000); // 每5秒切换一次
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
document.addEventListener('DOMContentLoaded', function() {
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
  
  // AJAX示例
  const loadBrandsBtn = document.getElementById('load-brands');
  if (loadBrandsBtn) {
    loadBrandsBtn.addEventListener('click', function() {
      fetch('/api/brands')
        .then(response => response.json())
        .then(data => {
          const brandsList = document.getElementById('brands-list');
          brandsList.innerHTML = '';
          
          data.forEach(brand => {
            const brandItem = document.createElement('div');
            brandItem.className = 'col-md-3 mb-4';
            brandItem.innerHTML = `
              <div class="card">
                <div class="brand-card">
                  <div class="brand-logo">🍵</div>
                  <h5 class="brand-name">${brand.name}</h5>
                  <p>${brand.description}</p>
                  <a href="/brand/${brand.id}" class="btn btn-primary">查看详情</a>
                </div>
              </div>
            `;
            brandsList.appendChild(brandItem);
          });
        })
        .catch(error => {
          console.error('Error loading brands:', error);
        });
    });
  }
});