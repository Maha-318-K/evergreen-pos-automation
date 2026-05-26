export const posLocators = {
  // Navigation & Top Bar
  posMenuButton: '[data-testid="nav-pos"]',
  pendingCartsButton: 'button:has-text("Pending carts")',
  
  // Customer Selection & Adding
  customerSearchInput: 'input[placeholder*="Search by customer name"]',
  customerOption: (name: string) => `text="${name}"`,
  addCustomerButton: 'button:has-text("Add +")',
  
  // Product Search & Filtering
  searchBar: 'input[placeholder="Search by Product Name"]',
  categoryDropdown: 'select:has-text("Category")',
  subCategoryDropdown: 'select:has-text("Sub Category")',
  
  // Product Grid
  productCard: (productName: string) => `text="${productName}"`,
  favoriteIcon: (productName: string) => `//div[contains(., "${productName}")]/ancestor::div[contains(@class, "card")]//i[contains(@class, "heart")]`,
  paginationNext: 'button:has-text("NEXT")',
  paginationPrev: 'button:has-text("PREV")',
  paginationPage: (pageNumber: string) => `button:text-is("${pageNumber}")`,
  outOfStockToast: '.Toastify__toast-body:has-text("Out of Stock")',
  
  // Cart Interactions
  cartComponent: '.cart-container',
  cartItemRow: (productName: string) => `//div[contains(@class, "cart-item") and contains(., "${productName}")]`,
  quantityInput: (productName: string) => `//div[contains(@class, "cart-item") and contains(., "${productName}")]//input[@type="number"]`,
  quantityPlusButton: (productName: string) => `//div[contains(@class, "cart-item") and contains(., "${productName}")]//button[text()="+"]`,
  quantityMinusButton: (productName: string) => `//div[contains(@class, "cart-item") and contains(., "${productName}")]//button[text()="-"]`,
  removeButton: (productName: string) => `//div[contains(@class, "cart-item") and contains(., "${productName}")]//button[contains(@class, "remove")]`,
  addMiscProducts: 'text="+ Misc. Products"',
  
  // Discount & Tax Configuration
  discountTypeDropdown: 'select[name="discountType"]', // E.g., $ or %
  discountInput: 'input[placeholder="Discount"]',
  taxInput: 'input[placeholder="Tax"]',
  taxExceptionCheckbox: 'input[type="checkbox"][name="taxException"]',
  discountErrorToast: '.Toastify__toast-body:has-text("Discount cannot exceed 50%")',
  
  // Order Summary Labels
  subtotalLabel: 'text="Subtotal"',
  taxLabel: 'text="Tax"',
  totalLabel: 'text="Net Total:"', // Based on staging screenshot
  
  // Order Type
  takeAwayRadio: 'input[type="radio"][value="take_away"]',
  deliveryRadio: 'input[type="radio"][value="delivery"]',
  
  // Action Buttons
  checkoutButton: 'button:has-text("Check Out")',
  sendQuoteButton: 'button:has-text("Send Quote")',
  resetButton: 'button:has-text("Reset")',
  
  // Payment Modal
  paymentModal: '.payment-modal',
  paymentMethodCash: 'button:has-text("Cash")',
  paymentMethodCard: 'button:has-text("Card")',
  paymentMethodSplit: 'button:has-text("Split")',
  paymentMethodZelle: 'button:has-text("Zelle")',
  cashReceivedInput: 'input[placeholder="Received Amount"]',
  payButton: 'button:has-text("Pay")',
  paymentSuccessModal: '.success-modal',
  receiptButton: 'button:has-text("Print Receipt")',
  
  // Split Payment
  splitCashInput: 'input[name="split-cash"]',
  splitCardInput: 'input[name="split-card"]'
};
