import type { Page } from '@playwright/test';

/**
 * Every page object extends BasePage.
 * Put shared behaviour here (navigation, waits, common widgets), not page-specific locators.
 */
export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  /** Current URL path, e.g. "/login". */
  get currentPath(): string {
    return new URL(this.page.url()).pathname;
  }
}
