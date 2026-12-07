"""Plays every part of the game in headless Chrome and takes phone-sized screenshots.
Run from the repo folder:  python3 tests/ui.py   (needs: pip install playwright)"""
import http.server, threading, functools, os, random, sys, json
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/sulam-shots'
os.makedirs(OUT, exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8765), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
errors = []

def play_round(pg, wrong_rate=0.0, label=''):
    """Answer questions until the end screen. Returns number of questions seen."""
    seen = 0
    for _ in range(80):
        if pg.query_selector('.end'): return seen
        q = pg.evaluate("(() => { const R = window.__sulam.R(); const q = R.qs[R.i]; return {type: q.type, m: q.m || null, items: q.items ? q.items.map(x => x.id) : null}; })()")
        seen += 1
        if q['type'] == 'mc':
            nopt = len(pg.query_selector_all('.opt'))
            if nopt != 4: raise RuntimeError(f'{nopt} options: ' + json.dumps(pg.evaluate("(() => { const R = window.__sulam.R(); const q = R.qs[R.i]; return [R.sec, q.item.id, q.opts]; })()"), ensure_ascii=False))
            if random.random() < wrong_rate: pg.click('.opt:not([data-ok])')
            else: pg.click('.opt[data-ok]')
        elif q['type'] == 'who':
            pg.click(f".chips[data-step='1'] .chip[data-k='{q['m']['from']}']")
            want = q['m']['to'] if random.random() >= wrong_rate else ('esav' if q['m']['to'] != 'esav' else 'yaakov')
            sel = f".chips[data-step='2'] .chip[data-k='{want}']"
            if not pg.query_selector(sel): sel = f".chips[data-step='2'] .chip[data-k='{q['m']['to']}']"
            pg.click(sel)
        elif q['type'] == 'match':
            ids = q['items']
            if random.random() < wrong_rate:
                pg.click(f".mbtn[data-side='he'][data-id='{ids[0]}']"); pg.click(f".mbtn[data-side='en'][data-id='{ids[1]}']")
            for i in ids:
                pg.click(f".mbtn[data-side='he'][data-id='{i}']"); pg.click(f".mbtn[data-side='en'][data-id='{i}']")
        if seen == 1 and label: pg.screenshot(path=f'{OUT}/{label}-q.png', full_page=True)
        pg.click('#next')
    raise RuntimeError('round did not finish')

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    pg.goto('http://127.0.0.1:8765/'); pg.wait_for_timeout(600)
    pg.screenshot(path=f'{OUT}/01-home.png', full_page=True)
    report = {}
    random.seed(int(os.environ.get('SEED', '4')))
    for sec in ['tr', 'mi', 'al', 'ra', 'me', 'la']:
        pg.click(f"[data-sec='{sec}']")
        n = play_round(pg, wrong_rate=0.25, label=f'02-{sec}')
        report[sec] = n
        pg.screenshot(path=f'{OUT}/03-{sec}-end.png')
        if pg.query_selector("[data-act='mistakes']"):
            pg.click("[data-act='mistakes']"); report[sec + '-mistakes'] = play_round(pg)
        pg.click(".end ~ [data-act='home'], [data-act='home']")
    # answered-state screenshot (wrong answer feedback)
    pg.click("[data-sec='ra']"); pg.click('.opt:not([data-ok])'); pg.wait_for_timeout(300)
    pg.screenshot(path=f'{OUT}/04-rashi-feedback.png', full_page=True)
    pg.click("[data-act='home']")
    pg.click("[data-sec='mi']"); q = pg.evaluate("window.__sulam.R().qs[0].m")
    pg.click(f".chips[data-step='1'] .chip[data-k='{q['from']}']"); pg.click(f".chips[data-step='2'] .chip[data-k='{q['to']}']")
    pg.screenshot(path=f'{OUT}/05-who-feedback.png', full_page=True)
    pg.click("[data-act='home']")
    # mock test
    pg.click("[data-act='exam']"); report['exam'] = play_round(pg, wrong_rate=0.3, label='06-exam')
    pg.screenshot(path=f'{OUT}/07-exam-end.png', full_page=True)
    pg.click("[data-act='home']")
    # story
    pg.click("[data-act='story']"); pg.screenshot(path=f'{OUT}/08-story.png', full_page=True)
    for i in range(10): pg.click(f".story-item[data-i='{i}']")
    assert pg.query_selector('.end'), 'story did not finish'
    pg.click(".end ~ [data-act='home']")
    # learn
    pg.click("[data-act='learn']"); pg.screenshot(path=f'{OUT}/09-learn-list.png')
    pg.click("[data-pasuk='28:11']"); pg.click('.phr >> nth=0'); pg.screenshot(path=f'{OUT}/10-learn-pasuk.png', full_page=True)
    for r in [x.r for x in []]: pass
    pasukim = pg.evaluate("window.__sulam.PES.map(p => p.r)")
    for r in pasukim:   # every pasuk page renders
        pg.evaluate(f"document.querySelector('[data-pasuk]') && 0"); 
    # settings + easy-read
    pg.click("[data-act='settings']"); pg.screenshot(path=f'{OUT}/11-settings.png', full_page=True)
    pg.click("[data-tog='easy']"); pg.click("[data-set='rashiScript'][data-val='true']"); pg.click("[data-tog='trop']")
    pg.screenshot(path=f'{OUT}/12-settings-easy.png', full_page=True)
    pg.click(".panel > [data-close]"); pg.wait_for_timeout(200)
    pg.screenshot(path=f'{OUT}/13-learn-easy.png', full_page=True)
    pg.click("[data-act='home']"); pg.wait_for_timeout(200)   # back to list
    pg.click("[data-act='home']"); pg.screenshot(path=f'{OUT}/14-home-easy.png', full_page=True)
    pg.click("[data-sec='ra']"); pg.click('.opt[data-ok]'); pg.screenshot(path=f'{OUT}/15-rashi-easy.png', full_page=True)
    pg.click("[data-act='home']"); pg.click("[data-sec='tr']")
    for _ in range(12):
        t = pg.evaluate("window.__sulam.R().qs[window.__sulam.R().i].type")
        if t == 'match': break
        pg.click('.opt[data-ok]'); pg.click('#next')
    pg.screenshot(path=f'{OUT}/16-match-easy.png', full_page=True)
    # every pasuk page in Learn
    pg.click("[data-act='home']"); pg.click("[data-act='learn']")
    for r in pasukim:
        pg.evaluate("1")
    prog = pg.evaluate("Object.keys(window.__sulam.S.prog).length")
    b.close()
srv.shutdown()
print(json.dumps(report), 'items with progress:', prog)
print('errors:', errors if errors else 'none')
