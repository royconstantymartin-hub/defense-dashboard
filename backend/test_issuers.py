import unittest
from datetime import timedelta
import issuers as f

class Pricing(unittest.TestCase):
 def test_prices(self):
    day=f.utc().date()-timedelta(days=1)
    bars=[(day-timedelta(days=i),100-i) for i in range(-1,7)]
    r=f.snapshot('BA.L','GBp',bars,[(day,200)])
    self.assertEqual((r["price"],r["cap"],r["d5"],r["d1"]),(1,200,5.26,1.01))
    self.assertEqual(r["asof"],day.isoformat())
    with self.assertRaises(ValueError): f.snapshot('BA.L','USD',bars,[])
    for shares in [[],[(day,100),(day,200)],[(day-timedelta(days=121),50)]]:
        self.assertIsNone(f.snapshot('LMT','USD',bars,shares)['cap'])
    self.assertIsNone(f.snapshot('LMT','USD',bars[:3],[])['d5'])
    self.assertIsNone(f.snapshot('PLTR','USD',bars,[(day,100)])['cap'])
