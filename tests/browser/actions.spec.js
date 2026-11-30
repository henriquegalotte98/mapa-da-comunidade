import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
const config=(await readFile('public/config.js','utf8')).replace(/apiBase:\s*(['"]).*?\1/,"apiBase: ''");
test('representante pode abrir os dois formulários e o menu mantém espaço entre legendas',async({page,context})=>{
 await page.route('**/config.js',r=>r.fulfill({contentType:'application/javascript',body:config}));
 await context.grantPermissions(['geolocation']);await context.setGeolocation({latitude:-23.5,longitude:-46.6});
 await page.goto('/app.html');await page.getByRole('button',{name:'Representante de órgão público Classifique'}).click();await page.getByRole('button',{name:'Entrar como banca'}).click();
 const create=page.getByRole('button',{name:'Adicionar ocorrência',exact:true});await expect(create).toBeVisible();
 const rect=await create.boundingBox();expect(rect.y+rect.height).toBeLessThan(page.viewportSize().height-70);
 const labels=await page.locator('.nav-item>span').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,overflow:e.scrollWidth>e.clientWidth};}));
 for(let i=1;i<labels.length;i++)expect(labels[i].left-labels[i-1].right).toBeGreaterThan(8);
 expect(labels.some(x=>x.overflow)).toBeFalsy();
 await create.click();await expect(page.locator('#report-form')).toBeVisible();
 await page.getByRole('button',{name:'Calamidades',exact:true}).click();await page.getByRole('button',{name:'Publicar pedido de ajuda'}).click();await expect(page.locator('#disaster-form')).toBeVisible();
});
