"""Offline regression checks. Run from backend: python -m unittest test_quality"""
import unittest
from unittest.mock import AsyncMock
from pymongo.errors import DuplicateKeyError
import quality

class Rules(unittest.TestCase):
    def test_deadlines(self):
        for value, expected in [(None,'deadline_unknown'),('?', 'deadline_unknown'),
                                ('2000-01-01','expired'),('2099-01-01','open')]:
            self.assertEqual(quality.contract_state(dict(status='open',deadline=value)),expected)
        self.assertEqual(quality.contract_state(dict(status='awarded')),'awarded')

    def test_missing_evidence(self):
        row=quality.deal_view(dict(verification_status='human_verified'))
        self.assertEqual(row['verification_status'],'legacy_unverified')
        dated=quality.deal_view(dict(verification_status='human_verified',last_verified_at='2026-01-01'))
        self.assertEqual(dated['verification_status'],'human_verified')

class Refresh(unittest.IsolatedAsyncioTestCase):
    async def test_skip_concurrent(self):
        db=AsyncMock()
        db.feed_state.update_one.side_effect=DuplicateKeyError('occupied')
        scrape=AsyncMock()
        result=await quality.refresh(db,scrape)
        self.assertEqual(result['status'],'skipped')
        scrape.assert_not_awaited()

    async def test_no_false_success(self):
        for result,expected in [({'articles_saved':1},'ok'),({'articles_saved':0},'empty')]:
            db=AsyncMock()
            await quality.refresh(db,AsyncMock(return_value=result))
            change=db.feed_state.update_one.call_args.args[1]['$set']
            self.assertEqual(change['status'],expected)
            self.assertEqual('success' in change,expected=='ok')
        db=AsyncMock()
        result=await quality.refresh(db,AsyncMock(side_effect=RuntimeError()))
        self.assertEqual(result['status'],'failed')

    async def test_deals_are_independent(self):
        db=AsyncMock()
        result=await quality.refresh(db,AsyncMock(return_value={'signals_found':2}),channel='ma')
        self.assertEqual(result['status'],'ok')
        self.assertEqual(db.feed_state.update_one.call_args.args[0]['_id'],'ma')
