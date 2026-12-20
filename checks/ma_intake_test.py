import os,sys,types
sys.path.insert(0,os.path.join(os.path.dirname(__file__),"..","backend"))
from datetime import datetime,timezone
from unittest.mock import AsyncMock
from fastapi import FastAPI,HTTPException
from fastapi.testclient import TestClient
try:
 import pymongo
except ImportError:
 sys.modules["pymongo.errors"]=types.SimpleNamespace(DuplicateKeyError=KeyError)
import ma_intake as m
now=datetime(2026,12,20,tzinfo=timezone.utc)
def test_headlines():
 def lead(title,date='2026-12-01T10:00:00Z',url='https://example.com/story?utm_source=test'):
  return m.candidate(dict(title=title,url=url,publishedAt=date),now)
 for title in ['Leonardo teams with Babcock to propose M-346 jet trainer for Britain','Special Operations Command buys Tekever drones','Ethiopia announces acquisition of Russian Su-35 fighter jets','Greece acquires up to six Embraer KC-390 Millennium Multi-Mission Aircraft']:
  assert not lead(title),title
 a=lead('Company A acquires Company B')
 assert a['state']=='pending' and a['url']=='https://example.com/story'
 assert a['_id']==lead('Company A acquires COMPANY B!')['_id']
 assert lead('Un groupe rachète une entreprise française')
 assert not lead(a['title'],'2030-10-12T10:00:00Z')
 assert not lead(a['title'],url='https://example.com/')
 assert not lead(a['title'],url='javascript:alert(1)')
def test_review():
 good=dict(action='publish',acquirer='Alpha',target='Bravo',source='https://example.com/release',reason='Verified the announced deal',date='2026-12-06',checked=True)
 for patch in [dict(date='2030-01-01'),dict(checked=False),dict(target='Alpha'),dict(source='https://news.google.com/articles/item')]:
  try:m.validate(m.Decision(**{**good,**patch}),now)
  except HTTPException:continue
  raise AssertionError(patch)
 assert not m.validate(m.Decision(**good),now)['is_disclosed']
 app=FastAPI()
 db=AsyncMock()
 user={"role":"member","sub":"example"}
 async def current():return user
 m.routes(app,db,current)
 c=TestClient(app)
 path='/admin/ma-intake/key'
 assert c.post(path,json=good).status_code==403
 user['role']='admin'
 db.ma_candidates.find_one_and_update.return_value={'title':'possible'}
 db.ma_activities.find_one.return_value=None
 assert c.post(path,json={**good,"action":"reject"}).status_code==200
 db.ma_activities.update_one.assert_not_called()
 assert c.post(path,json=good).status_code==200
 db.ma_activities.update_one.assert_called_once()
 db.ma_activities.find_one.return_value={'_id':'old'}
 assert c.post(path,json=good).status_code==409
 db.ma_candidates.find_one_and_update.return_value=None
 assert c.post(path,json=good).status_code==409
 db.ma_activities.update_one.assert_called_once()
if __name__=="__main__":
 test_headlines()
 test_review()
 print("Passed")
