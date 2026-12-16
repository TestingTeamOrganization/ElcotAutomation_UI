import type { Page } from "@playwright/test";
import { PageManager } from "../../page-manager/page-manager";
import { DatePicker } from "../../helpers/DatePicker";
import { uniqueValue } from "../../helpers/Unique-Data";
import { getCredentials } from "../../tests/fixture/test-data-management/credentials";
import poData from "../../tests/fixture/test-data-management/purchase-order/CreatePurchaseOrder.json";

export class CreatePurchaseOrderTc {
    private readonly pm: PageManager;

    // shared between steps (used later to search the created PO)
    poNumber = "";
    batchId = "";

    constructor(page: Page) {
        this.pm = new PageManager(page);
    }

    async createPurchaseOrder() {
        // Step 1: Login (also verifies the dashboard)
        await this.loginAs(getCredentials());
        // Step 2: Open Purchase Order list and start a new PO
        await this.openCreatePurchaseOrder();
        // Step 3: PO Details
        await this.fillAndSavePoDetails();
        // Step 4: Product Details
        await this.addProductDetails();
        // Step 5: Consignee Details (1 of 2 added)
        await this.addConsigneeDetails();
        // Step 6: Product Assignment
        await this.assignProductQuantity();
        // Step 7: Terms & Condition and save
        await this.completeTermsAndSave();
        // Step 8: Search the new PO in the list and verify it
        await this.verifyCreatedPurchaseOrder();
    }

    /** One place for login, built on the page manager's loginPage */
    private async loginAs(user: { username: string; password: string }): Promise<void> {
        await this.pm.loginPage.loginPage(user.username, user.password);
    }

    /** Side menu -> Purchase Order -> verify page -> Create Purchase Order */
    async openCreatePurchaseOrder(): Promise<void> {
        const { menu, listPage, createHeading } = poData;

        await this.pm.navigationPage.goToMenu(menu.group, menu.item);
        await this.pm.purchaseOrderPage.verifyPageTitle(listPage.headerTitle, listPage.heading);
        await this.pm.purchaseOrderPage.clickCreatePurchaseOrder(createHeading);
    }

    /** Unique PO number + yesterday's date, fill the form, Save & Continue */
    async fillAndSavePoDetails(): Promise<void> {
        const details = poData.poDetails;

        this.poNumber = uniqueValue(details.poNumberPrefix);
        const poDate = DatePicker.getDate(details.poDateOffsetDays);

        await this.pm.purchaseOrderPage.fillPoDetails(details, this.poNumber, poDate);
        await this.pm.purchaseOrderPage.savePoDetails(poData.steps.productDetails, details.toast);
    }

    /** Add every product from the JSON, check "added of total" after each, then Next */
    async addProductDetails(): Promise<void> {
        const total = Number(poData.poDetails.itemCount);

        for (const [index, product] of poData.products.entries()) {
            await this.pm.purchaseOrderPage.addProduct(product);
            await this.pm.purchaseOrderPage.verifyProductCount(index + 1, total);
        }
        await this.pm.purchaseOrderPage.goToNextStep(poData.steps.consigneeDetails);
    }

    /** Add every consignee from the JSON, check "added · left" after each, then Next */
    async addConsigneeDetails(): Promise<void> {
        const total = Number(poData.poDetails.consigneeCount);

        for (const [index, consignee] of poData.consignees.entries()) {
            await this.pm.purchaseOrderPage.addConsignee(consignee);
            await this.pm.purchaseOrderPage.verifyConsigneeCount(index + 1, total);
        }
        await this.pm.purchaseOrderPage.goToNextStep(poData.steps.productAssignment);
    }
    /** Assign qty, verify the batch id in the toast, then Next */
    async assignProductQuantity(): Promise<void> {
        this.batchId = await this.pm.purchaseOrderPage.assignQuantity(
            this.poNumber,
            poData.products[0].itemCode,
            poData.assignment,
        );
        await this.pm.purchaseOrderPage.goToNextStep(poData.steps.termsAndCondition);
    }

    /** DC only, bank guarantee, attach PO copy, save and verify toast */
    async completeTermsAndSave(): Promise<void> {
        await this.pm.purchaseOrderPage.fillTermsAndConditions(poData.terms);
        await this.pm.purchaseOrderPage.savePurchaseOrder(poData.terms.toast);
    }

    /** After save the app returns to the list: search the PO No. and check it is the only row */
    async verifyCreatedPurchaseOrder(): Promise<void> {
        const { listPage } = poData;

        await this.pm.purchaseOrderPage.verifyPageTitle(listPage.headerTitle, listPage.heading);
        await this.pm.purchaseOrderPage.searchPurchaseOrder(this.poNumber);
        await this.pm.purchaseOrderPage.verifyPurchaseOrderInList(this.poNumber);
    }
}