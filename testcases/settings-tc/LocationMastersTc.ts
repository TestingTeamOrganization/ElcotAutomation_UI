import type { Page } from "@playwright/test";
import { PageManager } from "../../page-manager/page-manager";
import { MasterPage, MasterScreen } from "../../page-object/settings-page/master.page";
import { getCredentials } from "../../tests/fixture/test-data-management/credentials";
import locationData from "../../tests/fixture/test-data-management/settings/LocationMasters.json";

/**
 * State -> District -> City master data flow.
 *
 * Every record is created. If the app rejects it because it already exists,
 * the old record is searched, deleted, and created again with the same data.
 *
  * locationMastersFlow() runs two rounds with the same data in ONE test:
 *   Round 1 -> normally takes the "created" path (data was cleaned up last time)
 *   Round 2 -> always takes the "already exists -> delete -> create again" path
 *   Cleanup -> deletes everything so the next run's Round 1 starts clean
 */
export class LocationMastersTc {
  private readonly pm: PageManager;

  constructor(page: Page) {
    this.pm = new PageManager(page);
  }

  /** Main method: login once, run both rounds with the same data, then clean up */
  async locationMastersFlow() {
    // Step 1: Login (also verifies the dashboard)
    await this.loginAs(getCredentials());
    // Step 2: Round 1 - create State, District, City (normally the "created" path)
    console.log("----- Round 1 -----");
    await this.createLocationMasters();
    // Step 3: Round 2 - same data again: each record already exists, so it is deleted and re-created
    console.log("----- Round 2 -----");
    await this.createLocationMasters();
    // Step 4: Cleanup - delete City, District, State so the next run's Round 1 starts clean
    console.log("----- Cleanup -----");
    await this.deleteLocationMasters();
  }

  /** One round: State -> District -> City, each created (or deleted and re-created if it already exists) */
  async createLocationMasters() {
    const { state, district, city } = locationData;

    // State
    await this.createOrRecreate(this.pm.statePage, state,
      () => this.pm.statePage.fillStateForm(state));
    // District, mapped to the state above
    await this.createOrRecreate(this.pm.districtPage, district,
      () => this.pm.districtPage.fillDistrictForm(district, state.name));
    // City, mapped to the state and district above
    await this.createOrRecreate(this.pm.cityPage, city,
      () => this.pm.cityPage.fillCityForm(city, state.name, district.name));
  }

  /** Deletes City -> District -> State (children first, so nothing is left pointing to a deleted parent) */
  async deleteLocationMasters() {
    const { state, district, city } = locationData;

    await this.openScreen(this.pm.cityPage, city);
    await this.searchAndDelete(this.pm.cityPage, city);

    await this.openScreen(this.pm.districtPage, district);
    await this.searchAndDelete(this.pm.districtPage, district);

    await this.openScreen(this.pm.statePage, state);
    await this.searchAndDelete(this.pm.statePage, state);
  }

  /** One place for login, built on the page manager's loginPage */
  private async loginAs(user: { username: string; password: string }): Promise<void> {
    await this.pm.loginPage.loginPage(user.username, user.password);
  }

  /** Opens a Settings master screen from the side menu and checks we are on it */
  private async openScreen(master: MasterPage, screen: MasterScreen): Promise<void> {
    await this.pm.navigationPage.goToMenu(locationData.menuGroup, screen.menu);
    await master.verifyPageTitle(screen.headerTitle, screen.heading);
  }

  /** Searches the record and deletes it (and any duplicates); ends with the count at 0 */
  private async searchAndDelete(master: MasterPage, screen: MasterScreen): Promise<void> {
    await master.searchRecord(screen);
    await master.deleteRecord(screen, locationData.deletedToast.replace("{name}", screen.name));
  }

  /**
   * Reusable for ANY Settings master screen (State, District, City, and future ones).
   * @param master   the screen's page object (all extend MasterPage)
   * @param screen   the screen's data from the JSON
   * @param fillForm fills that screen's dialog - the only part that differs per screen
   */
  private async createOrRecreate(
    master: MasterPage,
    screen: MasterScreen,
    fillForm: () => Promise<void>,
  ): Promise<void> {
    const { errorToast } = locationData;

    await this.openScreen(master, screen);

    // first attempt
    await master.openCreateDialog(screen);
    await fillForm();
    const created = await master.saveRecord(screen, errorToast);

    if (!created) {
      // already exists: close the dialog, delete the old record, create it again with the same data
      await master.cancelDialog();
      await this.searchAndDelete(master, screen);
      await master.openCreateDialog(screen);
      await fillForm();
      if (!(await master.saveRecord(screen, errorToast))) {
        throw new Error(`${screen.menu} "${screen.name}" still could not be created after deleting the old one`);
      }
    }

    // final check: the new record is in the list
    await master.searchRecord(screen);
  }
}