import { test } from '../../fixture/file/fixtures';
import { appUrls } from '../../../playwright.config';
import { CreatePurchaseOrderTc } from '../../../testcases/purchase-order-tc/CreatePurchaseOrderTc';

test.beforeEach(async ({ page }) => {
  await page.goto(appUrls.loginURL);
});

test.describe('Purchase Order - Create @regression @positive', () => {
    test('Create purchase order with one product and one consignee', async ({ page }) => { 
    const purchaseOrderTc = new CreatePurchaseOrderTc(page);

        await purchaseOrderTc.createPurchaseOrder();
  });
});