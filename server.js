const http = require('http');
const fs = require('fs');
const path = require('path');
const net = require('net');

const PORT_MIN = 8000;
const PORT_MAX = 9999;

function checkPortAvailable(port) {
    return new Promise((resolve) => {
        const server = net.createServer();
        
        server.once('error', (err) => {
            if (err.code === 'EADDRINUSE') {
                resolve(false);
            } else {
                resolve(false);
            }
        });
        
        server.once('listening', () => {
            server.close();
            resolve(true);
        });
        
        server.listen(port);
    });
}

async function findAvailablePort() {
    const usedPorts = new Set();
    
    while (usedPorts.size < (PORT_MAX - PORT_MIN + 1)) {
        const port = Math.floor(Math.random() * (PORT_MAX - PORT_MIN + 1)) + PORT_MIN;
        
        if (usedPorts.has(port)) continue;
        usedPorts.add(port);
        
        const available = await checkPortAvailable(port);
        if (available) {
            return port;
        }
    }
    
    throw new Error('没有可用的端口');
}

const mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

function getContentType(filePath) {
    const extname = path.extname(filePath);
    return mimeTypes[extname] || 'application/octet-stream';
}

async function startServer() {
    const port = await findAvailablePort();
    console.log(`找到可用端口: ${port}`);
    
    const server = http.createServer((req, res) => {
        let filePath = path.join(__dirname, req.url === '/' ? 'index.html' : req.url);
        
        const extname = path.extname(filePath);
        if (!extname && !filePath.endsWith('/')) {
            filePath += '.html';
        }
        
        fs.readFile(filePath, (err, content) => {
            if (err) {
                if (err.code === 'ENOENT') {
                    res.writeHead(404, { 'Content-Type': 'text/html' });
                    res.end('<h1>404 页面未找到</h1>', 'utf-8');
                } else {
                    res.writeHead(500);
                    res.end(`服务器错误: ${err.code}`);
                }
            } else {
                res.writeHead(200, { 'Content-Type': getContentType(filePath) });
                res.end(content, 'utf-8');
            }
        });
    });
    
    server.listen(port, () => {
        console.log('========================================');
        console.log('         坦克大战游戏服务器启动成功！');
        console.log('========================================');
        console.log(`\n请在浏览器中访问: http://localhost:${port}`);
        console.log('\n操作说明:');
        console.log('  - WASD 或 方向键: 移动坦克');
        console.log('  - 鼠标左键: 发射炮弹');
        console.log('  - 鼠标右键: 无敌模式（按住不放）');
        console.log('\n========================================');
    });
    
    server.on('error', (err) => {
        console.error('服务器错误:', err);
    });
    
    return { server, port };
}

startServer().catch((err) => {
    console.error('启动服务器失败:', err);
    process.exit(1);
});
