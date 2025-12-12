const sqlite = require('sqlite');
const sqlite3 = require('sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'database.sqlite');
let db;

/**
 * 初始化数据库连接和表结构
 */
async function initializeDatabase() {
    return new Promise((resolve, reject) => {
        // 创建数据库连接
        db = new sqlite3.Database(path.join(__dirname, 'database.sqlite'), (err) => {
            if (err) {
                console.error('数据库连接失败:', err.message);
                reject(err);
            } else {
                console.log('数据库连接成功');

                // 创建表结构
                db.serialize(() => {
                    // 创建用户表
                    db.run(`CREATE TABLE IF NOT EXISTS users (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        username TEXT UNIQUE NOT NULL,
                        email TEXT UNIQUE NOT NULL,
                        password TEXT NOT NULL
                    )`);

                    // 创建品牌表
                    db.run(`CREATE TABLE IF NOT EXISTS brands (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        name TEXT NOT NULL,
                        description TEXT
                    )`);

                    // 创建产品表
                    db.run(`CREATE TABLE IF NOT EXISTS products (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        name TEXT NOT NULL,
                        price REAL NOT NULL,
                        description TEXT,
                        brand_id INTEGER,
                        FOREIGN KEY (brand_id) REFERENCES brands (id)
                    )`);

                    // 创建联系留言表
                    db.run(`CREATE TABLE IF NOT EXISTS contacts (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        name TEXT NOT NULL,
                        email TEXT NOT NULL,
                        message TEXT NOT NULL,
                        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                    )`);

                    // 插入一些示例品牌数据（如果表为空）
                    const insertBrands = `
                        INSERT OR IGNORE INTO brands (id, name, description) VALUES 
                        (1, '喜茶', '高端茶饮品牌'),
                        (2, '奈雪の茶', '茶饮与软欧包结合'),
                        (3, '蜜雪冰城', '平价茶饮连锁'),
                        (4, '一点点', '台湾知名茶饮'),
                        (5, 'CoCo都可', '全球连锁茶饮品牌'),
                        (6, '贡茶', '源自台湾的茶饮品牌'),
                        (7, '书亦烧仙草', '以烧仙草为特色的茶饮'),
                        (8, '茶颜悦色', '长沙本土特色茶饮'),
                        (9, '沪上阿姨', '上海知名茶饮品牌'),
                        (10, '古茗', '浙江连锁茶饮品牌'),
                        (11, '益禾堂', '武汉起家的茶饮连锁'),
                        (12, '七分甜', '专注于鲜果茶的品牌')
                    `;
                    db.run(insertBrands);

                    resolve();
                });
            }
        });
    });
}

// 获取数据库实例
function getDb() {
    if (!db) {
        throw new Error('数据库尚未初始化，请先调用 initializeDatabase()');
    }
    return db;
}

function closeDatabase() {
    return new Promise((resolve, reject) => {
        if (db) {
            db.close((err) => {
                if (err) {
                    reject(err);
                } else {
                    console.log('数据库连接已关闭');
                    db = null;
                    resolve();
                }
            });
        } else {
            resolve();
        }
    });
}

// 导出函数
module.exports = {
    initializeDatabase,
    getDb,
    closeDatabase
};