const { getDb } = require('../db');

class Brand {
    static async getAll() {
        const db = getDb();
        return new Promise((resolve, reject) => {
            db.all('SELECT * FROM brands', (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    static async findById(id) { // 💡 新增方法
        const db = getDb();
        return new Promise((resolve, reject) => {
            db.get('SELECT * FROM brands WHERE id = ?', [id], (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row);
                }
            });
        });
    }
    
    static async getPaginated(page, limit = 4) {
        const db = getDb();
        const offset = (page - 1) * limit;
        
        return new Promise((resolve, reject) => {
            // 获取总数量
            db.get('SELECT COUNT(*) as total FROM brands', (err, countRow) => {
                if (err) {
                    reject(err);
                } else {
                    // 获取分页数据
                    db.all('SELECT * FROM brands LIMIT ? OFFSET ?', [limit, offset], (err, rows) => {
                        if (err) {
                            reject(err);
                        } else {
                            const total = countRow.total;
                            const totalPages = Math.ceil(total / limit);
                            resolve({
                                brands: rows,
                                currentPage: page,
                                totalPages: totalPages,
                                totalBrands: total,
                                isLastPage: page >= totalPages
                            });
                        }
                    });
                }
            });
        });
    }
}


module.exports = Brand;