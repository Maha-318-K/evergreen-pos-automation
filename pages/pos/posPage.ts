import { Page } from '@playwright/test';
import { posLocators } from '../../locators/posLocators';

export class POSPage {
  constructor(private page: Page) {}

  async navigateToPOS() {
    await this.page.goto('/nursery/pos');
    await this.page.waitForLoadState('networkidle');
  }

  // --- Customer Actions ---
  async selectCustomer(customerName: string) {
    await this.page.fill(posLocators.customerSearchInput, customerName);
    await this.page.click(posLocators.customerOption(customerName));
  }

  async clickAddCustomer() {
    await this.page.click(posLocators.addCustomerButton);
  }

  // --- Product Search & Grid Actions ---
  async addProductToCart(productName: string) {
    await this.page.fill(posLocators.searchBar, productName);
    await this.page.waitForTimeout(1000); // debounce wait
    await this.page.click(posLocators.productCard(productName));
  }

  async toggleProductFavorite(productName: string) {
    await this.page.click(posLocators.favoriteIcon(productName));
  }

  async selectCategory(category: string) {
    await this.page.selectOption(posLocators.categoryDropdown, category);
  }

  async clickPaginationNext() {
    await this.page.click(posLocators.paginationNext);
  }

  async clickPaginationPrev() {
    await this.page.click(posLocators.paginationPrev);
  }

  // --- Cart Actions ---
  async setProductQuantity(productName: string, quantity: number) {
    const input = this.page.locator(posLocators.quantityInput(productName));
    await input.fill(quantity.toString());
    await input.press('Enter');
  }

  async incrementQuantity(productName: string) {
    await this.page.click(posLocators.quantityPlusButton(productName));
  }

  async decrementQuantity(productName: string) {
    await this.page.click(posLocators.quantityMinusButton(productName));
  }

  async removeProductFromCart(productName: string) {
    await this.page.click(posLocators.removeButton(productName));
  }

  async clickMiscProducts() {
    await this.page.click(posLocators.addMiscProducts);
  }

  // --- Tax & Discount Actions ---
  async applyDiscount(amount: number, type: 'amount' | 'percentage' = 'amount') {
    await this.page.selectOption(posLocators.discountTypeDropdown, type);
    await this.page.fill(posLocators.discountInput, amount.toString());
  }

  async toggleTaxException() {
    await this.page.click(posLocators.taxExceptionCheckbox);
  }

  // --- Order Type ---
  async selectTakeAway() {
    await this.page.click(posLocators.takeAwayRadio);
  }

  async selectDelivery() {
    await this.page.click(posLocators.deliveryRadio);
  }

  // --- Checkout Actions ---
  async clickCheckout() {
    await this.page.click(posLocators.checkoutButton);
    await this.page.waitForSelector(posLocators.paymentModal, { state: 'visible' });
  }

  async clickSendQuote() {
    await this.page.click(posLocators.sendQuoteButton);
  }

  async clickReset() {
    await this.page.click(posLocators.resetButton);
  }

  // --- Payment Modal Actions ---
  async processCashPayment(receivedAmount?: number) {
    await this.page.click(posLocators.paymentMethodCash);
    if (receivedAmount !== undefined) {
      await this.page.fill(posLocators.cashReceivedInput, receivedAmount.toString());
    }
    await this.page.click(posLocators.payButton);
    await this.page.waitForSelector(posLocators.paymentSuccessModal, { state: 'visible', timeout: 15000 });
  }

  async processSplitPayment(cashAmount: number, cardAmount: number) {
    await this.page.click(posLocators.paymentMethodSplit);
    await this.page.fill(posLocators.splitCashInput, cashAmount.toString());
    await this.page.fill(posLocators.splitCardInput, cardAmount.toString());
    await this.page.click(posLocators.payButton);
    await this.page.waitForSelector(posLocators.paymentSuccessModal, { state: 'visible', timeout: 15000 });
  }
}
