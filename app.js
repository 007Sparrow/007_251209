const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3006;

// 创建数据库文件（如果不存在）
const dbFile = path.join(__dirname, 'database.sqlite');
if (!fs.existsSync(dbFile)) {
  fs.writeFileSync(dbFile, '');
}

// 配置模板引擎
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 静态资源目录
app.use(express.static(path.join(__dirname, 'public')));

// 解析请求体
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// 配置会话
app.use(session({
  secret: 'milktea_secret_key',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } // 在生产环境中应设置为 true（HTTPS）
}));

// 模拟品牌数据
const brands = [
  { id: 1, name: '喜茶', description: '高端茶饮品牌' },
  { id: 2, name: '奈雪の茶', description: '茶饮与软欧包结合' },
  { id: 3, name: '蜜雪冰城', description: '平价茶饮连锁' },
  { id: 4, name: '茶百道', description: '四川知名茶饮' }
];

// 中间件：检查用户是否已登录
const checkAuth = (req, res, next) => {
  if (req.session.user) {
    res.locals.user = req.session.user;
  } else {
    res.locals.user = null;
  }
  next();
};

app.use(checkAuth);

// 路由定义
// 欢迎页 - 作为初始页面
app.get('/welcome', (req, res) => {
  // 如果用户未登录，显示欢迎页；已登录用户直接进入首页
  if (!req.session.user) {
    res.render('welcome', { title: '欢迎来到奶茶世界' });
  } else {
    res.redirect('/');
  }
});

// 设置默认访问路径为欢迎页
app.get('/', (req, res) => {
  // 如果是首次访问且未登录，重定向到欢迎页
  if (!req.session.user && !req.session.visited) {
    req.session.visited = true;
    return res.redirect('/welcome');
  }
  res.render('index', { title: '首页', brands });
});



// 首页
app.get('/', (req, res) => {
  res.render('index', { title: '首页', brands });
});

// 品牌页面
app.get('/brand/:id', (req, res) => {
  const brandId = parseInt(req.params.id);
  const brand = brands.find(b => b.id === brandId);
  
  if (!brand) {
    return res.status(404).render('error', { 
      title: '页面未找到', 
      message: '品牌不存在' 
    });
  }
  
  res.render('brand', { 
    title: `${brand.name} - 品牌详情`, 
    brand,
    products: [
      { id: 1, name: '经典奶茶', price: 12 },
      { id: 2, name: '珍珠奶茶', price: 15 },
      { id: 3, name: '椰果奶茶', price: 14 }
    ]
  });
});

// 注册页面
app.get('/register', (req, res) => {
  res.render('register', { title: '用户注册' });
});

// 处理注册表单
app.post('/register', (req, res) => {
  const { username, email, password } = req.body;
  
  // 简单验证
  if (!username || !email || !password) {
    return res.render('register', { 
      title: '用户注册', 
      error: '所有字段都是必填项' 
    });
  }
  
  // 这里应该保存到数据库，此处简化处理
  req.session.user = { username, email };
  res.redirect('/');
});

// 登录页面
app.get('/login', (req, res) => {
  res.render('login', { title: '用户登录' });
});

// 处理登录表单
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  // 简单验证
  if (!username || !password) {
    return res.render('login', { 
      title: '用户登录', 
      error: '用户名和密码不能为空' 
    });
  }
  
  // 这里应该查询数据库验证用户，此处简化处理
  req.session.user = { username };
  res.redirect('/');
});

// 登出
app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

// 联系我们页面
app.get('/contact', (req, res) => {
  res.render('contact', { title: '联系我们' });
});

// 处理联系表单
app.post('/contact', (req, res) => {
  const { name, email, message } = req.body;
  
  // 简单验证
  if (!name || !email || !message) {
    return res.render('contact', { 
      title: '联系我们', 
      error: '所有字段都是必填项' 
    });
  }
  
  // 这里应该保存到数据库，此处简化处理
  res.render('contact-success', { title: '提交成功' });
});

// 关于我们页面
app.get('/about', (req, res) => {
  res.render('about', { title: '关于我们' });
});

// 产品页面
app.get('/products', (req, res) => {
  res.render('products', { 
    title: '产品展示',
    products: [
      { id: 1, name: '经典奶茶', description: '传统口味，香浓可口', price: 12 },
      { id: 2, name: '珍珠奶茶', description: 'Q弹珍珠，口感丰富', price: 15 },
      { id: 3, name: '椰果奶茶', description: '椰香浓郁，清新爽口', price: 14 },
      { id: 4, name: '红豆奶茶', description: '红豆绵密，甜而不腻', price: 13 }
    ]
  });
});

// AJAX接口示例
app.get('/api/brands', (req, res) => {
  res.json(brands);
});

app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});