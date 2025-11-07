# Business Accountancy PWA

A professional Progressive Web Application for business accounting and financial management.

## Features

### 📊 Dashboard
- Real-time overview of financial metrics
- Total income and expenses tracking
- Net profit calculation
- Outstanding invoices summary
- Recent transactions view

### 💰 Transaction Management
- Add income and expense transactions
- Categorize transactions
- Filter by transaction type
- Track transaction history
- Date-based tracking

### 📄 Invoice Generation
- Create professional invoices
- Track invoice status (Pending, Paid, Overdue)
- Auto-generate invoice numbers
- Link invoices to clients
- Monitor outstanding invoices

### 👥 Client Management
- Store client information
- Track client details (name, email, phone, company, address)
- Easy client lookup for invoicing

### 📈 Financial Reports
- Generate date-range reports
- Income and expense breakdowns
- Category-wise analysis
- Profit/loss calculations
- Visual summaries

### 🔧 PWA Features
- **Offline Functionality**: Works without internet connection
- **Installable**: Add to home screen on mobile devices
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Local Storage**: All data stored locally for privacy
- **Fast Performance**: Optimized for speed

## Installation

### As a Web App
1. Open the application in a web browser
2. Click the "Install App" button when prompted
3. The app will be added to your home screen/applications

### For Development
1. Clone the repository
2. Serve the files using any web server:
   ```bash
   # Using Python
   python -m http.server 8000

   # Using Node.js http-server
   npx http-server

   # Using PHP
   php -S localhost:8000
   ```
3. Open `http://localhost:8000` in your browser

## Usage

### Adding Transactions
1. Navigate to the "Transactions" tab
2. Click "+ Add Transaction"
3. Fill in the transaction details (type, amount, category, description, date)
4. Click "Save Transaction"

### Creating Invoices
1. First, add clients in the "Clients" tab
2. Navigate to the "Invoices" tab
3. Click "+ Create Invoice"
4. Select a client and fill in invoice details
5. Click "Create Invoice"

### Managing Clients
1. Navigate to the "Clients" tab
2. Click "+ Add Client"
3. Fill in client information
4. Click "Save Client"

### Generating Reports
1. Navigate to the "Reports" tab
2. Select start and end dates
3. Click "Generate Report"
4. View income, expenses, and profit breakdowns by category

## Technology Stack

- **HTML5**: Semantic markup
- **CSS3**: Modern styling with CSS Grid and Flexbox
- **JavaScript (ES6+)**: Vanilla JavaScript, no frameworks
- **Service Worker**: Offline functionality and caching
- **Local Storage API**: Data persistence
- **Web App Manifest**: PWA configuration

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Data Storage

All data is stored locally in the browser using the Local Storage API. This means:
- Your data never leaves your device
- Complete privacy
- No server required
- Data persists across sessions

## Security Considerations

- Data is stored in browser local storage (not encrypted by default)
- For sensitive financial data, use the app on a secure, personal device
- Consider exporting data regularly for backup purposes
- Clear browser data will erase all stored information

## Future Enhancements

- Data export/import (CSV, JSON)
- Multi-currency support
- Tax calculations
- Receipt attachments
- Cloud synchronization (optional)
- Advanced analytics and charts
- Budget planning tools
- Recurring transactions
- Payment reminders

## Contributing

Contributions are welcome! Please feel free to submit pull requests or open issues for bugs and feature requests.

## License

MIT License - Feel free to use this project for personal or commercial purposes.

## Support

For issues, questions, or suggestions, please open an issue in the repository.

---

**Built with ❤️ for small businesses and freelancers**
