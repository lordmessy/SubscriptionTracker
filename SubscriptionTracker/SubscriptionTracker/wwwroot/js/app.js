// ── API base URL — change port to match yours ──────
const API = 'https://localhost:7173/api/Subscriptions';

// ── Hardcoded userId for now (later this comes from login) ──
const userId = 'c3d4e5f6-a7b8-9012-cdef-123456789012';

// ── Store all subscriptions in memory ─────────────
let allSubscriptions = [];
let editingId = null;

// ── Icons for each category ───────────────────────
const ICONS = {
    'Entertainment': '🎬',
    'Music': '🎵',
    'Productivity': '📝',
    'Developer': '💻',
    'Creative': '🎨',
    'Cloud Storage': '☁️',
    'Fitness': '💪',
    'Other': '📦'
};

// ════════════════════════════════════════════════════
//  1. LOAD — fetch all subscriptions from API
// ════════════════════════════════════════════════════
async function loadSubscriptions() {
    try {
        const response = await fetch(`${API}/${userId}`);
        const data = await response.json();

        allSubscriptions = data;
        renderList(data);
        updateStats(data);

    } catch (error) {
        showToast('Could not connect to API. Is server running?');
    }
}

// ════════════════════════════════════════════════════
//  2. RENDER — build HTML from JSON data
// ════════════════════════════════════════════════════
function renderList(subs) {
    const listDiv = document.getElementById('subList');

    if (subs.length === 0) {
        listDiv.innerHTML = '<div class="empty">No subscriptions found. Add one!</div>';
        return;
    }

    listDiv.innerHTML = '';

    for (let i = 0; i < subs.length; i++) {
        const sub = subs[i];
        const icon = ICONS[sub.categoryName] ?? '📦';
        const badgeClass = sub.isActive ? 'badge-active' : 'badge-paused';
        const badgeText = sub.isActive ? 'Active' : 'Paused';
        const cardClass = sub.isActive ? 'sub-card' : 'sub-card paused';

        listDiv.innerHTML += `
            <div class="${cardClass}">
                <div class="sub-icon">${icon}</div>
                <div class="sub-info">
                    <div class="sub-name">${sub.name}</div>
                    <div class="sub-cat">${sub.categoryName}</div>
                </div>
                <span class="badge ${badgeClass}">${badgeText}</span>
                <span class="sub-cycle">${sub.billingName}</span>
                <span class="sub-cost">$${sub.cost.toFixed(2)}</span>
                <div class="sub-actions">
                    <button class="icon-btn edit-btn" onclick="openEdit(${sub.id})">✏️</button>
                    <button class="icon-btn del-btn"  onclick="deleteSub(${sub.id})">🗑️</button>
                </div>
            </div>
        `;
    }
}

// ════════════════════════════════════════════════════
//  3. STATS — calculate and show totals
// ════════════════════════════════════════════════════
function updateStats(subs) {
    const active = subs.filter(s => s.isActive);

    const monthly = active.reduce((total, s) => {
        const cost = s.billingCycleName === 'Yearly' ? s.cost / 12 : s.cost;
        return total + cost;
    }, 0);

    document.getElementById('monthlyTotal').textContent = '$' + monthly.toFixed(2);
    document.getElementById('yearlyTotal').textContent = '$' + (monthly * 12).toFixed(2);
    document.getElementById('activeCount').textContent = active.length;
}

// ════════════════════════════════════════════════════
//  4. FILTER — All / Active / Paused
// ════════════════════════════════════════════════════
function filterSubs(type) {
    // update active chip
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    event.target.classList.add('active');

    if (type === 'all') renderList(allSubscriptions);
    if (type === 'active') renderList(allSubscriptions.filter(s => s.isActive));
    if (type === 'paused') renderList(allSubscriptions.filter(s => !s.isActive));
}

// ════════════════════════════════════════════════════
//  5. MODAL — open and close
// ════════════════════════════════════════════════════
function openModal() {
    editingId = null;
    document.getElementById('modalTitle').textContent = 'Add Subscription';
    document.getElementById('fName').value = '';
    document.getElementById('fCost').value = '';
    document.getElementById('fDate').value = new Date().toISOString().slice(0, 10);
    document.getElementById('fStatus').value = 'true';
    document.getElementById('overlay').classList.add('open');
}

function openEdit(id) {
    editingId = id;
    const sub = allSubscriptions.find(s => s.id === id);

    document.getElementById('modalTitle').textContent = 'Edit Subscription';
    document.getElementById('fName').value = sub.name;
    document.getElementById('fCategory').value = sub.categoryName;
    document.getElementById('fCost').value = sub.cost;
    document.getElementById('fDate').value = sub.startDate;
    document.getElementById('fStatus').value = String(sub.isActive);
    document.getElementById('overlay').classList.add('open');
}

function closeModal() {
    document.getElementById('overlay').classList.remove('open');
    editingId = null;
}

// ════════════════════════════════════════════════════
//  6. SAVE — Create (POST) or Update (PUT)
// ════════════════════════════════════════════════════
async function saveSubscription() {
    const body = {
        name: document.getElementById('fName').value.trim(),
        categoryId: 1, // temporary — will improve later
        billingCycleId: 1, // temporary — will improve later
        cost: parseFloat(document.getElementById('fCost').value),
        startDate: document.getElementById('fDate').value,
        isActive: document.getElementById('fStatus').value === 'true',
        userId: userId
    };

    if (!body.name) {
        showToast('Please enter a service name!');
        return;
    }

    try {
        const url = editingId ? `${API}/${editingId}` : API;
        const method = editingId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });

        if (!response.ok) throw new Error();

        closeModal();
        await loadSubscriptions();
        showToast(editingId ? 'Subscription updated!' : 'Subscription added!');

    } catch {
        showToast('Save failed. Check your API.');
    }
}

// ════════════════════════════════════════════════════
//  7. DELETE
// ════════════════════════════════════════════════════
async function deleteSub(id) {
    if (!confirm('Delete this subscription?')) return;

    try {
        const response = await fetch(`${API}/${id}`, { method: 'DELETE' });
        if (!response.ok) throw new Error();

        await loadSubscriptions();
        showToast('Subscription deleted.');

    } catch {
        showToast('Delete failed. Check your API.');
    }
}

// ════════════════════════════════════════════════════
//  8. TOAST — show a notification message
// ════════════════════════════════════════════════════
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// ════════════════════════════════════════════════════
//  9. Wire up Add button + close overlay on outside click
// ════════════════════════════════════════════════════
document.getElementById('addBtn').addEventListener('click', openModal);

document.getElementById('overlay').addEventListener('click', function (e) {
    if (e.target === this) closeModal();
});

// ════════════════════════════════════════════════════
//  10. START — load data when page opens
// ════════════════════════════════════════════════════
loadSubscriptions();