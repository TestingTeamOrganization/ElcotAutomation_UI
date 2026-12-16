import { test, expect } from '../../fixture/file/fixtures';
import { appUrls } from '../../../playwright.config';

test.describe('Login', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(appUrls.loginURL);
  });

  test.afterEach(async ({ page }) => {
    await page.close();
  })

  test('Login with valid credentials @positive @regression', async ({ pageManager, credentials, page }) => {
    await pageManager.loginPage.loginPage(credentials.username, credentials.password);
    
  });


});
