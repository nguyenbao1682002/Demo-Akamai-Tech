const express = require('express');
const axios = require('axios');
const path = require('path');
const app = express();

const ORIGIN_URL = 'http://127.0.0.1:8080';
const edgeCache = {};
let analyticsStats = { 
    totalRequests: 0, 
    cacheHits: 0, 
    cacheMisses: 0, 
    botsBlocked: 0, 
    wafBlocked: 0 
};

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/products', async (req, res) => {
    analyticsStats.totalRequests++;
    
    const isBot = req.query.bot === 'true';
    const isWaf = req.query.waf === 'true';
    const isFlashSale = req.query.flashsale === 'true';
    const country = req.query.country || 'US';
    const device = req.query.device || 'desktop';

    // 1. Akamai WAF (Chống SQL Injection / XSS)
    if (isWaf) {
        analyticsStats.wafBlocked++;
        return res.json({
            is_waf: true,
            message: "🛡️ Akamai WAF: Payload attack (SQL INSERT / UNION SELECT) detected at the perimeter. Successfully blocked!",
            cache_status: "WAF BLOCKED (403)",
            time_taken: "1ms",
            source: "Akamai Edge Security"
        });
    }

    // 2. Akamai Bot Manager
    if (isBot) {
        analyticsStats.botsBlocked++;
        return res.json({
            is_bot: true,
            message: "🤖 Akamai Bot Manager: Data scraping activity was detected and blocked!",
            cache_status: "BOT BLOCKED (403)",
            time_taken: "1ms",
            source: "Akamai Edge Security"
        });
    }

    // 3. Virtual Waiting Room
    if (isFlashSale) {
        return res.json({
            is_waiting_room: true,
            message: "🔥 Flash Sale is live! Managing traffic through the Virtual Waiting Room...",
            cache_status: "QUEUED",
            time_taken: "2ms",
            source: "Akamai Edge Waiting Room"
        });
    }

    const cacheKey = `products_${country}_${device}`;

    // 4. Edge Cache & Image Manager
    if (edgeCache[cacheKey]) {
        analyticsStats.cacheHits++;
        return res.json({
            products: edgeCache[cacheKey],
            cache_status: "HIT (Edge Cache)",
            time_taken: `${Math.floor(Math.random() * 3) + 2}ms`,
            source: `Akamai Edge Node (${country})`
        });
    }

    try {
        const response = await axios.get(`${ORIGIN_URL}/api/products`, {
            headers: { 'x-user-country': country }
        });

        // Tối ưu hóa ảnh qua Akamai Image Manager
        const processed = response.data.map(item => ({
            id: item.id,
            name: item.name,
            category: item.category,
            price: item.price,
            image_url: device === 'mobile' ? item.image_mobile : item.image_desktop,
            image_size: device === 'mobile' ? item.size_mobile : item.size_desktop,
            optimized: device === 'mobile' ? "Converted to WebP & compressed by 90%" : "Original HD Resolution"
        }));

        edgeCache[cacheKey] = processed;
        analyticsStats.cacheMisses++;

        res.json({
            products: processed,
            cache_status: "MISS (Origin Fetch)",
            time_taken: `${Math.floor(Math.random() * 150) + 350}ms`,
            source: "Origin Server (Dallas, USA)"
        });
    } catch (e) {
        res.status(500).json({ error: "Lỗi kết nối Origin" });
    }
});

// Admin APIs
app.post('/api/admin/purge', (req, res) => {
    for (const k in edgeCache) delete edgeCache[k];
    res.json({ message: "Fast Purge toàn cầu thành công!" });
});

app.post('/api/admin/reset', (req, res) => {
    for (const k in edgeCache) delete edgeCache[k];
    analyticsStats = { totalRequests: 0, cacheHits: 0, cacheMisses: 0, botsBlocked: 0, wafBlocked: 0 };
    res.json({ message: "Đã reset hệ thống!" });
});

app.get('/api/admin/stats', (req, res) => {
    const hitRate = analyticsStats.totalRequests > 0 
        ? ((analyticsStats.cacheHits / analyticsStats.totalRequests) * 100).toFixed(1) 
        : 0;
    res.json({ ...analyticsStats, hitRate: `${hitRate}%` });
});

app.listen(8081, () => console.log('Edge Server chạy tại http://localhost:8081'));