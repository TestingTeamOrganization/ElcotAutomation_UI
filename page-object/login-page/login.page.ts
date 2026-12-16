import { step } from "../../helpers/Test-Steps-Decorator";
import { Page, expect } from "@playwright/test";

export class LoginPage {
  readonly page: Page;
  constructor(page: Page) {
    this.page = page;
  }

  /**
  
   * @param userName passing string value in the userName Field
   * @param password passing string value in the password Field
 
   */

  @step
  async loginPage(userName: string, password: string) {
    //userName
    await this.userName(userName);
    //password
    await this.password(password);
    //captcha
    await this.captcha();
    //signinButton
    await this.signinButton();
    // wait for the redirect away from the login page instead of "networkidle"
    //await this.page.waitForLoadState("networkidle") 

    //dashboard title in header
    const headerTitle = this.page.getByRole("banner").getByText("Dashboard", { exact: true });
    await expect(headerTitle).toBeVisible();
    //dashboard page heading
    const dashboard = this.page.getByRole("heading", {
      name: "Purchase & Operations Dashboard",
      exact: true,
    });
    await expect(dashboard).toBeVisible();
    console.log("Dashboard is present");

  }

  @step
  async userName(name: string) {
    const uName = this.page.locator('input[autocomplete="username"]');
    await uName.fill(name);
  }

  @step
  async password(pass: string) {
    const pWord = this.page.locator('input[autocomplete="current-password"]');
    await pWord.fill(pass);
  }

  @step
  async captcha() {
    const captchaCode = await this.page.locator(".captcha-code").innerText();

    await this.page.locator('input[placeholder="Enter code"]').fill(captchaCode);
  }

  @step
  async signinButton() {
    await this.page.getByRole("button", { name: "Sign in" }).click();
  }

  @step
  async logout() {
    //profile menu
    await this.page.locator("button.user-chip").click();
    //sign out
    await this.page.getByRole("menuitem", { name: "Sign out", exact: true }).click();
    //back on login page
    await expect(this.page.locator('input[autocomplete="username"]')).toBeVisible();
  }
}
