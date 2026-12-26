"""Build the dated home screen from completed daily closes. Run after markets close.
Use --cache outside the checkout to replay a set of downloaded chart responses.
"""
import argparse
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime
from decimal import Decimal
import json
from pathlib import Path
import re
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

def get_quote(stock, cache):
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
        with urlopen(Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=15) as response:
            data = response.read()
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
    if not cache:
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

def build(catalogue, cache=None):
    stocks = {(l['mic'],l['symbol']):identifier for identifier,record in catalogue.items()
              for l in record['listings'] if l['mic'] in markets and l['type']=='common'}
    def load(stock):
        try:
            return get_quote(stock,cache)
        except (OSError,ValueError,KeyError,TypeError,IndexError,ArithmeticError) as error:
            print(stock, str(error)[:80])
            return None
    with ThreadPoolExecutor(4) as pool:
        quotes = dict(zip(stocks,pool.map(load,stocks)))
    windows = defaultdict(Counter)
    for (mic,_),record in quotes.items():
        if record:
            windows[mic][record[0]]+=1
    checked = 0
    movers,valid_days = [],[]
    for (mic,symbol),record in quotes.items():
        if not record or record[0]!=windows[mic].most_common(1)[0][0]:
            continue
        days,code,change,series,daily = record
        checked+=1
        valid_days.append(days)
        if change>=threshold:
            movers.append({'id':stocks[mic,symbol], 'symbol':symbol, 'mic':mic, 'quote':code,
                           'pct':float(change),'series':series,'dayPct':daily,
                           'from':days[0],'asOf':days[-1]})
    if checked < len(stocks)*.9:
        raise ValueError('Too few valid listings. Keep the previous snapshot.')
    movers.sort(key=lambda row:(-row['pct'],row['symbol']))
    common = Counter(valid_days).most_common(1)[0][0]
    return {'source':'Yahoo Finance','sessions':window_size,'minPct':threshold,'eligible':len(stocks),
            'checked':checked,'from':common[0],'asOf':common[-1],'firstClose':min(x[-1] for x in valid_days),
            'lastClose':max(x[-1] for x in valid_days),'movers':movers}

if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache',type=Path)
    parser.add_argument('--output',type=Path,default=desk/'movers.json')
    args = parser.parse_args()
    result = build(json.loads((desk/'company-markets.json').read_text())['companies'], args.cache)
    print(result['checked'],result['eligible'],len(result['movers']))
    args.output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
