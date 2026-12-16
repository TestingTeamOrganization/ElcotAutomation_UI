import type { Page } from '@playwright/test';
import { LoginPage } from '../page-object/login-page/login.page';
import { NavigationPage } from '../page-object/navigation-page/navigation.page';
import { PurchaseOrderPage } from '../page-object/purchase-order-page/purchase-order.page';


export class PageManager {
  readonly loginPage: LoginPage;
   readonly navigationPage: NavigationPage;
  readonly purchaseOrderPage: PurchaseOrderPage;

  constructor(page: Page) {
    this.loginPage = new LoginPage(page);
    this.navigationPage = new NavigationPage(page);
    this.purchaseOrderPage = new PurchaseOrderPage(page);
  }
}
