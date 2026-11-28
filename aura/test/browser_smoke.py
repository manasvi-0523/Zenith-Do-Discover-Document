"""Run with Python Playwright and Chromium installed. Uses a disposable SQLite file."""
from datetime import datetime, timedelta
import os
from pathlib import Path
import secrets
import socket
import subprocess
from tempfile import TemporaryDirectory
import time
from urllib.error import URLError
from urllib.request import urlopen

from playwright.sync_api import expect, sync_playwright


def wait_for_server(url, process):
    for _ in range(50):
        if process.poll() is not None:
            raise RuntimeError("AURA exited before startup")
        try:
            with urlopen(url, timeout=1) as response:
                if response.status == 200:
                    return
        except URLError:
            time.sleep(0.1)
    raise RuntimeError("AURA did not start")


def verify(browser, url, token):
    desktop = browser.new_page(viewport={"width": 1280, "height": 900})
    errors = []
    desktop.on("pageerror", lambda error: errors.append(str(error)))

    def unlock(page):
        page.goto(url)
        page.get_by_label("Access token").fill(token)
        page.get_by_role("button", name="Open AURA").click()
        expect(page.get_by_role("heading", name="Today")).to_be_visible()

    unlock(desktop)
    desktop.get_by_text("Add a goal", exact=True).click()
    desktop.get_by_label("Goal title").fill("Build a synthetic demo")
    desktop.get_by_role("button", name="Save goal").click()
    expect(desktop.get_by_role("heading", name="Build a synthetic demo")).to_be_visible()

    desktop.get_by_text("Add a task", exact=True).click()
    task = desktop.locator("#task")
    task.get_by_label("Task title").fill("Prepare slides")
    task.get_by_label("Next step").fill("Outline the opening slide")
    task.get_by_role("button", name="Save task").click()
    expect(desktop.get_by_role("heading", name="Prepare slides")).to_be_visible()

    desktop.get_by_text("Add a commitment", exact=True).click()
    calendar = desktop.locator("#commitment")
    start = datetime.now() + timedelta(minutes=25)
    calendar.get_by_label("Commitment title").fill("Synthetic class")
    calendar.get_by_label("Starts").fill(start.strftime("%Y-%m-%dT%H:%M"))
    calendar.get_by_label("Ends").fill((start + timedelta(minutes=30)).strftime("%Y-%m-%dT%H:%M"))
    calendar.get_by_role("button", name="Confirm commitment").click()
    expect(desktop.locator("#schedule")).to_contain_text("Synthetic class")

    desktop.get_by_role("button", name="Set availability").click()
    expect(desktop.locator("#suggestion")).to_contain_text("Outline the opening slide")
    desktop.get_by_role("button", name="Review session").click()
    expect(desktop.locator("#proposal")).to_contain_text("Outline the opening slide")
    expect(desktop.locator("#active")).to_be_empty()
    desktop.get_by_role("button", name="Approve", exact=True).click()
    expect(desktop.locator("#active")).to_contain_text("Session in progress")
    desktop.get_by_label("Checkpoint").fill("Add the example")
    desktop.get_by_role("button", name="Pause and save checkpoint").click()
    expect(desktop.locator("#suggestion")).to_contain_text("Add the example")

    desktop.get_by_text("Suggest a memory", exact=True).click()
    desktop.get_by_label("Maximum focus minutes").fill("5")
    desktop.get_by_role("button", name="Review memory").click()
    desktop.get_by_role("button", name="Reject", exact=True).click()
    expect(desktop.locator("#memories")).to_have_text("No approved preferences.")
    desktop.get_by_role("button", name="Review memory").click()
    desktop.get_by_role("button", name="Approve", exact=True).click()
    expect(desktop.locator("#memories")).to_contain_text("Focus time limit: 5 min")
    expect(desktop.locator("#suggestion")).to_contain_text("No ready task")

    desktop.get_by_role("button", name="Lock workspace").click()
    expect(desktop.get_by_role("heading", name="Open your workspace")).to_be_visible()
    expect(desktop.locator("#plans")).to_be_empty()

    mobile = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    mobile.on("pageerror", lambda error: errors.append(str(error)))
    unlock(mobile)
    expect(mobile.locator("#memories")).to_contain_text("Focus time limit: 5 min")
    expect(mobile.locator("#history")).to_contain_text("Paused")
    assert mobile.evaluate("document.documentElement.scrollWidth === innerWidth"), "Mobile layout overflows"
    assert not errors, errors


def main():
    root = Path(__file__).resolve().parents[1]
    with TemporaryDirectory(prefix="aura-browser-") as directory:
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            port = sock.getsockname()[1]
        token = secrets.token_urlsafe(32)
        url = f"http://127.0.0.1:{port}"
        env = {
            **os.environ, "AURA_TOKEN": token, "AURA_PORT": str(port),
            "AURA_DB": str(Path(directory) / "aura.sqlite"), "AURA_MODEL_IDS": "",
        }
        with subprocess.Popen(["node", "src/server.js"], cwd=root, env=env) as process:
            try:
                wait_for_server(url, process)
                with sync_playwright() as playwright:
                    browser = playwright.chromium.launch(executable_path=os.getenv("AURA_CHROMIUM"))
                    try:
                        verify(browser, url, token)
                    finally:
                        browser.close()
            finally:
                process.terminate()
                process.wait(timeout=10)
    print("PASS: Chromium desktop and mobile workflows")


if __name__ == "__main__":
    main()
