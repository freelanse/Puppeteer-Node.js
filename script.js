// Node.js + puppeteer
const fs = require('fs');
const puppeteer = require('puppeteer'); 
(async () => {
  const url = 'https://mogilev.gov.by/overall/areaspeoples/';
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  const hits = []; 
   await page.setRequestInterception(true);
  page.on('request', req => {
   req.continue();
   });
  page.on('response', async res => {
    const req = res.request();
    const url = req.url();
    const ct = (res.headers()['content-type'] || '').toLowerCase();
    if (ct.includes('application/json') || ct.includes('text/json') || url.match(/\bapi\b|\bjson\b|\bareaspeoples\b/i)) {
      let text = '';
      try { text = await res.text(); } catch(e){}
      hits.push({ url, status: res.status(), content_type: ct, snippet: text.slice(0,1000) });
      console.log('FOUND:', url, ct, res.status());
    }
  });

  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
 await page.waitForTimeout(2000);

  fs.writeFileSync('mogilev_xhr_hits.json', JSON.stringify(hits, null, 2));
  console.log('Saved', hits.length, 'entries to mogilev_xhr_hits.json');

  await browser.close();
})();
