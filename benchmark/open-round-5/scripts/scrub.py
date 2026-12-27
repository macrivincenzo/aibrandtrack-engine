# Copyright 2026 AI Brand Track. Licensed under the Apache License, Version 2.0. See LICENSE.
"""Open round 5: the scrub list of PROTOCOL.md section 5, items 1 to 8, and nothing else.

    python3 scrub.py PATH...            remove the 8 items from the files (in place)
    python3 scrub.py --check PATH...    look for the 8 items; exit 1 and list every finding

PATH is a file or a folder (read recursively). PROTOCOL.md is never scrubbed or checked (section 5). The same rules
are used in both modes, so what the check looks for is exactly what the scrub removes:

 1. AI Brand Track's own costs: money amounts the product logged as cost, token counts and credits (JSON keys such as
    estimatedUsd, costUsd, inputTokens, outputTokens, readerCredits, creditsUsed, and the round's own cost-stop log
    text "limit L next N rc 0 :: GO: measured X + next step Y <= limit Z USD", whose limit is the round's cost limit,
    which is not published either). A Source Hunter `cost` object keeps only llmCalls, scrapes and
    reads (its count of calls and page reads). Prices that a business, an AI answer or a Fixer quote states stay.
 2. Keys and tokens: token values (signed link tokens "eyJ...", "sk-...", "re_...", "Bearer ...", key=value pairs).
 3. Login and session details, and account ids: JSON keys userId, monitorId, accountId, sessionId, sessionToken,
    cookie(s); session cookie names.
 4. Approve and fix links, link signatures, tokens inside links, unsubscribe links: such a link is cut to its site
    address, or removed when the site is the test server. JSON keys approveUrl, fixUrl, unsubscribeUrl are removed.
 5. The test server's address: a Vercel deployment address (*.vercel.app), and any literal given with --literals.
 6. Test-inbox addresses: "hello+or5-fellow-1@aibrandtrack.com" becomes "[test inbox: fellow-1]".
 7. Third parties' e-mail addresses outside the answers' own text: written as "(role address at <domain>)". The text
    of an answer (the `text` or `answer` of a JSON object that has an `engine`) is not changed. AI Brand Track's public
    support address hello@aibrandtrack.com is kept.
 8. The sender's postal address, if an e-mail carries it: written as "(postal address)". Looked for in e-mail files
    (.eml, files under emails-as-arrived/ or emails/) and in target-2 lines whose source is an e-mail.

--literals FILE: extra exact strings (one per line) that must never appear, e.g. the test server's host name or an
account id. The file itself is private and is not published; the check reports them as item 5 (or 3) without
printing them.
"""
import json, os, re, sys

COST_KEYS = {'estimatedUsd', 'costUsd', 'inputTokens', 'outputTokens', 'readerCredits', 'creditsUsed', 'screenUsd',
             'totalUsd', 'usd', 'tokens', 'credits', 'bevakarenCost', 'onboardingCost', 'apiUsage', 'balances', 'balance'}
HUNTER_COST_KEEP = {'llmCalls', 'scrapes', 'reads'}
SESSION_KEYS = {'userId', 'monitorId', 'accountId', 'sessionId', 'sessionToken', 'cookie', 'cookies', 'session'}
LINK_KEYS = {'approveUrl', 'fixUrl', 'unsubscribeUrl'}
SUPPORT = 'hello@aibrandtrack.com'

COST_TEXT = re.compile(r'(?:\bZ\s+)?\blimit \d+(?:\.\d+)? next \d+(?:\.\d+)? rc \d+ :: (?:GO|STOP)\b[^"\n]*|measured \d+(?:\.\d+)? \+ next step \d+(?:\.\d+)? <= limit \d+(?:\.\d+)? USD|\b(?:estimatedUsd|costUsd|inputTokens|outputTokens|readerCredits|creditsUsed|screenUsd)\b')
TOKEN = re.compile(r'\beyJ[A-Za-z0-9_-]{16,}(?:\.[A-Za-z0-9_-]+)*|\bsk-(?:ant-|proj-|live-|test-)?[A-Za-z0-9_-]{20,}|\bsk_(?:live|test)_[A-Za-z0-9]{10,}|\bre_[A-Za-z0-9]{16,}_[A-Za-z0-9]{8,}|\bBearer\s+[A-Za-z0-9._~+/-]{20,}=*|\b(?:api[_-]?key|secret|access[_-]?token|password)\s*["\']?\s*[:=]\s*["\']?[A-Za-z0-9._~+/-]{20,}')
SESSION_TEXT = re.compile(r'better-auth\.session_token|__Secure-[A-Za-z0-9._-]+=|\bset-cookie:', re.I)
URL = re.compile(r'https?://[^\s"\'<>)\]]+')
BAD_LINK = re.compile(r'/approve/[A-Za-z0-9_.-]{8,}|/fix/[A-Za-z0-9_.-]{12,}|unsubscribe|[?&](?:token|sig|signature|t)=[A-Za-z0-9_.%-]{8,}', re.I)
TEST_SERVER = re.compile(r'(?:https?://)?[a-z0-9-]+\.vercel\.app\b[^\s"\'<>)\]]*', re.I)
INBOX = re.compile(r'[A-Za-z0-9._-]+\+(?:or\d+-)?([a-z0-9]+-\d+)@aibrandtrack\.com', re.I)
INBOX_ANY = re.compile(r'[A-Za-z0-9._-]+\+[A-Za-z0-9._+-]+@aibrandtrack\.com', re.I)
EMAIL = re.compile(r'(?<![A-Za-z0-9._%+-])[A-Za-z0-9._%+-]+@((?:[A-Za-z0-9-]+\.)+[A-Za-z]{2,})(?![A-Za-z0-9-])')
# The product's counter label, e.g. "4:fellow|fellow products@fellowproducts.com" (counter version, the counted names,
# "@", the business's own site). It is not an e-mail address and is kept as it is (added 27 December 2026, after the
# first scrub turned the label inside a note into "(role address at ...)").
# Only the six exact labels of this round are exempt (narrowed after the second review, 27 December 2026).
COUNTER_LABELS = ['4:fellow|fellow products@fellowproducts.com', '4:away@awaytravel.com', '4:bellroy@bellroy.com',
                  '4:ghost@ghost.org', '4:basecamp@basecamp.com', '4:tally@tally.so']
COUNTER_LABEL = re.compile(r"(?<![A-Za-z0-9:.])(?:" + '|'.join(re.escape(l) for l in COUNTER_LABELS) + r")(?![A-Za-z0-9.-])")
POSTAL = re.compile(r'\b\d{1,5} [A-Z][A-Za-z0-9.]*(?: [A-Z][A-Za-z0-9.]*)* (?:Street|St\.?|Avenue|Ave\.?|Road|Rd\.?|Boulevard|Blvd\.?|Lane|Ln\.?|Drive|Dr\.?|Suite|Way)\b[^\n"]*?\b[A-Z]{2} \d{5}(?:-\d{4})?\b|\bP\.?O\.? Box \d+\b')

TEXT_EXT = {'.json', '.jsonl', '.md', '.txt', '.eml', '.html', '.py', '.ts', '.cjs', '.mts', '.js', '.csv', '.tsv'}


def is_email_context(path):
    p = path.replace('\\', '/')
    return p.endswith('.eml') or '/emails-as-arrived/' in p or '/emails/' in p


def cut_link(u):
    """A bad link (item 4) becomes its site address; on the test server it is removed (item 5)."""
    if TEST_SERVER.match(u):
        return '(link removed)'
    m = re.match(r'(https?://[^/?#]+)', u)
    return m.group(1) if m else '(link removed)'


def in_counter_label(s, m):
    return any(c.start() <= m.start() and m.end() <= c.end() for c in COUNTER_LABEL.finditer(s))


def scrub_text(s, literals, answer=False, email=False):
    """Items 1-8 on one string. answer=True: the text of an AI answer (item 7 does not apply, item 4/5 only to the
    product's own links, i.e. test-server addresses)."""
    s = COST_TEXT.sub('(cost check, amount removed)', s)
    s = TOKEN.sub('(token removed)', s)
    s = SESSION_TEXT.sub('(session detail removed)', s)
    for lit in literals:
        s = s.replace(lit, '(removed)')
    if not answer:
        s = URL.sub(lambda m: cut_link(m.group(0)) if (BAD_LINK.search(m.group(0)) or TEST_SERVER.match(m.group(0))) else m.group(0), s)
    s = TEST_SERVER.sub('(test server)', s)
    s = INBOX.sub(lambda m: f'[test inbox: {m.group(1).lower()}]', s)
    if not answer:
        s = EMAIL.sub(lambda m: m.group(0) if (m.group(0).lower() == SUPPORT or in_counter_label(m.string, m)) else f'(role address at {m.group(1).lower()})', s)
    if email:
        s = POSTAL.sub('(postal address)', s)
    return s


def findings_text(s, literals, answer=False, email=False):
    out = []
    if COST_TEXT.search(s): out.append((1, COST_TEXT.search(s).group(0)))
    if TOKEN.search(s): out.append((2, TOKEN.search(s).group(0)[:12] + '…'))
    if SESSION_TEXT.search(s): out.append((3, SESSION_TEXT.search(s).group(0)))
    for lit in literals:
        if lit in s: out.append((5, '(a private literal)'))
    if not answer:
        for m in URL.finditer(s):
            if BAD_LINK.search(m.group(0)): out.append((4, m.group(0)[:60]))
    if TEST_SERVER.search(s): out.append((5, '(a *.vercel.app address)'))
    if INBOX_ANY.search(s): out.append((6, INBOX_ANY.search(s).group(0)[:5] + '…@aibrandtrack.com'))
    if not answer:
        for m in EMAIL.finditer(s):
            if m.group(0).lower() != SUPPORT and not INBOX_ANY.fullmatch(m.group(0)) and not in_counter_label(s, m): out.append((7, '…@' + m.group(1)))
    if email and POSTAL.search(s): out.append((8, POSTAL.search(s).group(0)[:40]))
    return out


def walk(o, literals, email, path='$', fix=True, finds=None, parent_key=None):
    """JSON-aware: removes keys of items 1, 3 and 4; strings get scrub_text. Answer text is recognised as the `text` or
    `answer` of an object that has an `engine` key."""
    if isinstance(o, dict):
        is_answer_obj = 'engine' in o
        is_email_line = o.get('source') == 'email'
        out = {}
        for k, v in o.items():
            p = f'{path}.{k}'
            if k in COST_KEYS or k in SESSION_KEYS or k in LINK_KEYS:
                item = 1 if k in COST_KEYS else (3 if k in SESSION_KEYS else 4)
                if finds is not None: finds.append((p, item, f'key {k}'))
                continue
            if k == 'cost' and isinstance(v, dict) and parent_key in ('sourceHunter', 'hunt'):
                extra = [x for x in v if x not in HUNTER_COST_KEEP]
                if extra and finds is not None: finds.append((p, 1, 'Source Hunter cost keys ' + ','.join(extra)))
                v = {x: v[x] for x in v if x in HUNTER_COST_KEEP}
            # The text of an answer, and the product's "<counter>:<names>@<site>" label of what a check is counted with
            # (not an e-mail address), are not rewritten by items 4 and 7.
            ans = (is_answer_obj and k in ('text', 'answer')) or k in ('countedWith', 'brandCountedWith')
            out[k] = walk(v, literals, email or is_email_line, p, fix, finds, k) if not isinstance(v, str) else \
                _str(v, literals, ans, email or is_email_line, p, fix, finds)
        return out
    if isinstance(o, list):
        return [walk(x, literals, email, f'{path}[{i}]', fix, finds, parent_key) if not isinstance(x, str)
                else _str(x, literals, False, email, f'{path}[{i}]', fix, finds) for i, x in enumerate(o)]
    return o


def _str(s, literals, answer, email, path, fix, finds):
    if finds is not None:
        for item, what in findings_text(s, literals, answer, email):
            finds.append((path, item, what))
    return scrub_text(s, literals, answer, email) if fix else s


def files_under(paths):
    for p in paths:
        if os.path.isdir(p):
            for root, _, names in os.walk(p):
                for n in sorted(names):
                    yield os.path.join(root, n)
        else:
            yield p


def process(path, literals, fix):
    """Returns the findings in the file as it was; with fix, writes the scrubbed file."""
    finds = []
    ext = os.path.splitext(path)[1].lower()
    if os.path.basename(path) == 'PROTOCOL.md' or ext not in TEXT_EXT:
        return finds
    raw = open(path, encoding='utf-8').read()
    email = is_email_context(path)
    if ext == '.json':
        data = json.loads(raw)
        new = walk(data, literals, email, '$', fix, finds)
        if fix: open(path, 'w', encoding='utf-8').write(json.dumps(new, indent=1, ensure_ascii=False) + '\n')
    elif ext == '.jsonl':
        rows = [json.loads(l) for l in raw.split('\n') if l.strip()]
        new = [walk(r, literals, email, f'line {i + 1}', fix, finds) for i, r in enumerate(rows)]
        if fix: open(path, 'w', encoding='utf-8').write(''.join(json.dumps(r, ensure_ascii=False) + '\n' for r in new))
    else:
        # This script describes the patterns it looks for; its own text is not a finding.
        if os.path.abspath(path) == os.path.abspath(__file__):
            return finds
        for i, line in enumerate(raw.split('\n')):
            for item, what in findings_text(line, literals, False, email):
                finds.append((f'line {i + 1}', item, what))
        if fix: open(path, 'w', encoding='utf-8').write(scrub_text(raw, literals, False, email))
    return [(path, p, item, what) for p, item, what in finds]


def main(argv):
    check = '--check' in argv
    literals = []
    if '--literals' in argv:
        i = argv.index('--literals'); literals = [l.rstrip('\n') for l in open(argv[i + 1]) if l.strip()]
        argv = argv[:i] + argv[i + 2:]
    paths = [a for a in argv if a != '--check']
    if not paths:
        print(__doc__); return 2
    all_finds = []; n_files = 0
    for f in files_under(paths):
        n_files += 1
        all_finds += process(f, literals, fix=not check)
    if check:
        for path, p, item, what in all_finds:
            print(f'item {item}: {path} {p}: {what}')
        print(f'scrub --check: {n_files} file(s) read, {len(all_finds)} finding(s) in {len(set(x[0] for x in all_finds))} file(s)')
        return 1 if all_finds else 0
    print(f'scrubbed; {len(all_finds)} item(s) removed or rewritten')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
