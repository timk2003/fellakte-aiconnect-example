import {defineConfig} from '@playwright/test';
export default defineConfig({
 testDir:'./tests',testMatch:'*.spec.ts',workers:1,
 use:{baseURL:'http://127.0.0.1:3180'},
 webServer:{command:'npm start',url:'http://127.0.0.1:3180',reuseExistingServer:false},
 projects:[{name:'chromium',use:{browserName:'chromium',viewport:{width:1280,height:840}}},{name:'webkit',use:{browserName:'webkit',viewport:{width:390,height:844}}}]
});
