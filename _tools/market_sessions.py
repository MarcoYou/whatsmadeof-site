"""Exchange-local labels for the six closes in a five-session return."""
from datetime import datetime, timedelta, timezone
from functools import lru_cache

import exchange_calendars as xcals
from exchange_calendars.errors import CalendarError
from exchange_calendars.exchange_calendar_xshg import XSHGExchangeCalendar
from pandas import DatetimeIndex


# These cash equity markets share a trading calendar with the named exchange.
CALENDARS = {name: name for name in (
    'XKRX', 'XTKS', 'XNYS', 'XTAI', 'XSHG', 'XHKG', 'XSTO', 'XETR', 'XPAR',
    'XMIL', 'XTSE', 'XCSE', 'XLON', 'XHEL', 'XAMS', 'XSWX', 'XOSL', 'XWBO',
)}
CALENDARS.update(XKOS='XKRX', XNAS='XNYS', ROCO='XTAI', XSHE='XSHG')
CLOSE_DELAY = timedelta(minutes=20)


class CalendarUnavailable(ValueError):
    """No reliable calendar for this listing or date. Keep its last good data."""


class _China2027(XSHGExchangeCalendar):
    """Weekday closures after the 2026 cutoff in exchange_calendars 4.13.4."""

    @classmethod
    def precomputed_holidays(cls):
        # https://www.sse.com.cn/disclosure/announcement/general/c/c_20261223_10841920.shtml
        # https://www.szse.cn/English/services/trading/calendar/
        days = DatetimeIndex([
            '2027-01-01', '2027-02-05', '2027-02-08', '2027-02-09', '2027-02-10',
            '2027-02-11', '2027-02-12', '2027-04-05', '2027-05-03', '2027-05-04',
            '2027-05-05', '2027-06-09', '2027-09-15', '2027-10-01', '2027-10-04',
            '2027-10-05', '2027-10-06', '2027-10-07',
        ])
        return super().precomputed_holidays().union(days)


@lru_cache(maxsize=64)
def _closes(name, year):
    # Include the previous December for the first sessions of a new year.
    # Request a bounded date range so expired holiday tables raise an error.
    try:
        bounds = dict(start=f'{year-1}-12-01', end=f'{year}-12-31')
        if name == 'XSHG' and year == 2027:
            market = _China2027(**bounds)
        else:
            market = xcals.get_calendar(name, **bounds)
    except (CalendarError, ValueError) as exc:
        raise CalendarUnavailable(f'{name} calendar unavailable for {year}: {exc}') from exc
    closes = market.closes.copy()
    if name == 'XKRX' and year == 2026:
        # exchange_calendars 4.13.4 lists CSAT delays only through 2025.
        # KRX regular session ended at 16:30 KST on this date.
        # https://www.truefriend.com/main/customer/notice/Notice.jsp?cmd=TF04ga000002&num=48007
        closes.loc['2026-11-19'] = datetime(2026, 11, 19, 7, 30, tzinfo=timezone.utc)
    return closes


def closed_days(mic: str, now: datetime) -> tuple[str, ...]:
    """Return six ascending ISO session dates after a 20-minute settlement buffer."""
    if now.utcoffset() is None:
        raise ValueError('now must be timezone-aware')
    if mic not in CALENDARS:
        raise CalendarUnavailable(f'Unsupported exchange: {mic}')
    utc = now.astimezone(timezone.utc)
    closes = _closes(CALENDARS[mic], utc.year)
    sessions = closes[closes <= utc - CLOSE_DELAY].index[-6:]
    if len(sessions) != 6:
        raise CalendarUnavailable(f'{mic} has fewer than six closes by {utc.isoformat()}')
    return tuple(session.date().isoformat() for session in sessions)
