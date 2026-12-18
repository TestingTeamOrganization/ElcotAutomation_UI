import type { Page } from '@playwright/test';
import { LoginPage } from '../page-object/login-page/login.page';
import { NavigationPage } from '../page-object/navigation-page/navigation.page';
import { PurchaseOrderPage } from '../page-object/purchase-order-page/purchase-order.page';
import { StatePage } from '../page-object/settings-page/state.page';
import { DistrictPage } from '../page-object/settings-page/district.page';
import { CityPage } from '../page-object/settings-page/city.page';

export class PageManager {
  readonly loginPage: LoginPage;
  readonly navigationPage: NavigationPage;
  readonly purchaseOrderPage: PurchaseOrderPage;
  readonly statePage: StatePage;
  readonly districtPage: DistrictPage;
  readonly cityPage: CityPage;

  constructor(page: Page) {
    this.loginPage = new LoginPage(page);
    this.navigationPage = new NavigationPage(page);
    this.purchaseOrderPage = new PurchaseOrderPage(page);
    this.statePage = new StatePage(page);
    this.districtPage = new DistrictPage(page);
    this.cityPage = new CityPage(page);
  }
}
