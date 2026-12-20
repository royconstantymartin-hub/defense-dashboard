import json
from playwright.sync_api import sync_playwright
sample=dict(at='2026-12-20T14:00:00Z',deals=[dict(acquirer='Company A',target='Company B',deal_class='ma',announced_date='2026-12-16',source_url='https://example.com')],news=[dict(title='Manufacturers outline a new European aircraft programme '+str(i),source='Test journal',publishedAt='2026-12-20T11:00:00Z',language='fr' if i else 'en',url='https://example.com') for i in range(10)],rows=[dict(symbol=s,name=n,ccy='EUR',asof='2026-12-18',price=321.12,d1=1.2,d5=-2.3,series=[2,5,4,3,7,5],shares=12345678,sharesDate='2026-11-18',cap=123456789) for s,n in [('HO.PA','Thales'),('LMT','Lockheed Martin'),('NOC','Northrop Grumman'),('LHX','L3Harris Technologies')]])
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--no-sandbox'])
 for w in [358,728,1136,1450]:
  for mode in [False,True]:
   p=b.new_page(viewport={'width':w,'height':920})
   p.on('pageerror',lambda err: print(err))
   p.route('**/*',lambda route:route.fulfill(content_type='application/json',body=json.dumps(sample)) if route.request.url.endswith('desk') else route.fulfill(content_type='text/html',body='<meta charset=utf-8><style>body{margin:0}'+open('frontend/src/pages/desk.css').read()+'</style><div class="di" id="a"></div>'))
   p.goto('https://localhost/')
   p.add_script_tag(content=open('frontend/src/pages/deskView.js').read().replace('export function','function')+';mountDesk(document.getElementById("a"),'+json.dumps(mode)+',()=>["/broken.png","data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=="])')
   p.wait_for_selector('.star',timeout=5000)
   print(w,mode,p.evaluate('document.body.scrollWidth'),p.evaluate('document.querySelector(".table").scrollWidth-document.querySelector(".table").clientWidth'))
   assert p.evaluate('document.body.scrollWidth')<=w
   assert p.locator('.quote').count()==4
   assert p.locator('.quote .brand').count()==4
   assert p.locator('.issuer .brand').count()==4
   p.wait_for_function("document.querySelector('.quote img')?.naturalWidth === 1",timeout=5000)
   if not mode:
    assert p.locator('.dealLine .brand').count()==2
    assert p.locator('.feature').count()==1
    assert p.locator('.compact').evaluate('el=>el.scrollWidth<=el.clientWidth')
   p.locator('.star').first.click();p.locator('[data-k=only]').click()
   assert p.locator('.star').count()==1
   if not mode:
    p.locator('[data-v=fr]').click();assert p.locator('#di-news a').count()==9
   p.locator('input').fill('zzzz')
   assert p.locator('.star' if mode else '#di-news a').count()==0
   p.close()
 b.close()
