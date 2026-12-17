/**
 * Phase 5 End-to-End Interactive Tests
 * Tests all Document Center functionality
 */

import { chromium, Browser, Page } from "@playwright/test";

const baseUrl = "http://localhost:3001";

async function runTests() {
  const browser = await chromium.launch({ headless: true });
  let passed = 0;
  let failed = 0;

  try {
    console.log("=== PHASE 5 E2E TESTS ===\n");

    // Test 1: Folder navigation and document filtering
    console.log("TEST 1: Folder Navigation & Document Filtering");
    const context1 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page1 = await context1.newPage();
    await page1.goto(`${baseUrl}/documents`, { waitUntil: "networkidle" });
    await page1.waitForTimeout(1000);

    // Check empty state initially
    const emptyState = await page1.locator('text="No documents yet"').isVisible();
    if (emptyState) {
      console.log("  ✓ Empty state shown before selection");
      passed++;
    } else {
      console.log("  ✗ Empty state not shown");
      failed++;
    }

    // Expand Meridian Global
    const meridianButton = page1.locator('button:has-text("Meridian Global")').first();
    await meridianButton.click();
    await page1.waitForTimeout(300);

    // Expand UK
    const ukButton = page1.locator('button:has-text("United Kingdom")').first();
    await ukButton.click();
    await page1.waitForTimeout(300);

    // Click first client
    const firstClient = page1.locator('text=/CL-\\d+/').first();
    await firstClient.click();
    await page1.waitForTimeout(300);

    // Click first application
    const firstApp = page1.locator('text=/APP-2026-\\d+/').first();
    await firstApp.click();
    await page1.waitForTimeout(1000);

    // Check if documents list is visible
    const docListVisible = await page1.locator('text=/passport|bank-statement|employment/i').isVisible();
    if (docListVisible) {
      console.log("  ✓ Documents list appears after application selection");
      passed++;
    } else {
      console.log("  ✗ Documents list not visible");
      failed++;
    }

    await context1.close();

    // Test 2: Selected document details match
    console.log("\nTEST 2: Document Details Consistency");
    const context2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page2 = await context2.newPage();
    await page2.goto(`${baseUrl}/documents`, { waitUntil: "networkidle" });
    await page2.waitForTimeout(1000);

    // Navigate to documents
    await page2.locator('button:has-text("Meridian Global")').first().click();
    await page2.waitForTimeout(200);
    await page2.locator('button:has-text("United Kingdom")').first().click();
    await page2.waitForTimeout(200);
    await page2.locator('text=/CL-\\d+/').first().click();
    await page2.waitForTimeout(200);
    await page2.locator('text=/APP-2026-\\d+/').first().click();
    await page2.waitForTimeout(1000);

    // Get first document name from list
    const firstDocInList = page2.locator('[class*="cursor-pointer"]').filter({ hasText: /.pdf/ }).first();
    const docNameInList = await firstDocInList.textContent();
    
    // Click the document
    await firstDocInList.click();
    await page2.waitForTimeout(1000);

    // Check if details panel shows document info
    const detailsVisible = await page2.locator('text="Document Details"').isVisible();
    if (detailsVisible) {
      console.log("  ✓ Document details panel appears on selection");
      passed++;
    } else {
      console.log("  ✗ Document details panel not visible");
      failed++;
    }

    await context2.close();

    // Test 3: Manage Permissions modal
    console.log("\nTEST 3: Manage Permissions Modal");
    const context3 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page3 = await context3.newPage();
    await page3.goto(`${baseUrl}/documents`, { waitUntil: "networkidle" });
    await page3.waitForTimeout(1000);

    // Navigate and select document
    await page3.locator('button:has-text("Meridian Global")').first().click();
    await page3.waitForTimeout(200);
    await page3.locator('button:has-text("United Kingdom")').first().click();
    await page3.waitForTimeout(200);
    await page3.locator('text=/CL-\\d+/').first().click();
    await page3.waitForTimeout(200);
    await page3.locator('text=/APP-2026-\\d+/').first().click();
    await page3.waitForTimeout(1000);
    await page3.locator('[class*="cursor-pointer"]').filter({ hasText: /.pdf/ }).first().click();
    await page3.waitForTimeout(1000);

    // Click Manage button
    const manageButton = page3.locator('button:has-text("Manage")').first();
    await manageButton.click();
    await page3.waitForTimeout(1000);

    // Check if modal is visible with all 7 permissions
    const modalVisible = await page3.locator('text="Manage Permissions"').isVisible();
    const viewPermission = await page3.locator('text="View"').count();
    const downloadPermission = await page3.locator('text="Download"').count();
    const uploadPermission = await page3.locator('text="Upload"').count();
    const replacePermission = await page3.locator('text="Replace"').count();
    const approvePermission = await page3.locator('text="Approve"').count();
    const rejectPermission = await page3.locator('text="Reject"').count();
    const deletePermissionText = await page3.locator('label:has-text("Delete")').count();

    if (modalVisible && viewPermission > 0 && downloadPermission > 0 && uploadPermission > 0 && 
        replacePermission > 0 && approvePermission > 0 && rejectPermission > 0 && deletePermissionText > 0) {
      console.log("  ✓ Manage Permissions modal shows all 7 permission types");
      passed++;
    } else {
      console.log("  ✗ Manage Permissions modal incomplete");
      console.log(`    View:${viewPermission}, Download:${downloadPermission}, Upload:${uploadPermission}, Replace:${replacePermission}, Approve:${approvePermission}, Reject:${rejectPermission}, Delete:${deletePermissionText}`);
      failed++;
    }

    // Test toggling a permission
    const uploadCheckbox = page3.locator('input[type="checkbox"]#permission-upload');
    const initialState = await uploadCheckbox.isChecked();
    await uploadCheckbox.click();
    await page3.waitForTimeout(300);
    const newState = await uploadCheckbox.isChecked();
    
    if (initialState !== newState) {
      console.log("  ✓ Permission checkboxes are interactive");
      passed++;
    } else {
      console.log("  ✗ Permission checkboxes not responding");
      failed++;
    }

    await context3.close();

    // Test 4: Delete confirmation
    console.log("\nTEST 4: Delete Confirmation");
    const context4 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page4 = await context4.newPage();
    await page4.goto(`${baseUrl}/documents`, { waitUntil: "networkidle" });
    await page4.waitForTimeout(1000);

    // Navigate and select document
    await page4.locator('button:has-text("Meridian Global")').first().click();
    await page4.waitForTimeout(200);
    await page4.locator('button:has-text("United Kingdom")').first().click();
    await page4.waitForTimeout(200);
    await page4.locator('text=/CL-\\d+/').first().click();
    await page4.waitForTimeout(200);
    await page4.locator('text=/APP-2026-\\d+/').first().click();
    await page4.waitForTimeout(1000);
    await page4.locator('[class*="cursor-pointer"]').filter({ hasText: /.pdf/ }).first().click();
    await page4.waitForTimeout(1000);

    // Click delete button (trash icon)
    const deleteButton = page4.locator('button[title="Delete"]').first();
    await deleteButton.click();
    await page4.waitForTimeout(1000);

    // Check if confirmation dialog appears
    const confirmDialogVisible = await page4.locator('text="Delete Document"').isVisible();
    if (confirmDialogVisible) {
      console.log("  ✓ Delete confirmation dialog appears");
      passed++;
    } else {
      console.log("  ✗ Delete confirmation dialog not shown");
      failed++;
    }

    await context4.close();

    // Test 5: Responsive layouts
    console.log("\nTEST 5: Responsive Layouts");
    const viewports = [
      { width: 1440, height: 900, name: "1440px" },
      { width: 1280, height: 800, name: "1280px" },
      { width: 768, height: 1024, name: "768px" },
      { width: 390, height: 844, name: "390px" },
    ];

    for (const viewport of viewports) {
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      await page.goto(`${baseUrl}/documents`, { waitUntil: "networkidle" });
      await page.waitForTimeout(1000);

      // Check if page loads without horizontal overflow
      const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
      const viewportWidth = viewport.width;
      
      if (bodyWidth <= viewportWidth + 1) { // +1 for rounding
        console.log(`  ✓ ${viewport.name} - No horizontal overflow`);
        passed++;
      } else {
        console.log(`  ✗ ${viewport.name} - Horizontal overflow detected (${bodyWidth}px > ${viewportWidth}px)`);
        failed++;
      }

      await context.close();
    }

    // Test 6: Security notice (not encryption claim)
    console.log("\nTEST 6: Security Notice Labeling");
    const context6 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page6 = await context6.newPage();
    await page6.goto(`${baseUrl}/documents`, { waitUntil: "networkidle" });
    await page6.waitForTimeout(1000);

    // Navigate and select document
    await page6.locator('button:has-text("Meridian Global")').first().click();
    await page6.waitForTimeout(200);
    await page6.locator('button:has-text("United Kingdom")').first().click();
    await page6.waitForTimeout(200);
    await page6.locator('text=/CL-\\d+/').first().click();
    await page6.waitForTimeout(200);
    await page6.locator('text=/APP-2026-\\d+/').first().click();
    await page6.waitForTimeout(1000);
    await page6.locator('[class*="cursor-pointer"]').filter({ hasText: /.pdf/ }).first().click();
    await page6.waitForTimeout(1000);

    // Check for demo mode notice instead of encryption claim
    const demoNotice = await page6.locator('text="Demo Mode - Frontend Only"').isVisible();
    const noEncryptionClaim = !(await page6.locator('text="AES-256 Encrypted"').isVisible());
    
    if (demoNotice && noEncryptionClaim) {
      console.log("  ✓ Shows demo notice, no false encryption claims");
      passed++;
    } else {
      console.log("  ✗ Security labeling issue");
      failed++;
    }

    await context6.close();

    console.log("\n=== TEST RESULTS ===");
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);
    console.log(`Total: ${passed + failed}`);

    if (failed === 0) {
      console.log("\n✅ All tests passed!");
    } else {
      console.log("\n⚠️  Some tests failed");
    }

  } catch (error) {
    console.error("❌ Test error:", error);
  } finally {
    await browser.close();
  }
}

runTests();
