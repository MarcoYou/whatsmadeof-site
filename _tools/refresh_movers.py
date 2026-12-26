"""Build the dated home screen from completed daily closes. Run after markets close.
Use --cache outside the checkout to replay a set of downloaded chart responses.
"""
import argparse
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timezone
from decimal import Decimal
import json
from http.client import HTTPException
from pathlib import Path
import re
import time
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo

desk = Path(__file__).resolve().parents[1] / 'assets/sage/desk'
# Local ticker suffix and provider venue, verified against the listing MIC.
markets = {
    'XKRX': ('KS','KSC'), 'XKOS': ('KQ','KOE'), 'XTKS': ('T','JPX'),
    'XNYS': ('','NYQ'), 'XNAS': ('','NMS NGM NCM'), 'XTAI': ('TW','TAI'),
    'XSHG': ('SS','SHH'), 'XSHE': ('SZ','SHZ'), 'XHKG': ('HK','HKG'),
    'ROCO': ('TWO','TWO'), 'XSTO': ('ST','STO'), 'XETR': ('DE','GER'),
    'XPAR': ('PA','PAR'), 'XMIL': ('MI','MIL'), 'XTSE': ('TO','TOR'),
    'XCSE': ('CO','CPH'), 'XLON': ('L','LSE'), 'XHEL': ('HE','HEL'),
    'XAMS': ('AS','AMS'), 'XSWX': ('SW','EBS'), 'XOSL': ('OL','OSL'), 'XWBO': ('VI','VIE')
}
window_size = 5
threshold = 10

def get_quote(stock, cache, expected=None):
    mic,symbol = stock
    suffix, venues = markets[mic]
    code = symbol.replace('.', '-').zfill(4) if mic=='XHKG' else symbol.replace('.', '-')
    if suffix:
        code += '.' + suffix
    if not re.fullmatch('[A-Z0-9.-]+',code):
        raise ValueError('symbol')
    if cache:
        data = (cache / (code+'.json')).read_bytes()
    else:
        url = 'https://query1.finance.yahoo.com/v8/finance/chart/'+code+'?interval=1d&range=1mo&events=div%2Csplits'
        for attempt in range(3):
            try:
                with urlopen(Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=12) as response:
                    data = response.read()
                break
            except (OSError,HTTPException) as exc:
                if attempt==2 or (isinstance(exc,HTTPError) and exc.code<500):
                    raise
                time.sleep(2**attempt)
    record = json.loads(data,parse_float=Decimal)['chart']['result'][0]
    meta = record['meta']
    if meta['symbol']!=code or meta['instrumentType']!='EQUITY' or meta['exchangeName'] not in venues.split():
        raise ValueError('identity')
    if mic in ('XKRX','XKOS') and meta['currency']!='KRW':
        raise ValueError('currency')
    tz = ZoneInfo(meta['exchangeTimezoneName'])
    def stamp(t):
        return datetime.fromtimestamp(t,tz).date().isoformat()
    days = tuple(map(stamp,record['timestamp'][-window_size-1:]))
    if len(days)!=window_size+1 or tuple(sorted(set(days)))!=days or stamp(meta['regularMarketTime'])!=days[-1]:
        raise ValueError('dates')
    if expected is not None:
        # Session labels, not the provider's sometimes early regular.end, decide the cutoff.
        if days != expected:
            raise ValueError('not the six completed sessions')
    elif not cache:
        now = datetime.now(tz)
        age = (now.date()-date.fromisoformat(days[-1])).days
        if not 0<=age<=6 or (not age and now.timestamp()<meta['currentTradingPeriod']['regular']['end']):
            raise ValueError('incomplete window')
    if any(days[0]<stamp(event['date'])<=days[-1] for event in record.get('events',{}).get('splits',{}).values()):
        raise ValueError('split')
    bars = record['indicators']['quote'][0]
    if any(len(bars[k])!=len(record['timestamp']) for k in ('close','low','high','volume')):
        raise ValueError('missing bars')
    for i in range(-window_size-1,0):
        if not (bars['volume'][i]>0 and 0<bars['low'][i]<=bars['close'][i]<=bars['high'][i]):
            raise ValueError('incomplete bars')
    prices = [Decimal(x) for x in bars['close'][-window_size-1:]]
    if abs(prices[-1]-meta['regularMarketPrice'])>prices[-1]*Decimal('.00001'):
        raise ValueError('close')
    change = (prices[-1]-prices[0])/prices[0]
    if any(abs(b-a)*100>a*(30 if mic in ('XKOS','XKRX') else 70) for a,b in zip(prices,prices[1:])):
        raise ValueError('corporate action')
    series = [round(float((price-prices[0])/prices[0]*100),4) for price in prices]
    daily = (prices[-1]-prices[-2])/prices[-2]*100
    return days, code, change*100, series, float(daily)

def build(catalogue, cache=None, *, previous=None, now=None, calendar=None):
    stocks = defaultdict(dict)
    for identifier,record in catalogue.items():
        for listing in record['listings']:
            if listing['mic'] in markets and listing['type']=='common':
                stocks[listing['mic']][listing['symbol']] = identifier
    previous = previous or {}
    if previous and (previous.get('sessions'),previous.get('minPct')) != (window_size,threshold):
        raise ValueError('Cannot merge different return windows')
    eligible = sum(map(len,stocks.values()))
    venues, movers = {}, []
    failed, updated = [], []
    for mic, listing in sorted(stocks.items()):
        before = previous.get('venues',{}).get(mic)
        prior = [m for m in previous.get('movers',[]) if m['mic']==mic
                 and m['id']==listing.get(m['symbol'])]
        try:
            days = calendar(mic,now) if calendar else None
        except ValueError as exc:
            print(mic,exc)
            days = ()
        # A feed response must not replace a newer snapshot, even during retries.
        same = bool(before and days and before['asOf']==days[-1])
        symbols = list(listing)
        if before and days and before['asOf']>days[-1]:
            print('Calendar moved backwards:',mic)
            days = ()
        merging = same and before.get('listings')==listing
        if merging:
            symbols = before['missing']
            if not symbols:
                venues[mic] = before
                movers.extend(prior)
                continue
        def load(symbol):
            try:
                return get_quote((mic,symbol),cache,days)
            except (OSError,HTTPException,AttributeError,ValueError,KeyError,TypeError,IndexError,ArithmeticError) as exc:
                print(mic,symbol,str(exc)[:80])
                return None
        records = {}
        if days != ():
            with ThreadPoolExecutor(3) as pool:
                records = dict(zip(symbols,pool.map(load,symbols)))
        if days is None and any(records.values()):
            days = Counter(r[0] for r in records.values() if r).most_common(1)[0][0]
        good = {s:r for s,r in records.items() if r and r[0]==days}
        # On the same session only missing symbols are requested. An unavailable
        # venue must never erase an earlier good observation or block other venues.
        missing = sorted(set(symbols)-good.keys())
        if not good or (not merging and len(good)<len(listing)*.9):
            if before:
                # Only carry forward prices for the same issuer and ticker.
                old = before.get('listings')
                if isinstance(old,dict):
                    valid = {s for s,id_ in listing.items() if old.get(s)==id_} - set(before['missing'])
                    if valid:
                        venues[mic] = dict(before,listings=listing,checked=len(valid),
                                           missing=sorted(set(listing)-valid))
                        movers.extend(m for m in prior if m['symbol'] in valid)
            failed.append(mic)
            continue
        if merging:
            movers.extend(m for m in prior if m['symbol'] not in good)
        updated.append(mic)
        venues[mic] = dict(listings=listing,missing=missing,
                           checked=len(listing)-len(missing),**{'from':days[0],'asOf':days[-1]})
        for symbol,(_,code,pct,series,daily) in good.items():
            if pct>=threshold:
                movers.append(dict(id=listing[symbol],symbol=symbol,mic=mic,quote=code,
                                   pct=float(pct),series=series,dayPct=daily,
                                   **{'from':days[0],'asOf':days[-1]}))
    print('Updated:',updated,'Pending:',failed)
    checked = sum(v['checked'] for v in venues.values())
    if not eligible or checked < eligible*.9:
        raise ValueError('Too few valid listings. Keep the previous snapshot.')
    if calendar and failed and not updated:
        # Do not create a stream of identical commits for an unchanged feed.
        print('::warning::No new closes available for '+','.join(failed))
    windows = Counter()
    for v in venues.values():
        windows[v['from'],v['asOf']]+=v['checked']
    common = windows.most_common(1)[0][0]
    movers.sort(key=lambda row:(-row['pct'],row['symbol'],row['mic']))
    return dict(source='Yahoo Finance',sessions=window_size,minPct=threshold,eligible=eligible,
                checked=checked,firstClose=min(end for _,end in windows),
                lastClose=max(end for _,end in windows),venues=venues,movers=movers,
                **{'from':common[0],'asOf':common[1]})


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache',type=Path)
    parser.add_argument('--output',type=Path,default=desk/'movers.json')
    parser.add_argument('--due',action='store_true',help='Update closed exchanges only')
    args = parser.parse_args()
    options = {}
    if args.due or not args.cache:
        from market_sessions import closed_days
        old = json.loads(args.output.read_text()) if args.output.exists() else {}
        options = dict(previous=old,now=datetime.now(timezone.utc),calendar=closed_days)
    result = build(json.loads((desk/'company-markets.json').read_text())['companies'],args.cache,**options)
    print(result['checked'],result['eligible'],len(result['movers']))
    content = json.dumps(result,ensure_ascii=False,indent=2)+'\n'
    if not args.output.exists() or args.output.read_text()!=content:
        tmp = args.output.with_suffix('.tmp')
        tmp.write_text(content)
        tmp.replace(args.output)
