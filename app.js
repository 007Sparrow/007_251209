const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');
//const fs = require('fs');
const { initializeDatabase, getDb } = require('./db'); // 导入 db 模块





const app = express();
const PORT = process.env.PORT || 3006;
// const User = require('./models/user');
// const Brand = require('./models/brand');
// const Product = require('./models/product');

// 创建数据库文件（如果不存在）
// const dbFile = path.join(__dirname, 'database.sqlite');
// if (!fs.existsSync(dbFile)) {
//   fs.writeFileSync(dbFile, '');
// }

// 配置模板引擎
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 静态资源目录
//app.use(express.static(path.join(__dirname, 'images')));
app.use(express.static(path.join(__dirname, 'public')));

// 解析请求体
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// 配置会话
app.use(session({
  secret: 'milktea_secret_key',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false }
}));

// // 模拟品牌数据
// const brands = [
//   { id: 1, name: '喜茶', description: '高端茶饮品牌' },
//   { id: 2, name: '奈雪の茶', description: '茶饮与软欧包结合' },
//   { id: 3, name: '蜜雪冰城', description: '平价茶饮连锁' },
//   { id: 4, name: '茶百道', description: '四川知名茶饮' }
// ];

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


// 启动服务器
// 包装在一个异步函数中，确保数据库连接后再监听端口
async function startServer() {
  await initializeDatabase(); // 确保数据库已初始化并连接

  app.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
  });
}

startServer();

// 添加 welcome 页面路由
app.get('/welcome', (req, res) => {
  res.render('welcome', { title: '欢迎来到奶茶世界' });
});


// 路由定义
// 替换首页路由，从数据库获取品牌数据
app.get('/', async (req, res) => {
  // 如果是首次访问且未登录，重定向到欢迎页
  const Brand = require('./models/brand');
  if (!req.session.user && !req.session.visited) {
    req.session.visited = true;
    return res.redirect('/welcome');
  }

  try {
    const brands = await Brand.getAll(); // 💡 从数据库获取品牌
    res.render('index', { title: '首页', brands });
  } catch (error) {
    console.error('获取品牌失败:', error);
    res.render('error', { title: '错误', message: '无法加载品牌数据' });
  }
});



// 品牌页面
app.get('/api/brands', async (req, res) => { // ⚠️ 添加 async
  const Brand = require('./models/brand');
  try {
    const brands = await Brand.getAll(); // 💡 从数据库获取
    res.json(brands);
  } catch (error) {
    console.error('API 获取品牌失败:', error);
    res.status(500).json({ error: '无法获取品牌数据' });
  }
});


// app.js (替换或新增以下路由)
// 品牌详情页面
app.get('/brand/:id', async (req, res) => {
  // 💡 导入 Models
  const Brand = require('./models/brand');
  const Product = require('./models/product');

  const brandId = req.params.id;

  try {
    const brand = await Brand.findById(brandId); // 使用 Brand Model

    if (!brand) {
      return res.status(404).render('error', {
        title: '品牌未找到',
        message: '找不到指定的品牌'
      });
    }

    const products = await Product.findByBrand(brandId); // 使用 Product Model

    res.render('brand-detail', {
      title: brand.name,
      brand: brand,
      products: products
    });
  } catch (error) {
    console.error('获取品牌详情失败:', error);
    res.status(500).render('error', {
      title: '错误',
      message: '无法加载品牌详情'
    });
  }
});



// 注册页面
app.get('/register', (req, res) => {
  res.render('register', { title: '用户注册' });
});

// 处理注册表单
app.post('/register', async (req, res) => {
  const User = require('./models/user');
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.render('register', {
      title: '用户注册',
      error: '所有字段都是必填项'
    });
  }

  try {
    // 1. 检查用户是否已存在
    let userExists = await User.findByUsername(username);
    if (userExists) {
      return res.render('register', {
        title: '用户注册',
        error: '用户名已被占用'
      });
    }

    // 2. 创建新用户 
    await User.create(username, email, password);

    // 3. 登录会话
    req.session.user = { username, email };
    res.redirect('/');

  } catch (error) {
    console.error('注册失败:', error);
    res.render('register', {
      title: '用户注册',
      error: '注册过程中发生服务器错误'
    });
  }
});

// 登录页面
app.get('/login', (req, res) => {
  res.render('login', { title: '用户登录' });
});


// 处理登录表单
app.post('/login', async (req, res) => { // ⚠️ 注意 async
  const User = require('./models/user');
  const { username, password } = req.body;

  if (!username || !password) {
    return res.render('login', {
      title: '用户登录',
      error: '用户名和密码不能为空'
    });
  }

  try {
    // 1. 查询数据库验证用户
    const user = await User.findByUsername(username);

    // 2. 检查用户是否存在 且 密码是否匹配 (⚠️ 实际应用中需要比对加密密码)
    if (user && user.password === password) {
      req.session.user = { username: user.username, email: user.email };
      res.redirect('/');
    } else {
      return res.render('login', {
        title: '用户登录',
        error: '用户名或密码不正确'
      });
    }

  } catch (error) {
    console.error('登录失败:', error);
    res.render('login', {
      title: '用户登录',
      error: '登录过程中发生服务器错误'
    });
  }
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
app.post('/contact', async (req, res) => {
  const { name, email, message } = req.body;

  // 简单验证
  if (!name || !email || !message) {
    return res.render('contact', {
      title: '联系我们',
      error: '所有字段都是必填项'
    });
  }

  try {
    // 保存到数据库
    const db = getDb();
    await new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)',
        [name, email, message],
        function (err) {
          if (err) {
            reject(err);
          } else {
            resolve(this.lastID);
          }
        }
      );
    });

    // 显示成功页面
    res.render('contact-success', { title: '提交成功' });
  } catch (error) {
    console.error('保存联系留言失败:', error);
    res.render('contact', {
      title: '联系我们',
      error: '提交过程中发生服务器错误，请稍后重试'
    });
  }
});

// 关于我们页面
app.get('/about', (req, res) => {
  res.render('about', { title: '关于我们' });
});

// 产品页面
app.get('/products', async (req, res) => {
  const Product = require('./models/product');
  try {
    const products = await Product.getAll();
    res.render('products', {
      title: '产品展示',
      products: products
    });
  } catch (error) {
    console.error('获取产品失败:', error);
    res.render('error', { title: '错误', message: '无法加载产品数据' });
  }
});


// 分页获取品牌数据
app.get('/api/brands/page/:page', async (req, res) => {
  const page = parseInt(req.params.page) || 1;
  
  try {
    const Brand = require('./models/brand');
    const result = await Brand.getPaginated(page, 4);
    
    res.json(result);
  } catch (error) {
    console.error('获取品牌分页数据失败:', error);
    res.status(500).json({ error: '无法获取品牌数据' });
  }
});


