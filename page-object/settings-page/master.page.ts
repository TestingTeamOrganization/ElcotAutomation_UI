import { Page, Locator, expect } from "@playwright/test";
import { step } from "../../helpers/Test-Steps-Decorator";
import { BasePage } from "../utils/base.page";

/**
 * Everything one Settings master screen (State, District, City, ...) needs.
 * All values come from the JSON test data - nothing is hard-coded in the page objects.
 */
export interface MasterScreen {
  menu: string;                // side-menu item under "Setting", e.g. "State"
  headerTitle: string;         // top-bar title, e.g. "State"
  heading: string;             // page h1, e.g. "State Creation"
  createButton: string;        // toolbar link, e.g. "Create State"
  dialogTitle: string;         // create dialog title, e.g. "Add state"
  searchLabel: string;         // search box aria-label, e.g. "Search states"
  confirmDeleteButton: string; // button in the delete confirmation, e.g. "Delete state"
  createdToast: string;        // e.g. "State created successfully."
  duplicateError: string;      // field error when the name exists ("" = only check that an error is shown)
  name: string;                // record name to create / search / delete
  status: string;              // "Active" or "Inactive"
}

/**
 * Shared create / search / delete behaviour for the Settings master screens.
 * State, District and City pages extend this class and only add their own "fill the form" method.
 */
export class MasterPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  /**
   * Delete icon of one row. Its aria-label is "Delete <name>".
   * exact: true so "testing" never matches "testingg".
   */
  rowDeleteButton(name: string): Locator {
    return this.page.getByRole("button", { name: `Delete ${name}`, exact: true });
  }

  /** Clicks "Create <screen>" and waits for the "Add <screen>" dialog */
  @step
  async openCreateDialog(screen: MasterScreen) {
    await this.page.getByRole("link", { name: screen.createButton, exact: true }).click();
    await this.verifyDialog(screen.dialogTitle);
  }

  /**
   * Clicks Save and reports what the app did.
   * @param errorToast toast shown when the form is rejected ("Please correct the highlighted fields.")
   * @returns true = record created, false = rejected because it already exists
   */
  @step
  async saveRecord(screen: MasterScreen, errorToast: string): Promise<boolean> {
    const dialog = this.page.getByRole("dialog", { name: screen.dialogTitle });
    const createdToast = this.toastMessage(screen.createdToast);
    const fieldError = dialog.locator(".field-error").first();

    //a "created" toast left over from an earlier step must be gone first,
    //otherwise it could be mistaken for the result of this save
    await expect(createdToast).toBeHidden();
    await dialog.getByRole("button", { name: "Save", exact: true }).click();

    //wait for whichever result the app shows: the success toast, or a field error inside the dialog
    await expect(createdToast.or(fieldError)).toBeVisible();

    if (await fieldError.isVisible()) {
      //rejected: assert the error toast and (if known) the exact field message
      await this.verifyToast(errorToast);
      if (screen.duplicateError) {
        await expect(fieldError).toHaveText(screen.duplicateError);
      }
      console.log(`${screen.menu} "${screen.name}" not created: ${(await fieldError.innerText()).trim()}`);
      return false;
    }

    //created: dialog closes by itself
    await expect(dialog).toBeHidden();
    console.log(`Toast verified: ${screen.createdToast}`);
    console.log(`${screen.menu} created: ${screen.name}`);
    return true;
  }

  /** Types the name in the search box and waits until that exact row is shown */
  @step
  async searchRecord(screen: MasterScreen) {
    await this.page.getByRole("textbox", { name: screen.searchLabel, exact: true }).fill(screen.name);
    //the list has finished filtering when the exact row is visible (.first(): same name may appear more than once)
    await expect(this.rowDeleteButton(screen.name).first()).toBeVisible();
    console.log(`${screen.menu} found in list: ${screen.name}`);
  }

  /**
   * Deletes the (already searched) row, confirms, checks the toast, and checks the row count is 0.
   * @param deletedToast e.g. "testing deleted."
   */
   @step
  async deleteRecord(screen: MasterScreen, deletedToast: string) {
    const rows = this.rowDeleteButton(screen.name);
    //delete every row with this name (old runs can leave duplicates), one at a time
    while ((await rows.count()) > 0) {
      const before = await rows.count();
      await rows.first().click();
      //confirmation dialog title is "Delete <name>?"
      const confirm = this.page.getByRole("dialog", { name: `Delete ${screen.name}?` });
      await expect(confirm).toBeVisible();
      await confirm.getByRole("button", { name: screen.confirmDeleteButton, exact: true }).click();
      await this.verifyToast(deletedToast);
      //wait until this row has really gone before deleting the next one
      await expect(rows).toHaveCount(before - 1);
      console.log(`${screen.menu} deleted: ${screen.name}`);
    }
    //nothing with this name is left in the filtered list (count 0)
    await expect(rows).toHaveCount(0);
  }
}