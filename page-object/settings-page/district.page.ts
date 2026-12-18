import { Page } from "@playwright/test";
import { step } from "../../helpers/Test-Steps-Decorator";
import { MasterPage, MasterScreen } from "./master.page";

/** District Creation screen: only the form is screen-specific, the rest comes from MasterPage */
export class DistrictPage extends MasterPage {
  constructor(page: Page) {
    super(page);
  }

  /**
   * Fills the "Add district" dialog
   * @param stateName state created earlier in the flow - picked with an exact match
   */
  @step
  async fillDistrictForm(district: MasterScreen, stateName: string) {
    await this.fillField("District Name", district.name);
    await this.chooseFromSearchSelect("State", stateName, true);
    await this.selectField("Status", district.status);
  }
}