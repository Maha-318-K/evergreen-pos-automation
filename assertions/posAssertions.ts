import { Page, expect } from '@playwright/test';
import { posLocators } from '../locators/posLocators';

export class POSAssertions {
  constructor(private page: Page) {}

  // --- Cart Assertions ---
  async verifyProductInCart(productName: string) {
    const item = this.page.locator(posLocators.cartItemRow(productName));
    await expect(item).toBeVisible();
  }

  async verifyProductQuantity(productName: string, expectedQty: string) {
    const qtyInput = this.page.locator(posLocators.quantityInput(productName));
    await expect(qtyInput).toHaveValue(expectedQty);
  }

  async verifyCartIsEmpty() {
    // Assuming when empty, cart items are gone, and a specific text appears or total is 0
    await expect(this.page.locator('.cart-container')).toContainText('Your cart is empty'); // Adjust text as per staging UI
  }

  // --- Grid & Search Assertions ---
  async verifyOutOfStockWarning() {
    const toast = this.page.locator(posLocators.outOfStockToast);
    await expect(toast).toBeVisible();
  }

  async verifyFavoriteState(productName: string, isFavorite: boolean) {
    const heart = this.page.locator(posLocators.favoriteIcon(productName));
    // Based on staging, active heart might have a class like 'active' or specific color
    if (isFavorite) {
      await expect(heart).toHaveClass(/active|text-danger/); // placeholder, adjust via actual DOM
    } else {
      await expect(heart).not.toHaveClass(/active|text-danger/);
    }
  }

  // --- Discount & Tax Assertions ---
  async verifyDiscountLimitError() {
    const toast = this.page.locator(posLocators.discountErrorToast);
    await expect(toast).toBeVisible();
  }

  async verifyTaxCalculatedGreaterThanZero() {
    const taxEl = this.page.locator(posLocators.taxLabel).locator('..').locator('span').last();
    const taxText = await taxEl.innerText();
    const taxValue = parseFloat(taxText.replace('$', '').trim());
    expect(taxValue).toBeGreaterThan(0);
  }

  async verifyTaxIsZero() {
    const taxEl = this.page.locator(posLocators.taxLabel).locator('..').locator('span').last();
    const taxText = await taxEl.innerText();
    expect(taxText).toContain('0.00');
  }

  // --- Checkout Assertions ---
  async verifyPaymentSuccess() {
    const modal = this.page.locator(posLocators.paymentSuccessModal);
    await expect(modal).toBeVisible();
  }

  async verifySendQuoteSuccess() {
    // Assume a toast appears or modal opens on quote sent
    const toast = this.page.locator('.Toastify__toast-body', { hasText: 'Quote sent successfully' });
    await expect(toast).toBeVisible();
  }
}
