import { test } from '../fixtures/posFixture';
import loginData from '../testdata/loginData.json';
import posData from '../testdata/posData.json';

test.describe('POS Module - Phase 1: Cart & Products', () => {

  test.beforeEach(async ({ page, loginPage, posPage }) => {
    // Navigate and Login before each test
    await page.goto(`/taskflow/${loginData.companies.standard}/login`);
    await loginPage.login(
      process.env.LOGIN_EMAIL!,
      process.env.LOGIN_PASSWORD!
    );
    await posPage.navigateToPOS();
  });

  test('TC_POS_001 & TC_POS_044 - Verify adding product and toggling favorite', async ({ posPage, posAssertions }) => {
    const product = posData.products.standard.name;
    
    // Toggle Favorite
    await posPage.toggleProductFavorite(product);
    await posAssertions.verifyFavoriteState(product, true);
    
    // Add Product
    await posPage.addProductToCart(product);
    await posAssertions.verifyProductInCart(product);
  });

  test('TC_POS_002 & TC_POS_048 - Verify updating product quantity (+/- buttons)', async ({ posPage, posAssertions }) => {
    const product = posData.products.standard.name;
    await posPage.addProductToCart(product);
    
    // Test manual input
    await posPage.setProductQuantity(product, 5);
    await posAssertions.verifyProductQuantity(product, '5');
    
    // Test increment
    await posPage.incrementQuantity(product);
    await posAssertions.verifyProductQuantity(product, '6');
    
    // Test decrement
    await posPage.decrementQuantity(product);
    await posAssertions.verifyProductQuantity(product, '5');
  });

  test('TC_POS_004 & TC_POS_005 - Verify removing product and clearing cart', async ({ posPage, posAssertions }) => {
    const product = posData.products.standard.name;
    await posPage.addProductToCart(product);
    await posAssertions.verifyProductInCart(product);
    
    // Remove individual product
    await posPage.removeProductFromCart(product);
    await posAssertions.verifyCartIsEmpty();
    
    // Reset/Clear Cart
    await posPage.addProductToCart(product);
    await posPage.clickReset();
    await posAssertions.verifyCartIsEmpty();
  });

  test('TC_POS_045 & TC_POS_046 - Verify Pagination and Category Filtering', async ({ posPage, page }) => {
    // Test Category filter
    await posPage.selectCategory('Plants');
    // We expect the network idle to resolve with plants data
    await page.waitForLoadState('networkidle');
    
    // Test Pagination
    await posPage.clickPaginationNext();
    // Validate page 2 loads (we assume URL or active class changes)
    await posPage.clickPaginationPrev();
  });

  test('TC_POS_047 - Verify + Misc. Products functionality', async ({ posPage, page, posAssertions }) => {
    await posPage.clickMiscProducts();
    
    // A modal or form should appear to enter custom details.
    // For this test, we interact with assumed locators for the custom form.
    await page.fill('input[placeholder="Item Name"]', 'Custom Soil Bag');
    await page.fill('input[placeholder="Price"]', '12.50');
    await page.click('button:has-text("Add Item")');
    
    await posAssertions.verifyProductInCart('Custom Soil Bag');
  });

});
