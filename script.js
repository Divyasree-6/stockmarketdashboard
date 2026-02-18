let stocks = [
    { symbol: 'AAPL', name: 'Apple Inc.', price: 175.50, change: 2.50, changePercent: 1.45 },
    { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 140.20, change: -1.30, changePercent: -0.92 },
    { symbol: 'MSFT', name: 'Microsoft Corp.', price: 380.00, change: 5.20, changePercent: 1.39 },
    { symbol: 'AMZN', name: 'Amazon.com Inc.', price: 145.80, change: 3.10, changePercent: 2.17 },
    { symbol: 'TSLA', name: 'Tesla Inc.', price: 242.50, change: -8.20, changePercent: -3.27 },
    { symbol: 'META', name: 'Meta Platforms', price: 485.00, change: 12.50, changePercent: 2.65 }
];

let watchlist = JSON.parse(localStorage.getItem('stockWatchlist') || '["AAPL", "GOOGL", "MSFT"]');
let portfolio = JSON.parse(localStorage.getItem('portfolio') || '[]');
let currentStock = 'AAPL';

document.addEventListener('DOMContentLoaded', () => {
    displayWatchlist();
    displayPortfolio();
    displayNews();
    displayMovers();
    drawMainChart();
    startRealTimeUpdates();
});

function displayWatchlist() {
    const container = document.getElementById('watchlist');
    const watchedStocks = stocks.filter(s => watchlist.includes(s.symbol));
    
    container.innerHTML = watchedStocks.map(s => `
        <div class="watchlist-item" onclick="selectStock('${s.symbol}')">
            <div class="watchlist-item-header">
                <span class="stock-symbol">${s.symbol}</span>
                <span class="change ${s.change >= 0 ? 'positive' : 'negative'}">
                    ${s.change >= 0 ? '+' : ''}${s.changePercent.toFixed(2)}%
                </span>
            </div>
            <div class="stock-name">${s.name}</div>
            <div style="margin-top:8px;font-size:18px;font-weight:600;">$${s.price.toFixed(2)}</div>
        </div>
    `).join('');
}

function selectStock(symbol) {
    currentStock = symbol;
    const stock = stocks.find(s => s.symbol === symbol);
    
    document.getElementById('selectedStock').textContent = `${stock.symbol} - ${stock.name}`;
    document.getElementById('currentPrice').textContent = `$${stock.price.toFixed(2)}`;
    document.getElementById('priceChange').textContent = `${stock.change >= 0 ? '+' : ''}${stock.change.toFixed(2)} (${stock.changePercent >= 0 ? '+' : ''}${stock.changePercent.toFixed(2)}%)`;
    document.getElementById('priceChange').className = `change ${stock.change >= 0 ? 'positive' : 'negative'}`;
    
    document.getElementById('open').textContent = `$${(stock.price - 2.5).toFixed(2)}`;
    document.getElementById('high').textContent = `$${(stock.price + 0.7).toFixed(2)}`;
    document.getElementById('low').textContent = `$${(stock.price - 2.2).toFixed(2)}`;
    document.getElementById('volume').textContent = `${(Math.random() * 50 + 20).toFixed(1)}M`;
    
    drawMainChart();
}

function drawMainChart() {
    const canvas = document.getElementById('mainChart');
    const ctx = canvas.getContext('2d');
    
    canvas.width = canvas.offsetWidth;
    canvas.height = 300;
    
    const data = Array(50).fill(0).map((_, i) => {
        const stock = stocks.find(s => s.symbol === currentStock);
        return stock.price + (Math.random() - 0.5) * 10;
    });
    
    const max = Math.max(...data);
    const min = Math.min(...data);
    
    ctx.fillStyle = 'rgba(16, 185, 129, 0.1)';
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    
    data.forEach((val, i) => {
        const x = (canvas.width / (data.length - 1)) * i;
        const y = canvas.height - ((val - min) / (max - min)) * (canvas.height - 40);
        ctx.lineTo(x, y);
    });
    
    ctx.lineTo(canvas.width, canvas.height);
    ctx.closePath();
    ctx.fill();
    
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2;
    ctx.beginPath();
    
    data.forEach((val, i) => {
        const x = (canvas.width / (data.length - 1)) * i;
        const y = canvas.height - ((val - min) / (max - min)) * (canvas.height - 40);
        
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    
    ctx.stroke();
}

function displayPortfolio() {
    const container = document.getElementById('positions');
    
    if (portfolio.length === 0) {
        portfolio = [
            { symbol: 'AAPL', shares: 50, avgPrice: 170 },
            { symbol: 'GOOGL', shares: 30, avgPrice: 135 },
            { symbol: 'MSFT', shares: 40, avgPrice: 360 }
        ];
        localStorage.setItem('portfolio', JSON.stringify(portfolio));
    }
    
    let totalValue = 0;
    let totalChange = 0;
    
    container.innerHTML = portfolio.map(p => {
        const stock = stocks.find(s => s.symbol === p.symbol);
        const value = stock.price * p.shares;
        const change = (stock.price - p.avgPrice) * p.shares;
        const changePercent = ((stock.price - p.avgPrice) / p.avgPrice) * 100;
        
        totalValue += value;
        totalChange += change;
        
        return `
            <div class="position-item">
                <div class="position-info">
                    <div class="position-symbol">${p.symbol}</div>
                    <div class="position-shares">${p.shares} shares @ $${p.avgPrice}</div>
                </div>
                <div class="position-value">
                    <div class="position-price">$${value.toFixed(2)}</div>
                    <div class="change ${change >= 0 ? 'positive' : 'negative'}">
                        ${change >= 0 ? '+' : ''}${change.toFixed(2)} (${changePercent.toFixed(2)}%)
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    document.getElementById('portfolioValue').textContent = `$${totalValue.toFixed(2)}`;
    document.getElementById('portfolioChange').textContent = `${totalChange >= 0 ? '+' : ''}$${totalChange.toFixed(2)} (${((totalChange / totalValue) * 100).toFixed(2)}%)`;
    document.getElementById('portfolioChange').className = totalChange >= 0 ? 'positive' : 'negative';
}

function displayNews() {
    const news = [
        { title: 'Tech Stocks Rally on Strong Earnings', source: 'Bloomberg', time: '2h ago' },
        { title: 'Fed Signals Rate Cut in 2024', source: 'Reuters', time: '4h ago' },
        { title: 'Apple Announces New Product Line', source: 'CNBC', time: '6h ago' },
        { title: 'Market Reaches All-Time High', source: 'WSJ', time: '8h ago' },
        { title: 'Oil Prices Surge on Supply Concerns', source: 'Financial Times', time: '10h ago' }
    ];
    
    const container = document.getElementById('newsList');
    container.innerHTML = news.map(n => `
        <div class="news-item">
            <div class="news-title">${n.title}</div>
            <div class="news-source">${n.source} • ${n.time}</div>
        </div>
    `).join('');
}

function displayMovers() {
    const sorted = [...stocks].sort((a, b) => b.changePercent - a.changePercent);
    const container = document.getElementById('moversList');
    
    container.innerHTML = sorted.slice(0, 5).map(s => `
        <div class="mover-item">
            <div>
                <div style="font-weight:600;">${s.symbol}</div>
                <div style="font-size:12px;color:#8b92b0;">${s.name}</div>
            </div>
            <div style="text-align:right;">
                <div style="font-weight:600;">$${s.price.toFixed(2)}</div>
                <div class="change ${s.change >= 0 ? 'positive' : 'negative'}">
                    ${s.change >= 0 ? '+' : ''}${s.changePercent.toFixed(2)}%
                </div>
            </div>
        </div>
    `).join('');
}

function startRealTimeUpdates() {
    setInterval(() => {
        stocks.forEach(s => {
            const change = (Math.random() - 0.5) * 2;
            s.price = Math.max(1, s.price + change);
            s.change = (Math.random() - 0.5) * 5;
            s.changePercent = (s.change / s.price) * 100;
        });
        
        displayWatchlist();
        displayPortfolio();
        displayMovers();
        
        if (currentStock) {
            selectStock(currentStock);
        }
    }, 5000);
}

function addToWatchlist() {
    const symbol = prompt('Enter stock symbol (e.g., AAPL):');
    if (symbol && !watchlist.includes(symbol.toUpperCase())) {
        watchlist.push(symbol.toUpperCase());
        localStorage.setItem('stockWatchlist', JSON.stringify(watchlist));
        
        if (!stocks.find(s => s.symbol === symbol.toUpperCase())) {
            stocks.push({
                symbol: symbol.toUpperCase(),
                name: symbol.toUpperCase() + ' Inc.',
                price: Math.random() * 200 + 50,
                change: (Math.random() - 0.5) * 10,
                changePercent: (Math.random() - 0.5) * 5
            });
        }
        
        displayWatchlist();
    }
}

function addPosition() {
    const symbol = prompt('Enter stock symbol:');
    const shares = parseInt(prompt('Enter number of shares:'));
    const avgPrice = parseFloat(prompt('Enter average price:'));
    
    if (symbol && shares && avgPrice) {
        portfolio.push({ symbol: symbol.toUpperCase(), shares, avgPrice });
        localStorage.setItem('portfolio', JSON.stringify(portfolio));
        displayPortfolio();
    }
}

function changeTimeframe(tf) {
    document.querySelectorAll('.timeframe-btns button').forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');
    drawMainChart();
}

function filterMovers(type) {
    displayMovers();
}
