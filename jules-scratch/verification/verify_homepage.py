from playwright.sync_api import sync_playwright, Page, expect

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    page = browser.new_page()

    try:
        # Navigate to the homepage
        page.goto("http://localhost:3000")

        # Wait for the main heading to be visible
        expect(page.get_by_role("heading", name="Project Beacon")).to_be_visible(timeout=10000)

        # Wait for at least one video to appear.
        # In a test environment with no data, this might not happen,
        # so we'll handle that gracefully.
        try:
            expect(page.locator("video")).to_be_visible(timeout=5000)
        except AssertionError:
            print("No videos found on the page, but proceeding with screenshot.")

        # Check for the donation button
        expect(page.get_by_role("button", name="Make a General Donation")).to_be_visible()

        # Take a screenshot of the page
        page.screenshot(path="jules-scratch/verification/homepage.png")

        print("Screenshot taken successfully.")

    finally:
        browser.close()

with sync_playwright() as playwright:
    run(playwright)
