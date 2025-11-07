// Business Accountancy PWA - Main Application
class BusinessAccountancy {
    constructor() {
        this.transactions = [];
        this.invoices = [];
        this.clients = [];
        this.currentView = 'dashboard';
        this.init();
    }

    init() {
        this.loadData();
        this.setupEventListeners();
        this.setupPWA();
        this.renderDashboard();
        this.setDefaultDates();
    }

    // Local Storage Management
    loadData() {
        this.transactions = JSON.parse(localStorage.getItem('transactions')) || [];
        this.invoices = JSON.parse(localStorage.getItem('invoices')) || [];
        this.clients = JSON.parse(localStorage.getItem('clients')) || [];
    }

    saveData() {
        localStorage.setItem('transactions', JSON.stringify(this.transactions));
        localStorage.setItem('invoices', JSON.stringify(this.invoices));
        localStorage.setItem('clients', JSON.stringify(this.clients));
    }

    // PWA Setup
    setupPWA() {
        // Register service worker
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('Service Worker registered:', registration);
                })
                .catch(error => {
                    console.error('Service Worker registration failed:', error);
                });
        }

        // Install prompt
        let deferredPrompt;
        const installBtn = document.getElementById('installBtn');

        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            installBtn.style.display = 'block';
        });

        installBtn.addEventListener('click', async () => {
            if (deferredPrompt) {
                deferredPrompt.prompt();
                const { outcome } = await deferredPrompt.userChoice;
                console.log(`User response to install prompt: ${outcome}`);
                deferredPrompt = null;
                installBtn.style.display = 'none';
            }
        });
    }

    // Event Listeners
    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchView(e.target.dataset.view);
            });
        });

        // Transaction Modal
        const transactionModal = document.getElementById('transactionModal');
        const addTransactionBtn = document.getElementById('addTransactionBtn');
        const transactionForm = document.getElementById('transactionForm');

        addTransactionBtn.addEventListener('click', () => {
            this.openModal('transactionModal');
        });

        transactionForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTransaction();
        });

        // Invoice Modal
        const invoiceModal = document.getElementById('invoiceModal');
        const createInvoiceBtn = document.getElementById('createInvoiceBtn');
        const invoiceForm = document.getElementById('invoiceForm');

        createInvoiceBtn.addEventListener('click', () => {
            this.populateClientSelect();
            this.generateInvoiceNumber();
            this.openModal('invoiceModal');
        });

        invoiceForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.createInvoice();
        });

        // Client Modal
        const clientModal = document.getElementById('clientModal');
        const addClientBtn = document.getElementById('addClientBtn');
        const clientForm = document.getElementById('clientForm');

        addClientBtn.addEventListener('click', () => {
            this.openModal('clientModal');
        });

        clientForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addClient();
        });

        // Close modals
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', () => {
                closeBtn.closest('.modal').classList.remove('active');
            });
        });

        // Close modal on outside click
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.classList.remove('active');
            }
        });

        // Transaction Filter
        document.getElementById('transactionFilter').addEventListener('change', (e) => {
            this.renderTransactions(e.target.value);
        });

        // Report Generation
        document.getElementById('generateReportBtn').addEventListener('click', () => {
            this.generateReport();
        });
    }

    // View Management
    switchView(viewName) {
        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-view="${viewName}"]`).classList.add('active');

        // Update content
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });
        document.getElementById(viewName).classList.add('active');

        this.currentView = viewName;

        // Render appropriate content
        switch(viewName) {
            case 'dashboard':
                this.renderDashboard();
                break;
            case 'transactions':
                this.renderTransactions('all');
                break;
            case 'invoices':
                this.renderInvoices();
                break;
            case 'clients':
                this.renderClients();
                break;
            case 'reports':
                break;
        }
    }

    // Modal Management
    openModal(modalId) {
        document.getElementById(modalId).classList.add('active');
    }

    closeModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
    }

    // Dashboard
    renderDashboard() {
        const totalIncome = this.transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + parseFloat(t.amount), 0);

        const totalExpenses = this.transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + parseFloat(t.amount), 0);

        const netProfit = totalIncome - totalExpenses;

        const outstandingInvoices = this.invoices
            .filter(i => i.status === 'pending' || i.status === 'overdue')
            .reduce((sum, i) => sum + parseFloat(i.amount), 0);

        document.getElementById('totalIncome').textContent = this.formatCurrency(totalIncome);
        document.getElementById('totalExpenses').textContent = this.formatCurrency(totalExpenses);
        document.getElementById('netProfit').textContent = this.formatCurrency(netProfit);
        document.getElementById('netProfit').className = `amount ${netProfit >= 0 ? 'income' : 'expense'}`;
        document.getElementById('outstandingInvoices').textContent = this.formatCurrency(outstandingInvoices);

        // Recent transactions
        const recentTransactions = this.transactions.slice(-5).reverse();
        this.renderTransactionList(recentTransactions, 'recentTransactions');
    }

    // Transactions
    addTransaction() {
        const transaction = {
            id: Date.now().toString(),
            type: document.getElementById('transactionType').value,
            amount: document.getElementById('transactionAmount').value,
            category: document.getElementById('transactionCategory').value,
            description: document.getElementById('transactionDescription').value,
            date: document.getElementById('transactionDate').value,
            createdAt: new Date().toISOString()
        };

        this.transactions.push(transaction);
        this.saveData();
        this.closeModal('transactionModal');
        document.getElementById('transactionForm').reset();
        this.renderDashboard();
        this.renderTransactions('all');
    }

    renderTransactions(filter = 'all') {
        let filteredTransactions = this.transactions;

        if (filter !== 'all') {
            filteredTransactions = this.transactions.filter(t => t.type === filter);
        }

        this.renderTransactionList(filteredTransactions.slice().reverse(), 'transactionsList');
    }

    renderTransactionList(transactions, containerId) {
        const container = document.getElementById(containerId);

        if (transactions.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📊</div>
                    <div class="empty-state-text">No transactions yet</div>
                </div>
            `;
            return;
        }

        container.innerHTML = transactions.map(transaction => `
            <div class="transaction-item ${transaction.type}">
                <div class="transaction-details">
                    <h4>${transaction.description}</h4>
                    <div class="transaction-meta">
                        ${transaction.category} • ${this.formatDate(transaction.date)}
                    </div>
                </div>
                <div class="transaction-amount ${transaction.type}">
                    ${transaction.type === 'income' ? '+' : '-'}${this.formatCurrency(transaction.amount)}
                </div>
            </div>
        `).join('');
    }

    deleteTransaction(id) {
        this.transactions = this.transactions.filter(t => t.id !== id);
        this.saveData();
        this.renderDashboard();
        this.renderTransactions('all');
    }

    // Invoices
    generateInvoiceNumber() {
        const now = new Date();
        const year = now.getFullYear();
        const count = this.invoices.length + 1;
        document.getElementById('invoiceNumber').value = `INV-${year}-${count.toString().padStart(4, '0')}`;
    }

    populateClientSelect() {
        const select = document.getElementById('invoiceClient');
        select.innerHTML = '<option value="">Select a client</option>' +
            this.clients.map(client => `
                <option value="${client.id}">${client.name}</option>
            `).join('');
    }

    createInvoice() {
        const clientId = document.getElementById('invoiceClient').value;
        const client = this.clients.find(c => c.id === clientId);

        const invoice = {
            id: Date.now().toString(),
            invoiceNumber: document.getElementById('invoiceNumber').value,
            clientId: clientId,
            clientName: client ? client.name : 'Unknown',
            amount: document.getElementById('invoiceAmount').value,
            dueDate: document.getElementById('invoiceDueDate').value,
            description: document.getElementById('invoiceDescription').value,
            status: document.getElementById('invoiceStatus').value,
            createdAt: new Date().toISOString()
        };

        this.invoices.push(invoice);
        this.saveData();
        this.closeModal('invoiceModal');
        document.getElementById('invoiceForm').reset();
        this.renderInvoices();
        this.renderDashboard();
    }

    renderInvoices() {
        const container = document.getElementById('invoicesList');

        if (this.invoices.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📄</div>
                    <div class="empty-state-text">No invoices yet</div>
                </div>
            `;
            return;
        }

        container.innerHTML = this.invoices.slice().reverse().map(invoice => `
            <div class="invoice-item">
                <div class="invoice-field">
                    <div class="invoice-label">Invoice #</div>
                    <div class="invoice-value">${invoice.invoiceNumber}</div>
                </div>
                <div class="invoice-field">
                    <div class="invoice-label">Client</div>
                    <div class="invoice-value">${invoice.clientName}</div>
                </div>
                <div class="invoice-field">
                    <div class="invoice-label">Amount</div>
                    <div class="invoice-value">${this.formatCurrency(invoice.amount)}</div>
                </div>
                <div class="invoice-field">
                    <div class="invoice-label">Due Date</div>
                    <div class="invoice-value">${this.formatDate(invoice.dueDate)}</div>
                </div>
                <div class="invoice-field">
                    <div class="invoice-label">Status</div>
                    <div class="invoice-value">
                        <span class="status-badge ${invoice.status}">${invoice.status}</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Clients
    addClient() {
        const client = {
            id: Date.now().toString(),
            name: document.getElementById('clientName').value,
            email: document.getElementById('clientEmail').value,
            phone: document.getElementById('clientPhone').value,
            company: document.getElementById('clientCompany').value,
            address: document.getElementById('clientAddress').value,
            createdAt: new Date().toISOString()
        };

        this.clients.push(client);
        this.saveData();
        this.closeModal('clientModal');
        document.getElementById('clientForm').reset();
        this.renderClients();
    }

    renderClients() {
        const container = document.getElementById('clientsList');

        if (this.clients.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">👥</div>
                    <div class="empty-state-text">No clients yet</div>
                </div>
            `;
            return;
        }

        container.innerHTML = this.clients.map(client => `
            <div class="client-card">
                <div class="client-name">${client.name}</div>
                <div class="client-info">
                    ${client.company ? `<div><strong>Company:</strong> ${client.company}</div>` : ''}
                    <div><strong>Email:</strong> ${client.email}</div>
                    ${client.phone ? `<div><strong>Phone:</strong> ${client.phone}</div>` : ''}
                    ${client.address ? `<div><strong>Address:</strong> ${client.address}</div>` : ''}
                </div>
            </div>
        `).join('');
    }

    // Reports
    setDefaultDates() {
        const today = new Date();
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

        document.getElementById('reportStartDate').valueAsDate = firstDay;
        document.getElementById('reportEndDate').valueAsDate = today;
    }

    generateReport() {
        const startDate = document.getElementById('reportStartDate').value;
        const endDate = document.getElementById('reportEndDate').value;

        const filteredTransactions = this.transactions.filter(t => {
            return t.date >= startDate && t.date <= endDate;
        });

        const income = filteredTransactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + parseFloat(t.amount), 0);

        const expenses = filteredTransactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + parseFloat(t.amount), 0);

        const profit = income - expenses;

        // Group by category
        const incomeByCategory = {};
        const expensesByCategory = {};

        filteredTransactions.forEach(t => {
            if (t.type === 'income') {
                incomeByCategory[t.category] = (incomeByCategory[t.category] || 0) + parseFloat(t.amount);
            } else {
                expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + parseFloat(t.amount);
            }
        });

        const reportContent = document.getElementById('reportContent');
        reportContent.innerHTML = `
            <h3>Financial Report</h3>
            <p>Period: ${this.formatDate(startDate)} to ${this.formatDate(endDate)}</p>

            <div class="report-summary">
                <div class="report-item">
                    <h4>Total Income</h4>
                    <p style="color: var(--success-color);">${this.formatCurrency(income)}</p>
                </div>
                <div class="report-item">
                    <h4>Total Expenses</h4>
                    <p style="color: var(--danger-color);">${this.formatCurrency(expenses)}</p>
                </div>
                <div class="report-item">
                    <h4>Net Profit</h4>
                    <p style="color: ${profit >= 0 ? 'var(--success-color)' : 'var(--danger-color)'};">
                        ${this.formatCurrency(profit)}
                    </p>
                </div>
            </div>

            <h4>Income by Category</h4>
            <div class="report-summary">
                ${Object.entries(incomeByCategory).map(([category, amount]) => `
                    <div class="report-item">
                        <h4>${category}</h4>
                        <p>${this.formatCurrency(amount)}</p>
                    </div>
                `).join('')}
            </div>

            <h4>Expenses by Category</h4>
            <div class="report-summary">
                ${Object.entries(expensesByCategory).map(([category, amount]) => `
                    <div class="report-item">
                        <h4>${category}</h4>
                        <p>${this.formatCurrency(amount)}</p>
                    </div>
                `).join('')}
            </div>
        `;
    }

    // Utility Functions
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        }).format(date);
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new BusinessAccountancy();
});
