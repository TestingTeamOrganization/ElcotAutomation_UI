import { step } from "../../helpers/Test-Steps-Decorator";
import { Page, expect } from "@playwright/test";
import { BasePage } from "../utils/base.page";

export class NavigationPage extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    /**
     * @param group side menu group, e.g. "Workflow"
     * @param menu menu item, e.g. "Purchase Order"
     */
    @step
    async goToMenu(group: string, menu: string) {
        const sideMenu = this.page.getByRole("navigation", { name: "Main" });
        const groupToggle = sideMenu.getByRole("button", { name: new RegExp(`^${group}\\b`) });
        //expand the group only if it is collapsed
        if ((await groupToggle.getAttribute("aria-expanded")) === "false") {
            await groupToggle.click();
        }
        await expect(groupToggle).toHaveAttribute("aria-expanded", "true");
        //menu item
        await sideMenu.getByRole("link", { name: menu, exact: true }).click();
        console.log(`Navigated to: ${group} > ${menu}`);
    }
}