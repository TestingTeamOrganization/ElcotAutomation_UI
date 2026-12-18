import { Page } from "@playwright/test";
import { step } from "../../helpers/Test-Steps-Decorator";
import { MasterPage, MasterScreen } from "./master.page";

/** State Creation screen: only the form is screen-specific, the rest comes from MasterPage */
export class StatePage extends MasterPage {
  constructor(page: Page) {
    super(page);
  }

  /** Fills the "Add state" dialog */
  @step
  async fillStateForm(state: MasterScreen) {
    await this.fillField("State", state.name);
    await this.selectField("Status", state.status);
  }
}