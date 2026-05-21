let products = [];
let currentEditId = null;
let billItems = [];
let salesChart = null;
const TAX_RATE = 18;

document.querySelectorAll('.navbar-link[data-tab]').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        showTab(link.dataset.tab);
        document.querySelectorAll('.navbar-link[data-tab]').forEach(l => l.classList.remove('active'));
        link.classList.add('active');
    });
});

function showTab(name) {
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.getElementById(name).classList.add('active');
    if (name === 'dashboard') updateDashboard();
    if (name === 'orders') loadOrders();
    if (name === 'ai') loadAIInsights();
}

function init() {
    fetchProducts();
    fetchStats();
}

function fetchProducts() {
    fetch('/api/products')
        .then(r => r.json())
        .then(data => {
            products = data.map(p => ({
                id: String(p.product_id || p._id),
                name: p.name,
                category: p.category,
                price: parseFloat(p.price),
                stock: parseInt(p.stock)
            }));
            renderProducts();
            updateProductOptions();
            renderInventory();
            updateDashboard();
        });
}

function fetchStats() {
    fetch('/api/stats')
        .then(r => r.json())
        .then(data => {
            document.getElementById('totalSales').textContent = `₹${(data.total_sales || 0).toFixed(2)}`;
            const rate = data.tax_rate || TAX_RATE;
            const taxLabel = document.getElementById('taxRateLabel');
            if (taxLabel) taxLabel.textContent = rate;
            renderSalesChart(data.recent_orders || data.recent_bills || []);
        });
}

function renderSalesChart(bills) {
    const ctx = document.getElementById('salesChart');
    if (!ctx) return;
    const labels = bills.map((b, i) => b.timestamp ? b.timestamp.slice(0, 10) : `Bill ${i + 1}`).reverse();
    const values = bills.map(b => b.total).reverse();
    if (salesChart) salesChart.destroy();
    salesChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels.length ? labels : ['No sales yet'],
            datasets: [{ label: 'Sales (₹)', data: values.length ? values : [0], backgroundColor: '#2196f3' }]
        },
        options: { plugins: { legend: { labels: { color: '#e0e0e0' } } }, scales: { x: { ticks: { color: '#aaa' } }, y: { ticks: { color: '#aaa' } } } }
    });
}

function addProduct() {
    const name = document.getElementById('productName').value;
    const category = document.getElementById('productCategory').value;
    const price = parseFloat(document.getElementById('productPrice').value);
    const stock = parseInt(document.getElementById('productStock').value);
    if (!name || !category || isNaN(price) || isNaN(stock) || stock < 0) {
        alert('Please fill all fields correctly');
        return;
    }
    fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, category, price, stock })
    }).then(() => {
        document.getElementById('productName').value = '';
        document.getElementById('productCategory').value = '';
        document.getElementById('productPrice').value = '';
        document.getElementById('productStock').value = '';
        fetchProducts();
    });
}

function renderProducts() {
    const tbody = document.getElementById('productsTableBody');
    tbody.innerHTML = '';
    products.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${product.name}</td>
            <td>${product.category}</td>
            <td>₹${product.price.toFixed(2)}</td>
            <td>${product.stock}</td>
            <td>
                <button class="btn btn-primary" onclick="editProduct('${product.id}')">Edit</button>
                <button class="btn btn-danger" onclick="deleteProduct('${product.id}')">Delete</button>
            </td>`;
        tbody.appendChild(row);
    });
}

function searchProducts() {
    const term = document.getElementById('productSearch').value.toLowerCase();
    const tbody = document.getElementById('productsTableBody');
    tbody.innerHTML = '';
    products.filter(p => p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term))
        .forEach(product => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${product.name}</td>
                <td>${product.category}</td>
                <td>₹${product.price.toFixed(2)}</td>
                <td>${product.stock}</td>
                <td>
                    <button class="btn btn-primary" onclick="editProduct('${product.id}')">Edit</button>
                    <button class="btn btn-danger" onclick="deleteProduct('${product.id}')">Delete</button>
                </td>`;
            tbody.appendChild(row);
        });
}

function editProduct(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;
    currentEditId = id;
    document.getElementById('editProductName').value = product.name;
    document.getElementById('editProductCategory').value = product.category;
    document.getElementById('editProductPrice').value = product.price;
    document.getElementById('editModal').style.display = 'block';
}

function updateProduct() {
    const name = document.getElementById('editProductName').value;
    const category = document.getElementById('editProductCategory').value;
    const price = parseFloat(document.getElementById('editProductPrice').value);
    if (!name || !category || isNaN(price)) {
        alert('Please fill all fields');
        return;
    }
    fetch(`/api/products/${currentEditId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, category, price })
    }).then(() => { closeModal(); fetchProducts(); });
}

function deleteProduct(id) {
    if (!confirm('Delete this product?')) return;
    fetch(`/api/products/${id}`, { method: 'DELETE' }).then(() => fetchProducts());
}

function closeModal() {
    document.getElementById('editModal').style.display = 'none';
}

function updateProductOptions() {
    ['inventoryProduct', 'billProduct'].forEach(selId => {
        const sel = document.getElementById(selId);
        sel.innerHTML = '<option value="">Select product</option>';
        products.forEach(p => {
            const opt = document.createElement('option');
            opt.value = p.id;
            opt.textContent = `${p.name} (stock: ${p.stock}, ₹${p.price})`;
            sel.appendChild(opt);
        });
    });
}

function updateInventory() {
    const productId = document.getElementById('inventoryProduct').value;
    const quantity = parseInt(document.getElementById('inventoryQuantity').value);
    const action = document.getElementById('inventoryAction').value;
    if (!productId || isNaN(quantity) || quantity <= 0) {
        alert('Select product and valid quantity');
        return;
    }
    const delta = action === 'add' ? quantity : -quantity;
    fetch('/inventory/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `product_id=${encodeURIComponent(productId)}&quantity=${delta}`
    })
        .then(r => r.json())
        .then(data => {
            if (data.error) alert(data.error);
            else fetchProducts();
        });
}

function renderInventory() {
    const tbody = document.getElementById('inventoryTableBody');
    tbody.innerHTML = '';
    products.forEach(p => {
        const row = document.createElement('tr');
        const status = p.stock < 10 ? '<span style="color:#ff6b6b">Low Stock</span>' : 'In Stock';
        row.innerHTML = `<td>${p.name}</td><td>${p.stock}</td><td>${p.category}</td><td>₹${(p.price * p.stock).toFixed(2)}</td><td>${status}</td>`;
        tbody.appendChild(row);
    });
}

function addToBill() {
    const productId = document.getElementById('billProduct').value;
    const quantity = parseInt(document.getElementById('billQuantity').value);
    const product = products.find(p => p.id === productId);
    if (!product || isNaN(quantity) || quantity <= 0) {
        alert('Invalid product or quantity');
        return;
    }
    if (product.stock < quantity) {
        alert('Not enough stock');
        return;
    }
    const existing = billItems.find(i => i.productId === productId);
    if (existing) existing.quantity += quantity;
    else billItems.push({ productId, name: product.name, price: product.price, quantity });
    renderBill();
}

function renderBill() {
    const container = document.getElementById('billItems');
    container.innerHTML = '';
    let subtotal = 0;
    billItems.forEach((item, idx) => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        const div = document.createElement('div');
        div.className = 'bill-item';
        div.innerHTML = `<strong>${item.name}</strong> — ₹${item.price} × ${item.quantity} = ₹${itemTotal.toFixed(2)}
            <button class="btn btn-danger" onclick="removeFromBill(${idx})">Remove</button>`;
        container.appendChild(div);
    });
    const tax = subtotal * TAX_RATE / 100;
    const total = subtotal + tax;
    document.getElementById('billSubtotal').textContent = subtotal.toFixed(2);
    document.getElementById('billTax').textContent = tax.toFixed(2);
    document.getElementById('totalAmount').textContent = total.toFixed(2);
    const has = billItems.length > 0;
    document.getElementById('billSummary').style.display = has ? 'block' : 'none';
    document.getElementById('processBillBtn').style.display = has ? 'inline-block' : 'none';
    document.getElementById('clearBillBtn').style.display = has ? 'inline-block' : 'none';
}

function removeFromBill(idx) {
    billItems.splice(idx, 1);
    renderBill();
}

function processBill() {
    const paymentMethod = document.getElementById('paymentMethod').value;
    fetch('/billing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: billItems, payment_method: paymentMethod })
    })
        .then(r => r.json())
        .then(data => {
            if (data.error) { alert(data.error); return; }
            let html = '';
            if (data.qr_code_base64) {
                html = `<p><b>Order #${data.order_id} — Scan to pay ₹${data.total}</b></p>
                    <img src="data:image/png;base64,${data.qr_code_base64}" alt="QR" style="max-width:200px">`;
            } else if (data.order_id) {
                html = `<p><b>Order #${data.order_id}</b> — Subtotal ₹${data.subtotal}, Tax ₹${data.tax}, Total ₹${data.total}</p>`;
            }
            document.getElementById('qrCodeContainer').innerHTML = html;
            alert(`${data.message}\nSubtotal: ₹${data.subtotal}\nTax (${data.tax_rate}%): ₹${data.tax}\nTotal: ₹${data.total}`);
            clearBill();
            fetchProducts();
            fetchStats();
        });
}

function clearBill() {
    billItems = [];
    document.getElementById('qrCodeContainer').innerHTML = '';
    renderBill();
}

function updateDashboard() {
    const totalProducts = products.length;
    const totalValue = products.reduce((s, p) => s + p.price * p.stock, 0);
    const lowStock = products.filter(p => p.stock < 10);
    document.getElementById('totalProducts').textContent = totalProducts;
    document.getElementById('totalValue').textContent = `₹${totalValue.toFixed(2)}`;
    document.getElementById('lowStock').textContent = lowStock.length;
    const alertEl = document.getElementById('lowStockAlert');
    alertEl.innerHTML = lowStock.length
        ? `<div class="alert"><b>Low stock:</b> ${lowStock.map(p => `${p.name} (${p.stock})`).join(', ')}</div>`
        : '';
}

function loadOrders() {
    const el = document.getElementById('ordersList');
    el.innerHTML = '<p>Loading orders...</p>';
    fetch('/api/orders')
        .then(r => r.json())
        .then(orders => {
            if (!orders.length) {
                el.innerHTML = '<p>No orders yet.</p>';
                return;
            }
            el.innerHTML = orders.map(o => {
                const items = (o.items || []).map(i =>
                    `${i.product_name} × ${i.quantity} = ₹${i.subtotal}`
                ).join('<br>');
                return `<div class="ai-card">
                    <b>Order #${o.order_id}</b> — ${o.order_date || ''}<br>
                    Subtotal: ₹${o.subtotal} | Tax: ₹${o.tax} | Total: ₹${o.total} (${o.payment_method})<br>
                    ${items}
                </div>`;
            }).join('');
        })
        .catch(() => { el.innerHTML = '<p>Failed to load orders.</p>'; });
}

function loadAIInsights() {
    const el = document.getElementById('aiResults');
    el.innerHTML = '<p>Loading AI insights...</p>';
    Promise.all([
        fetch('/ml/demand_forecast').then(r => r.json()),
        fetch('/ml/recommend').then(r => r.json()),
        fetch('/ml/anomaly').then(r => r.json()),
        fetch('/ml/price_opt').then(r => r.json()),
        fetch('/ml/inventory_opt').then(r => r.json())
    ]).then(([forecast, rec, anomaly, price, inv]) => {
        let html = '';
        html += '<div class="ai-card"><b>Demand Forecast</b><ul>';
        (forecast.forecast || []).slice(0, 5).forEach(f => {
            html += `<li>${f.product_name}: predicted demand ${f.predicted_demand} (stock: ${f.current_stock})</li>`;
        });
        html += '</ul></div>';
        html += '<div class="ai-card"><b>Recommendations</b><ul>';
        (rec.recommendations || []).forEach(r => {
            html += `<li>${r.name} — ${r.reason}</li>`;
        });
        html += '</ul></div>';
        html += '<div class="ai-card"><b>Anomalies</b><ul>';
        const anomalies = anomaly.anomalies || [];
        if (!anomalies.length) html += '<li>No anomalies detected</li>';
        anomalies.forEach(a => { html += `<li>${a.product_name || '—'}: ${a.message}</li>`; });
        html += '</ul></div>';
        html += '<div class="ai-card"><b>Price Optimization</b><ul>';
        (price.optimal_prices || []).slice(0, 5).forEach(p => {
            html += `<li>${p.name}: ₹${p.current_price} → ₹${p.suggested_price} (${p.reason})</li>`;
        });
        html += '</ul></div>';
        html += '<div class="ai-card"><b>Inventory Optimization</b><ul>';
        (inv.optimal_inventory || []).filter(i => i.status === 'reorder').slice(0, 5).forEach(i => {
            html += `<li>${i.name}: reorder ${i.suggested_reorder_qty} units (stock: ${i.current_stock})</li>`;
        });
        html += '</ul></div>';
        el.innerHTML = html;
    }).catch(() => { el.innerHTML = '<p class="error">Failed to load AI insights.</p>'; });
}

window.onload = init;
