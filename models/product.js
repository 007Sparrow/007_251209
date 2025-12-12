// models/product.js
const { getDb } = require('../db');

class Product {
    // 获取所有产品
    static async getAll() {
        const db = getDb();
        return new Promise((resolve, reject) => {
            db.all('SELECT * FROM products', (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    const processedProducts = rows.map(product => {
                        if (product.image && product.image instanceof Buffer) {
                            // 将二进制数据转换为base64格式的DataURL
                            const base64Image = product.image.toString('base64');
                            return {
                                ...product,
                                image: `data:image/jpeg;base64,${base64Image}`
                            };
                        } else {
                            // 如果没有图片数据，使用默认图片
                            return {
                                ...product,
                                image: '/images/milktea-placeholder.jpg'
                            };
                        }
                    });
                    console.log('Processed products:', processedProducts);
                    resolve(processedProducts);
                }
            });
        });
    }

    // 根据品牌ID查找产品
    static async findByBrand(brandId) {
        const db = getDb();
        return new Promise((resolve, reject) => {
            db.all('SELECT * FROM products WHERE brand_id = ?', [brandId], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    const processedProducts = rows.map(product => {
                        if (product.image && product.image instanceof Buffer) {
                            // 将二进制数据转换为base64格式的DataURL
                            const base64Image = product.image.toString('base64');
                            return {
                                ...product,
                                image: `data:image/jpeg;base64,${base64Image}`
                            };
                        } else {
                            // 如果没有图片数据，使用默认图片
                            return {
                                ...product,
                                image: '/images/milktea-placeholder.jpg'
                            };
                        }
                    });
                    console.log('Processed brand products:', processedProducts);
                    resolve(processedProducts);
                }
            });
        });
    }
}

module.exports = Product;