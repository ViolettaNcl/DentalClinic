import {defineConfig,devices} from '@playwright/test';

if (!/^[a-f0-9]{32}$/.test(process.env.DC_SQL_LAB_TOKEN || '') ||
    !process.env.DC_SQL_LAB_ADMIN_PASSWORD)
    throw new Error('Authenticated browser acceptance requires the disposable SQL Lab workflow.');

export default defineConfig({
    testDir: './tests/sql-browser',
    timeout: 150000,
    expect: {timeout: 20000},
    workers: 1,
    retries: 0,
    reporter: [['line'], ['./tests/sql-browser/evidenceReporter.mjs']],
    outputDir: 'sql-browser-results',
    use: {
        baseURL: 'http://127.0.0.1:5192',
        serviceWorkers: 'block',
        trace: 'off', video: 'off', screenshot: 'off',
        reducedMotion: 'reduce', timezoneId:'UTC'
    },
    projects: [{name:'sql-chromium',use:{...devices['Desktop Chrome'],viewport:{width:1440,height:1000}}}]
});
