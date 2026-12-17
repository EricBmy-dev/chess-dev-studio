// Tests de bout en bout du site (Playwright).
// Lancer : npm test   (un petit serveur statique Python est démarré automatiquement)

const { defineConfig, devices } = require("@playwright/test");

const PORT = 4173;

module.exports = defineConfig({
    testDir: "tests",
    timeout: 60000,
    expect: { timeout: 10000 },
    fullyParallel: true,
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? [["github"], ["list"]] : "list",
    use: {
        baseURL: `http://localhost:${PORT}`,
        trace: "off",
        // Le service worker mettrait les fichiers en cache entre deux tests
        serviceWorkers: "block"
    },
    projects: [
        { name: "bureau", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 } } },
        { name: "mobile", use: { ...devices["Pixel 7"] }, grep: /@mobile/ }
    ],
    webServer: {
        command: `python3 -m http.server ${PORT}`,
        url: `http://localhost:${PORT}/`,
        reuseExistingServer: !process.env.CI,
        stdout: "ignore",
        stderr: "ignore"
    }
});
