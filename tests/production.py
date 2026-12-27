"""Check the Pages bundle without importing source modules."""
import re
import shutil
from urllib.parse import urljoin

from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto('http://localhost:3001/')
    page.locator('#pause').click()
    page.locator('#menu').wait_for()
    assert not errors, errors

    for selector in ['script[type=module]', 'link[rel=stylesheet]', 'audio']:
        urls = page.locator(selector).evaluate_all('els => els.map(el => el.src || el.href)')
        assert urls, selector
        for url in urls:
            assert re.search(r'-[\w-]{8}\.(js|css|mp3)$', url), url
            assert page.request.head(url).ok, url

    manifest = page.request.get(page.locator('link[rel=manifest]').evaluate('el => el.href'))
    for icon in manifest.json()['icons']:
        assert page.request.head(urljoin(manifest.url, icon['src'])).ok, icon
    browser.close()
