import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('theme follows system, persists explicit choices and works across guides', async ({page}) => {
  await page.emulateMedia({colorScheme:'dark'});
  await page.goto('./');
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.getByLabel('Theme',{exact:true}).selectOption('light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await page.getByLabel('Theme',{exact:true}).selectOption('system');
  await page.emulateMedia({colorScheme:'light'});
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await page.emulateMedia({colorScheme:'dark'});
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.getByLabel('Theme',{exact:true}).selectOption('dark');
  await page.getByRole('link',{name:'How to find your weather window',exact:true}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect(page.getByRole('heading',{level:1})).toContainText('best weather window');
  await expect(page.getByLabel('Theme',{exact:true})).toHaveValue('dark');
});

test('dark planner and guides are accessible and fit small screens',async({page})=>{
  await page.emulateMedia({colorScheme:'dark',reducedMotion:'reduce'});
  for (const path of ['./','./weather-window-guide.html','./weather-presets.html']) {
    await page.goto(path);
    if(path==='./') await page.getByRole('button',{name:/explore a sample/i}).click();
    for(const width of [390,1440]) {
      await page.setViewportSize({width,height:900});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()).violations).toEqual([]);
      if(path==='./') await page.screenshot({path:`docs/screenshots/dark-${width}.png`,fullPage:true});
    }
  }
});

test('sitemap has real canonical pages, accurate dates and parseable metadata',async({page,request})=>{
  await page.goto('./');
  const xml = await (await request.get('./sitemap.xml')).text();
  const entries = await page.evaluate(xml=>{
    const doc=new DOMParser().parseFromString(xml,'application/xml');
    if(doc.querySelector('parsererror')) throw Error('Invalid sitemap XML');
    return [...doc.getElementsByTagNameNS('http://www.sitemaps.org/schemas/sitemap/0.9','url')].map(url=>({loc:url.getElementsByTagNameNS('*','loc')[0].textContent,date:url.getElementsByTagNameNS('*','lastmod')[0].textContent}));
  },xml);
  expect(entries).toHaveLength(3);
  expect(new Set(entries.map(v=>v.loc)).size).toBe(3);
  for(const entry of entries){
    expect(entry.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const path=entry.loc.replace('https://brej-29.github.io/outside-weather/','./');
    expect((await page.goto(path)).ok()).toBe(true);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',entry.loc);
    expect(await page.locator('script[type="application/ld+json"]').evaluate(el=>JSON.parse(el.textContent)['@context'])).toBe('https://schema.org');
  }
  await page.goto('./');
  await expect(page.locator('meta[name="google-site-verification"]')).toHaveAttribute('content','oh5E78cO9NVbC8Bl5yeGIQkNuHgm99lZIPLD5XGksSc');
});
