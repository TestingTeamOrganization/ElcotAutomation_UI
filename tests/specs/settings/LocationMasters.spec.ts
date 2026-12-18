import { test } from '../../fixture/file/fixtures';
import { appUrls } from '../../../playwright.config';
import { LocationMastersTc } from '../../../testcases/settings-tc/LocationMastersTc';

test.beforeEach(async ({ page }) => {
  await page.goto(appUrls.loginURL);
});

test.describe('Settings - State, District and City masters @regression', () => {
  test('Create State, District and City twice with the same data (duplicates deleted and re-created), then clean up', async ({ page }) => {
    const locationMastersTc = new LocationMastersTc(page);

    await locationMastersTc.locationMastersFlow();
  });
});