"""Open round 5: the readability check of a business's site (section 1 of PROTOCOL.md).

Free and plain: one curl request with a normal browser user agent, no product, no paid service.
Usage: python3 readability-check.py https://example.com/ [more URLs]
Prints per URL: UTC time, HTTP status, final URL, page title, words of main text (scripts, styles,
head, nav, header and footer removed), whether the title is a bot-check page, how many /products/
links the page has, whether it has a cart (challenge = a bot-check title, or a known bot-check marker in the page body), up to six prices seen in the text, and textpass (HTTP 200,
not a bot-check page by its title or by a known marker in its body, and at least MIN_WORDS words of main text).
With --shop, it also reads the shop's public product list (/products.json?limit=250, the most one
request returns; only shops built on Shopify have it) and prints how many products it lists.
"""
import json
import datetime
import html
import os
import re
import subprocess
import sys
import tempfile

UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36")
MIN_WORDS = 150  # the pass line for main text (PROTOCOL.md, section 1)
CHALLENGE = re.compile(r"(?i)verifying your connection|just a moment|security checkpoint|"
                       r"attention required|access denied|are you a robot")
# Markers that bot-check pages carry in their body even when the title looks normal (Cloudflare, PerimeterX,
# Vercel, DataDome). A page that only mentions a captcha in its own text (a form builder, say) is not matched.
CHALLENGE_BODY = re.compile(r"(?i)/cdn-cgi/challenge-platform/|_cf_chl_opt|cf-chl-|px-captcha|captcha-delivery\.com|"
                            r"verifying you are human|enable javascript and cookies to continue|vercel security checkpoint")


def shop_products(url):
    base = url.rstrip("/")
    r = subprocess.run(["curl", "-sL", "-A", UA, "-m", "25", base + "/products.json?limit=250"],
                       capture_output=True, text=True)
    try:
        return len(json.loads(r.stdout)["products"])
    except Exception:
        return "none"


def check(url):
    fd, path = tempfile.mkstemp()
    os.close(fd)
    r = subprocess.run(["curl", "-sL", "-A", UA, "-H", "Accept: text/html,application/xhtml+xml",
                        "-H", "Accept-Language: en-US,en;q=0.9", "--compressed", "-m", "25",
                        "-o", path, "-w", "%{http_code} %{url_effective}", url],
                       capture_output=True, text=True)
    page = open(path, encoding="utf-8", errors="ignore").read()
    os.remove(path)
    code, final = (r.stdout.split(" ", 1) + [""])[:2]
    m = re.search(r"(?is)<title[^>]*>(.*?)</title>", page)
    title = html.unescape(m.group(1)).strip()[:60] if m else ""
    body = re.sub(r"(?is)<(script|style|noscript|svg|template|head|nav|header|footer)\b[^>]*>.*?</\1>", " ", page)
    body = html.unescape(re.sub(r"(?s)<[^>]+>", " ", body))
    words = len(re.findall(r"[A-Za-z][A-Za-z'-]+", body))
    products = len(set(re.findall(r'href="[^"]*/products/[^"?#]+', page)))
    cart = bool(re.search(r"(?i)add to (cart|bag)|/cart\b", page))
    prices = sorted(set(re.findall(r"\$\s?[0-9]+(?:\.[0-9]{2})?", body)))[:6]
    challenge = bool(CHALLENGE.search(title)) or bool(CHALLENGE_BODY.search(page))
    passed = code == "200" and not challenge and words >= MIN_WORDS
    return (f"{code} final={final} title='{title}' mainwords={words} "
            f"challenge={challenge} productlinks={products} cart={cart} prices={prices} textpass={passed}")


if __name__ == "__main__":
    shop = "--shop" in sys.argv
    for u in [a for a in sys.argv[1:] if a != "--shop"]:
        line = check(u)
        if shop:
            line += f" shopproducts={shop_products(u)}"
        print(datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M:%SZ"), u, line)
