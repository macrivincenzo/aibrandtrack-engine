"""Open round 5, section 7 step 6 (draft): an exported .eml -> its subject and the text of its HTML part, words unchanged.
One rule for what is left out: the button (the product's button table: a link drawn as a button, with its label) and the
date line (the smaller line under the message, "Check of ..." / "Fixer's run of ..."). Tags removed, line breaks kept,
entities decoded, nothing added. Link addresses are not kept (only link text). Usage: python3 -I eml2text.py file.eml [...]"""
import sys, re, html, json
from email import policy
from email.parser import BytesParser

BUTTON = re.compile(r'(?is)<table[^>]*style="margin:16px 0 8px;"[^>]*>\s*<tr>\s*<td[^>]*>\s*<a [^>]*display:inline-block[^>]*>.*?</a>\s*</td>\s*</tr>\s*</table>')
DATELINE = re.compile(r'(?is)<br>\s*<span style="display:block;margin-top:6px;font-size:15px;[^"]*">.*?</span>')

def extract(path):
    msg = BytesParser(policy=policy.default).parse(open(path, 'rb'))
    part = msg.get_body(preferencelist=('html',))
    raw = part.get_content() if part else ''
    n_button = len(BUTTON.findall(raw)); n_date = len(DATELINE.findall(raw))
    body = DATELINE.sub('', BUTTON.sub('', raw))
    body = re.sub(r'(?is)<(head|style|script)\b.*?</\1>', '', body)
    body = re.sub(r'(?i)<br\s*/?>', '\n', body)
    body = re.sub(r'(?i)</(p|tr|table|div)>', '\n', body)
    body = html.unescape(re.sub(r'(?s)<[^>]+>', '', body)).replace('\xa0', ' ')
    lines = [re.sub(r'[ \t]+', ' ', l).strip() for l in body.split('\n')]
    text = '\n'.join(l for l in lines if l)
    return {'file': path.split('/')[-1], 'dateHeader': msg.get('Date'), 'received': ((msg.get_all('Received') or [''])[0].rsplit(';', 1) + [''])[1].strip() or None, 'subject': str(msg.get('Subject') or ''),
            'buttonsLeftOut': n_button, 'dateLinesLeftOut': n_date, 'text': text}

if __name__ == '__main__':
    for p in sys.argv[1:]:
        print(json.dumps(extract(p), ensure_ascii=False))
