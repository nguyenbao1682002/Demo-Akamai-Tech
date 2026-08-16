const express = require('express');
const app = express();
const PORT = 8080;

const products = [
    {
        id: 1,
        name: "MacBook Pro 16 inch M3 Pro",
        category: "laptop",
        price_usd: 2499,
        price_vn: 62990000,
        image_desktop: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop",
        size_desktop: "1.4 MB",
        image_mobile: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&auto=format&fit=crop&q=60",
        size_mobile: "140 KB (WebP)"
    },
    {
        id: 2,
        name: "iPhone 15 Pro Max 256GB Titanium",
        category: "mobile",
        price_usd: 1199,
        price_vn: 34990000,
        image_desktop: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop",
        size_desktop: "1.2 MB",
        image_mobile: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&auto=format&fit=crop&q=60",
        size_mobile: "115 KB (WebP)"
    },
    {
        id: 3,
        name: "iPad Pro 12.9 inch M2 Wi-Fi",
        category: "tablet",
        price_usd: 1099,
        price_vn: 28990000,
        image_desktop: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=800&auto=format&fit=crop",
        size_desktop: "1.1 MB",
        image_mobile: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&auto=format&fit=crop&q=60",
        size_mobile: "110 KB (WebP)"
    },
    {
        id: 4,
        name: "Apple Watch Ultra 2 GPS + Cellular",
        category: "watch",
        price_usd: 799,
        price_vn: 21490000,
        image_desktop: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&auto=format&fit=crop",
        size_desktop: "980 KB",
        image_mobile: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=400&auto=format&fit=crop&q=60",
        size_mobile: "95 KB (WebP)"
    }
];

app.use(express.json());

app.get('/api/products', (req, res) => {
    const country = req.headers['x-user-country'] || 'US';
    const formatted = products.map(p => ({
        ...p,
        price: country === 'VN' ? p.price_vn.toLocaleString('vi-VN') + ' ₫' : '$' + p.price_usd.toLocaleString('en-US')
    }));
    res.json(formatted);
});

app.listen(PORT, () => console.log(`Origin Server chạy tại http://localhost:${PORT}`));