import {test,expect} from '@playwright/test';
test.beforeEach(async({page})=>{
 await page.route(/.*/,route=>new URL(route.request().url()).origin==='http://127.0.0.1:3180'?route.continue():route.abort());
});
test('disconnected product guide',async({page},info)=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{name:'Product assistant'})).toBeVisible();
 await expect(page.getByText(/sign in with openrouter/i).first()).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:'evidence/'+info.project.name+'-disconnected.png',fullPage:true});
});
test('mock wallet answers a product question',async({page},info)=>{
 await page.addInitScript(()=>{
  Object.assign(window,{aiwallet:{isAIWallet:true,host:'extension',onLink:()=>()=>{},
   request:async(method:string,_params:unknown,event?:(value:unknown)=>void)=>{
    if(method==='status')return {connected:true,providerName:'Fixture',model:'fixture'};
    if(method==='chat'){
     const text='See the public plan comparison.';
     event?.({kind:'start',providerName:'Fixture',model:'fixture'});
     event?.({kind:'text',delta:text});
     return {text,model:'fixture',toolCalls:[]};
    }
    return {};
   }}});
 });
 await page.goto('/');
 await page.getByRole('textbox').fill('Compare plans');
 await page.getByRole('button',{name:'Send',exact:true}).click();
 await expect(page.getByText('See the public plan comparison.',{exact:true})).toBeVisible();
 await page.screenshot({path:'evidence/'+info.project.name+'-mock.png',fullPage:true});
});
