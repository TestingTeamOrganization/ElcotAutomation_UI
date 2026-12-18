import { Page } from "@playwright/test";
import { step } from "../../helpers/Test-Steps-Decorator";
import { MasterPage, MasterScreen } from "./master.page";

/** City has one extra field compared with the other masters */
export interface CityScreen extends MasterScreen {
  pincode: string;
}

/** City Creation screen: only the form is screen-specific, the rest comes from MasterPage */
export class CityPage extends MasterPage {
  constructor(page: Page) {
    super(page);
  }

  /**
   * Fills the "Add city" dialog
   * @param stateName state created earlier in the flow (exact match)
   * @param districtName district created earlier in the flow (exact match).
   *        The District dropdown is enabled only after a State is chosen - the click waits for that.
   */
  @step
  async fillCityForm(city: CityScreen, stateName: string, districtName: string) {
    await this.fillField("City Name", city.name);
    await this.chooseFromSearchSelect("State", stateName, true);
    await this.chooseFromSearchSelect("District", districtName, true);
    await this.fillField("Pincode", city.pincode);
    await this.selectField("Status", city.status);
  }
}