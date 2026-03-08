function updateCurrentDate() {
    const now = new Date();
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const el = document.getElementById('current-date');
    if (el) el.innerText = `${String(now.getDate()).padStart(2, '0')} ${months[now.getMonth()]} ${now.getFullYear()}`;
}

async function fetchStats() {
    try {
        const res = await fetch('/api/stats');
        const stats = await res.json();
        document.getElementById('stat-1').innerText = stats.impactedCitizens.toLocaleString();
        document.getElementById('stat-2').innerText = stats.activeProjects;
        document.getElementById('stat-3').innerText = `₹${(stats.annualBudget / 100000).toFixed(2)}L`;
    } catch (error) {
        console.error("Error fetching stats:", error);
    }
}

async function fetchTransactions() {
    try {
        const res = await fetch('/api/transactions');
        const transactions = await res.json();
        const tbody = document.querySelector('.data-table tbody');
        if (!tbody) return;
        tbody.innerHTML = '';
        
        transactions.forEach(t => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>#GOV-${t.id}</td>
                <td>${t.activity_type} (₹${t.amount})</td>
                <td><span style="color: ${t.status === 'COMPLETED' ? '#28a745' : '#ffc107'}; font-weight: 700;">${t.status}</span></td>
                <td>${t.donor_name}</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error("Error fetching transactions:", error);
    }
}

async function fetchProjects() {
    try {
        const res = await fetch('/api/projects');
        const projects = await res.json();
        const tbody = document.querySelector('.data-table tbody');
        if (!tbody) return;
        tbody.innerHTML = '';
        
        projects.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>#PROJ-${p.id}</td>
                <td>${p.name}</td>
                <td><span style="color: ${p.status === 'RUNNING' ? '#28a745' : '#ffc107'}; font-weight: 700;">${p.status}</span></td>
                <td>₹${(p.budget / 100000).toFixed(2)}L</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error("Error fetching projects:", error);
    }
}

window.addEventListener('DOMContentLoaded', () => {
    updateCurrentDate();
    const type = localStorage.getItem('userType') || 'admin';
    const title = document.getElementById('dashboard-title');
    const subtitle = document.getElementById('dashboard-subtitle');
    
    if (title && subtitle) {
        if (type === 'admin') {
            title.innerText = "Administrative Oversight Office";
            subtitle.innerText = "Authorized view: Regional administrative and budget oversight.";
        } else {
            title.innerText = "Volunteer Services Portal";
            subtitle.innerText = "Official roster and mission deployment tracking.";
        }
    }
});
