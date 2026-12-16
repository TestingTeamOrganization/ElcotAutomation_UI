import { step } from "../../helpers/Test-Steps-Decorator";
import { Page, expect } from "@playwright/test";
import { BasePage } from "../utils/base.page";

export interface PoDetails {
    gstOption: string;
    billingAddress: string;
    contactName: string;
    contactNumber: string;
    landlineNumber: string;
    email: string;
    district: string;
    pinCode: string;
    preparedBy: string;
    poType: string;
    itemCount: string;
    consigneeCount: string;
}

export interface ProductDetails {
    tenderCode: string;
    itemCode: string;
    qty: string;
    tax: string;
    discount: string;
    deliveryDueDays: string;
    ldType: string;
    ldPercent: string;
    ldMaxPercent: string;
    warranty: string;
    expectedWarrantyDuration: string;
    toast: string;
}

export interface ConsigneeDetails {
    address: string;
    district: string;
    pincode: string;
    contactName: string;
    contactNumber: string;
}

export interface AssignmentDetails {
    consigneeNo: string;
    qty: string;
    toast: string;
}

export interface TermsDetails {
    delivery: string;
    bgPercent: string;
    bgMonths: string;
    attachment: string;
    toast: string;
}

export class PurchaseOrderPage extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    @step
    async clickCreatePurchaseOrder(heading: string) {
        await this.page.getByRole("button", { name: "Create Purchase Order", exact: true }).click();
        await expect(this.page.getByRole("heading", { level: 1, name: heading, exact: true })).toBeVisible();
    }

    /**
     * @param stepName stepper label, e.g. "Product Details"
     */
    @step
    async verifyCurrentStep(stepName: string) {
        const stepper = this.page.getByRole("navigation", { name: "Purchase order creation steps" });
        await expect(stepper.locator('[aria-current="step"]')).toContainText(stepName);
        console.log(`Current step: ${stepName}`);
    }

    /**
     * Clicks Next in the bottom action bar and checks the stepper moved
     */
    @step
    async goToNextStep(nextStepName: string) {

        await this.page.locator(".po-details-actions").getByRole("button", { name: "Next", exact: true }).click();
        await this.verifyCurrentStep(nextStepName);
    }

    @step
    async fillPoDetails(details: PoDetails, poNumber: string, poDate: string) {
        //purchase order information
        await this.fillField("PO Number", poNumber);
        await this.fillField("PO Date", poDate);
        await this.chooseFromSearchSelect("Department");
        //GST and billing
        await this.selectField("GST Option", details.gstOption);
        await this.chooseFromSearchSelect("Executive Name");
        await this.fillField("Billing Address", details.billingAddress);
        //contact details
        await this.fillField("Contact Name", details.contactName);
        await this.fillField("Contact Number", details.contactNumber);
        await this.fillField("Contact Landline Number", details.landlineNumber);
        await this.fillField("Email", details.email);
        //bill location
        await this.chooseFromSearchSelect("District", details.district);
        await this.fillField("Pin Code", details.pinCode);
        //PO setup
        await this.fillField("PO Prepared by", details.preparedBy);
        await this.selectField("PO Type", details.poType);
        await this.fillField("No of Items in PO", details.itemCount);
        await this.fillField("No of Consignee", details.consigneeCount);
        console.log(`PO details filled - PO Number: ${poNumber}, PO Date: ${poDate}`);
    }

    @step
    async savePoDetails(nextStepName: string, toast: string) {
        await this.page.getByRole("button", { name: "Save & Continue", exact: true }).click();
        await this.verifyToast(toast);
        await this.verifyCurrentStep(nextStepName);
    }

    @step
    async addProduct(product: ProductDetails) {
        await this.clickAddNew();
        await this.verifyDialog("Add Product");
        //tender code enables the item code
        await this.chooseFromSearchSelect("Tender Code", product.tenderCode);
        await expect(this.fieldByLabel("Elcot Item Code")).toBeEnabled();
        await this.chooseFromSearchSelect("Elcot Item Code", product.itemCode);
        //product is auto filled from the item code
        await expect(this.fieldByLabel("Product")).not.toHaveValue("");
        await this.fillField("Qty", product.qty);
        //unit price is auto filled
        await expect(this.fieldByLabel("Unit Price")).not.toHaveValue("");
        await this.selectField("Tax", product.tax);
        await this.fillField("Discount %", product.discount);
        await this.fillField("Delivery Due Days", product.deliveryDueDays);
        //LD% is enabled after LD Type
        await this.selectField("LD Type", product.ldType);
        //label changes with LD Type (e.g. "LD% Per Day"), so match the start only
        await this.page.getByLabel(/^LD%/).fill(product.ldPercent);
        await this.fillField("LD Maximum %", product.ldMaxPercent);
        //warranty duration is auto filled
        await this.selectField("Warranty", product.warranty);
        await expect(this.fieldByLabel("Warranty Duration")).toHaveValue(product.expectedWarrantyDuration);
        await this.submitDialog("Add Product");
        await this.verifyToast(product.toast);
        console.log(`Product added: ${product.itemCode} (Qty ${product.qty})`);

    }

    /**
   * @param added products added so far
   * @param total "No of Items in PO" entered in PO Details
   */
    @step
    async verifyProductCount(added: number, total: number) {
        await expect(this.page.locator(".po-product-count")).toContainText(`Products added: ${added} of ${total}`);
        console.log(`Product count verified: ${added} of ${total}`);
    }

    @step
    async addConsignee(consignee: ConsigneeDetails) {
        await this.clickAddNew();
        await this.verifyDialog("Add Consignee");
        await this.fillField("Consignee Address", consignee.address);
        await this.chooseFromSearchSelect("Consignee District", consignee.district);
        await this.fillField("Consignee Pincode", consignee.pincode);
        await this.fillField("Consignee Contact Name", consignee.contactName);
        await this.fillField("Consignee Contact Number", consignee.contactNumber);
        await this.submitDialog("Add Consignee");
        console.log(`Consignee added: ${consignee.contactName}`);
    }


    /**
 * @param added consignees added so far
 * @param total "No of Consignee" entered in PO Details
 */
    @step
    async verifyConsigneeCount(added: number, total: number) {
        await expect(this.page.locator(".po-product-count")).toContainText(`No. Of Consignees: ${total}`);
        await expect(this.page.locator(".po-consignee-added")).toHaveText(`${added} added · ${total - added} left`);
        console.log(`Consignee count verified: ${added} added · ${total - added} left (total ${total})`);

    }

    /**
     * Enters the assign qty, saves, and checks the toast shows the same batch id
     * @returns the batch id shown on the page
     */
    @step
    async assignQuantity(poNumber: string, itemCode: string, assignment: AssignmentDetails) {
        //batch id shown in the toolbar summary
        const batch = this.page.locator(".po-assign-toolbar .po-assign-batch-summary strong").first();
        await expect(batch).toBeVisible();
        const batchId = (await batch.innerText()).trim();
        //batch id is generated from the PO number, e.g. 1234567-001
        expect(batchId).toMatch(new RegExp(`^${poNumber}-\\d+$`));
        console.log(`Batch ID generated: ${batchId}`);
        //assign qty for the consignee
        const qtyInput = this.page
            .getByRole("textbox", { name: `Qty of ${itemCode} for consignee ${assignment.consigneeNo}`, exact: true });
        await expect(qtyInput).toBeEditable();
        await qtyInput.fill(assignment.qty);
        //make sure the app has registered the qty before saving (a late re-render can clear it)
        await expect(qtyInput).toHaveValue(assignment.qty);
        await expect(this.page.locator(".po-assign-save .po-assign-batch-summary"))
            .toContainText(`${assignment.qty} units`);
        console.log(`Assign qty entered: ${assignment.qty}`);
        await this.page.getByRole("button", { name: "Save & Assign", exact: true }).click();
        //toast must show the same batch id
        await this.verifyToast(assignment.toast.replace("{batchId}", batchId));
        return batchId;
    }

    @step
    async fillTermsAndConditions(terms: TermsDetails) {
        //delivery requirement
        const delivery = this.page.getByRole("radio", { name: terms.delivery });
        await delivery.check();
        await expect(delivery).toBeChecked();
        //bank guarantee
        const bankGuarantee = this.page.getByRole("checkbox", { name: "Bank Guarantee Required" });
        await bankGuarantee.check();
        await expect(bankGuarantee).toBeChecked();
        await this.fillField("BG%", terms.bgPercent);
        await this.fillField("BG Months", terms.bgMonths);
        //PO copy
        await this.uploadFile(this.page.locator(".po-attachment-card input[type='file']"), terms.attachment);
        //attached file name is shown in the upload box
        const uploadBox = this.page.locator(".po-upload-drop");
        await expect(uploadBox).toHaveClass(/has-file/);
        await expect(uploadBox).toContainText(terms.attachment);
        console.log(`Terms filled - Delivery: ${terms.delivery}, BG: ${terms.bgPercent}% for ${terms.bgMonths} months`);
    }

    @step
    async savePurchaseOrder(toast: string) {

        await this.page.getByRole("button", { name: "Save", exact: true }).click();
        await this.verifyToast(toast);
    }

    /**
     * @param searchText PO number, department or executive
     */
    @step
    async searchPurchaseOrder(searchText: string) {
        await this.page.getByRole("textbox", { name: "Search purchase orders", exact: true }).fill(searchText);
    }

    /**
     * Waits for the list to filter down to one row and checks its PO No.
     * @param poNumber the PO number created in this test
     */
    @step
    async verifyPurchaseOrderInList(poNumber: string) {
        const rows = this.page.locator("table.wf-table tbody tr");
        //wait until the search has filtered the list to a single row
        await expect(rows).toHaveCount(1);
        //PO No. column of that row
        await expect(rows.first().locator("td.wf-strong")).toHaveText(poNumber);
        console.log(`Purchase order found in list: ${poNumber}`);
    }
}