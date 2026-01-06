from playwright.sync_api import sync_playwright, expect
import time

def verify_app():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context()
        page = context.new_page()

        try:
            # 1. Load Home Page
            print("Loading home page...")
            page.goto("http://localhost:5173/")
            # Wait for content to load
            expect(page.get_by_text("DA LAB MANUAL")).to_be_visible(timeout=10000)

            # Take screenshot of Home Page
            page.screenshot(path="verification/home_page.png")
            print("Home page screenshot taken.")

            # 2. Click PDF Viewer Card
            print("Navigating to PDF Viewer...")
            page.get_by_text("PDF Viewer").click()

            # 3. Verify PDF Viewer
            # Check for toolbar elements
            expect(page.get_by_placeholder("Find in document…")).to_be_visible()

            # Wait a bit for PDF to potentially load (though in headless it might be flaky if manual.pdf isn't real or fonts missing, but UI should be there)
            # We can check for the loader or the canvas container

            # Take screenshot of PDF Viewer
            time.sleep(2) # Give it a moment to render UI
            page.screenshot(path="verification/pdf_viewer.png")
            print("PDF Viewer screenshot taken.")

        except Exception as e:
            print(f"Error: {e}")
        finally:
            browser.close()

if __name__ == "__main__":
    verify_app()
