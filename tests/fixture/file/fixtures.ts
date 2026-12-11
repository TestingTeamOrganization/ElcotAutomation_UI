import { test as base, expect } from '@playwright/test';
import { PageManager } from '../../../page-manager/page-manager';
import { getCredentials, type Credentials } from '../test-data-management/credentials';

type Fixtures = {
  pageManager: PageManager;
  credentials: Credentials;
};

/**
 * Import `test` and `expect` from here (not from @playwright/test) in every spec.
 *   import { test, expect } from '../../fixture/file/fixtures';
 */
export const test = base.extend<Fixtures>({
  pageManager: async ({ page }, use) => {
    await use(new PageManager(page));
  },

  credentials: async ({}, use) => {
    await use(getCredentials());
  },
});

export { expect };
