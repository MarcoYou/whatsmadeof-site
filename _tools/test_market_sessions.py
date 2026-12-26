import unittest
from datetime import datetime, timedelta, timezone

from market_sessions import CALENDARS, CalendarUnavailable, closed_days


def utc(iso):
    return datetime.fromisoformat(iso).replace(tzinfo=timezone.utc)


class ClosedDaysTests(unittest.TestCase):
    def check_boundary(self, mic, first, previous):
        instant = utc(first)
        before = closed_days(mic, instant - timedelta(microseconds=1))
        after = closed_days(mic, instant)
        self.assertEqual(before[-1], previous, mic)
        self.assertEqual(after[-1], first[:10], mic)
        self.assertEqual(after[:-1], before[1:], mic)

    def test_22_mics_after_christmas(self):
        days = {
            23: 'XSTO XETR XCSE XMIL XHEL XSWX XWBO XOSL',
            24: 'XKRX XKOS XNAS XNYS XHKG XTAI ROCO XLON XPAR XTSE XAMS',
            25: 'XTKS XSHG XSHE',
        }
        self.assertEqual(set(CALENDARS), set(' '.join(days.values()).split()))
        for last, markets in days.items():
            expected = tuple(f'2026-12-{d:02d}' for d in range(last-7, last+1) if d not in (19,20))
            for mic in markets.split():
                with self.subTest(mic=mic):
                    self.assertEqual(closed_days(mic, utc('2026-12-26T17:00')), expected)

    def test_standard_close_and_csat_delay(self):
        for mic in ('XKRX','XKOS','XTKS'):
            self.check_boundary(mic, '2026-12-24T06:50', '2026-12-23')
        for mic in ('XKRX','XKOS'):
            self.check_boundary(mic, '2026-11-19T07:50', '2026-11-18')
        self.check_boundary('XTAI', '2026-12-24T05:50', '2026-12-23')
        self.check_boundary('XSHE', '2026-12-25T07:20', '2026-12-24')

    def test_early_and_dst_closes(self):
        for mic in ('XNAS','XNYS'):
            self.check_boundary(mic, '2026-03-06T21:20', '2026-03-05')
            self.check_boundary(mic, '2026-03-09T20:20', '2026-03-06')
            self.check_boundary(mic, '2026-11-27T18:20', '2026-11-25')
        self.check_boundary('XLON', '2026-03-27T16:50', '2026-03-26')
        self.check_boundary('XLON', '2026-03-30T15:50', '2026-03-27')
        self.check_boundary('XLON', '2026-12-24T12:50', '2026-12-23')
        self.check_boundary('XHKG', '2026-12-24T04:20', '2026-12-23')
        self.check_boundary('XPAR', '2026-12-24T13:25', '2026-12-23')
        self.check_boundary('XTSE', '2026-12-24T18:20', '2026-12-23')

    def test_year_end_and_local_time(self):
        for day in ('2026-12-31T12:30','2027-01-01T08:01','2027-01-03T20:30'):
            self.assertEqual(closed_days('XKRX',utc(day))[-1],'2026-12-30')
        self.check_boundary('XKRX', '2027-01-04T06:50', '2026-12-30')
        self.assertEqual(closed_days('XNYS',datetime.fromisoformat('2027-01-01T06:20:00+09:00'))[-1],
                         '2026-12-31')

    def test_china_2027_closures(self):
        for mic in ('XSHG', 'XSHE'):
            for first, previous in (
                ('01-04', '2026-12-31'), ('02-15', '2027-02-04'),
                ('04-06', '2027-04-02'), ('05-06', '2027-04-30'),
                ('06-10', '2027-06-08'), ('09-16', '2027-09-14'),
                ('10-08', '2027-09-30'),
            ):
                self.check_boundary(mic, '2027-' + first + 'T07:20', previous)

    def test_invalid_or_expired(self):
        with self.assertRaises(ValueError):
            closed_days('XNYS',datetime(2026,12,29))
        with self.assertRaises(CalendarUnavailable):
            closed_days('XXXX',utc('2026-12-29'))
        # Version 4.13.4 has no 2028 Shanghai holiday table.
        for mic in ('XSHG','XSHE'):
            with self.assertRaisesRegex(CalendarUnavailable,'2028'):
                closed_days(mic,utc('2028-01-04T08:00'))


if __name__=='__main__':
    unittest.main()
