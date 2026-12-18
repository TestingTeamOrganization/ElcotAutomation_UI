import { expect, type Page, type Locator } from '@playwright/test';
import { step } from '../../helpers/Test-Steps-Decorator';

/**
 * Every page object extends BasePage.
 * Put shared behaviour here (navigation, waits, common widgets), not page-specific locators.
 */
export abstract class BasePage {
  constructor(protected readonly page: Page) { }

  /** Current URL path, e.g. "/login". */
  get currentPath(): string {
    return new URL(this.page.url()).pathname;
  }

  /**
   * Finds a form control by its label. Works with or without the " *" required mark.
   * @param label visible label text, e.g. "PO Number"
   */
  fieldByLabel(label: string): Locator {
    const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return this.page.getByLabel(new RegExp(`^${escaped}(\\s*\\*)?$`));
  }

  /**
   * @param headerTitle text in the top bar, e.g. "Purchase Order"
   * @param heading page h1, e.g. "Purchase Orders"
   */
  @step
  async verifyPageTitle(headerTitle: string, heading: string) {
    //title in header
    await expect(this.page.getByRole('banner').getByText(headerTitle, { exact: true })).toBeVisible();
    //page heading
    await expect(this.page.getByRole('heading', { level: 1, name: heading, exact: true })).toBeVisible();
    console.log(`Page verified: ${headerTitle} / ${heading}`);
  }

  @step
  async fillField(label: string, value: string) {
    await this.fieldByLabel(label).fill(value);
  }

  @step
  async selectField(label: string, option: string) {
    await this.fieldByLabel(label).selectOption({ label: option });
    console.log(`${label} selected: ${option}`);
  }

  /**
   * Opens a search-select dropdown and picks an option.
   * @param label field label
   * @param option option text; if empty or not listed, the first real option is picked
   */
  @step
  async chooseFromSearchSelect(label: string, option?: string, exact: boolean = false) {
    const toggle = this.fieldByLabel(label);
    await toggle.click();
    const options = this.page.getByRole('listbox', { name: 'Options' }).getByRole('option');
    //index 0 is the placeholder ("Select ..."), real options start at 1
    const firstRealOption = options.nth(1);
    await expect(firstRealOption).toBeVisible();
        let target: Locator;
    if (exact && option) {
      //exact: the option must exist with exactly this text - no fallback, so a wrong mapping fails the test
      target = this.page.getByRole('listbox', { name: 'Options' }).getByRole('option', { name: option, exact: true });
    } else {
      //"any" option, or "this option if listed, otherwise the first real one"
      const wanted = options.filter({ hasText: option ?? '' }).first();
      target = option && (await wanted.count()) > 0 ? wanted : firstRealOption;
    }
    await target.click();
    //placeholder is gone once a value is chosen
    await expect(toggle).not.toHaveClass(/is-placeholder/);
    console.log(`${label} selected: ${(await toggle.innerText()).trim()}`);
  }

  @step
  async clickAddNew() {
    await this.page.getByRole('button', { name: 'Add New', exact: true }).click();
  }

  @step
  async verifyDialog(title: string) {
    await expect(this.page.getByRole('dialog', { name: title })).toBeVisible();
  }

  /**
   * Clicks the submit button inside the open dialog and waits for it to close.
   */
  @step
  async submitDialog(buttonName: string) {
    const dialog = this.page.getByRole('dialog');
    await dialog.getByRole('button', { name: buttonName, exact: true }).click();
    await expect(dialog).toBeHidden();
    console.log(`Dialog submitted: ${buttonName}`);
  }

  @step
  async verifyToast(message: string) {
        await expect(this.toastMessage(message)).toBeVisible();
       console.log(`Toast verified: ${message}`);
  }

  /** Toast with the given text. Used by verifyToast and by screens that wait for one of several results */
  toastMessage(message: string): Locator {
    return this.page.locator('.toast-message').filter({ hasText: message });
  }

  /** Closes the open dialog with its Cancel button and waits until it is gone */
  @step
  async cancelDialog() {
    const dialog = this.page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(dialog).toBeHidden();
    console.log('Dialog cancelled');
  }

  /**
   * @param fileName file inside tests/fixture/file
   */
  @step
  async uploadFile(fileInput: Locator, fileName: string) {
    await fileInput.setInputFiles(`tests/fixture/file/${fileName}`);
    console.log(`File attached: tests/fixture/file/${fileName}`);
  }
}
