import {defineConfig,devices} from '@playwright/test';
export default defineConfig({
    testDir:'./tests',
    testMatch:['**/e2e/review-renderer-safety.spec.js','**/local-browser/*.spec.js'],
    timeout:60000,
    expect:{timeout:12000},
    retries:0,
    workers:1,
    reporter:[['line'],['html',{open:'never'}]],
    use:{baseURL:'http://127.0.0.1:8766',trace:'retain-on-failure',screenshot:'only-on-failure',reducedMotion:'reduce',serviceWorkers:'block'},
    projects:[{name:'local-chromium',use:{...devices['Desktop Chrome']}}],
    webServer:{command:'node scripts/serve-browser-fixtures.mjs',url:'http://127.0.0.1:8766/',
        reuseExistingServer:false,timeout:15000}
});
