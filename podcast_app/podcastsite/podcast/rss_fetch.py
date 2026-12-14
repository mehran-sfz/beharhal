"""Read a public RSS feed over verified HTTPS, without opening private destinations."""

import ipaddress
import re
import socket
from time import monotonic
from urllib.parse import urljoin, urlsplit

import urllib3

MAX_BYTES = 5 * 1024 * 1024
DNS_HOST = re.compile(r'(?=.{1,253}\Z)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?\Z', re.ASCII)


class FeedFetchError(ValueError):
    pass


def parse_public_https_url(url):
    try:
        parsed = urlsplit(url)
        host = (parsed.hostname or '').encode('idna').decode('ascii').lower()
        if (parsed.scheme != 'https' or parsed.username is not None or parsed.password is not None
                or parsed.port not in (443, None) or parsed.fragment or not DNS_HOST.fullmatch(host)
                or host.endswith(('.local', '.internal', '.localhost', '.home.arpa', '.onion'))
                or any(c.isspace() or ord(c) < 32 or ord(c) == 127 for c in url)):
            raise ValueError
    except (ValueError, UnicodeError) as exc:
        raise FeedFetchError('لینک مستقیم و عمومی فید RSS را با HTTPS وارد کنید.') from exc
    return parsed, host


def public_ip(host):
    resolved = socket.getaddrinfo(host + '.', 443, type=socket.SOCK_STREAM)
    ips = {ipaddress.ip_address(row[4][0]) for row in resolved}
    if not ips or any(not ip.is_global or ip.is_multicast or ip.is_reserved
                      or (ip.version == 6 and (ip not in ipaddress.ip_network('2000::/3')
                           or ip in ipaddress.ip_network('2002::/16')
                           or ip in ipaddress.ip_network('2001::/23'))) for ip in ips):
        raise FeedFetchError('آدرس فید باید عمومی باشد.')
    return str(sorted(ips, key=lambda ip: (ip.version, int(ip)))[0])


def fetch_public_feed(url):
    deadline = monotonic() + 16
    for _ in range(4):
        parsed, host = parse_public_https_url(url)
        pool = response = None
        try:
            address = public_ip(host)
            remaining = deadline - monotonic()
            if remaining <= 0:
                raise FeedFetchError('دریافت فید بیش از حد طول کشید.')
            pool = urllib3.HTTPSConnectionPool(address, port=443, server_hostname=host,
                                               assert_hostname=host, cert_reqs='CERT_REQUIRED',
                                               timeout=urllib3.Timeout(connect=3, read=4, total=min(7, remaining)))
            target = (parsed.path or '/') + (('?' + parsed.query) if parsed.query else '')
            response = pool.urlopen('GET', target, headers={'Host': host, 'Accept-Encoding': 'identity'},
                                    preload_content=False, redirect=False, retries=False)
            if response.status in (301, 302, 303, 307, 308) and response.headers.get('Location'):
                url = urljoin(url, response.headers['Location'])
                continue
            if response.status != 200 or response.headers.get('Content-Encoding', 'identity').lower() != 'identity':
                raise FeedFetchError('سرور RSS فید قابل‌خواندن برنگرداند.')
            body = bytearray()
            while monotonic() < deadline:
                chunk = response.read1(min(65536, MAX_BYTES + 1 - len(body)), decode_content=False)
                if not chunk:
                    return bytes(body)
                body.extend(chunk)
                if len(body) > MAX_BYTES:
                    raise FeedFetchError('حجم فید RSS بیشتر از ۵ مگابایت است.')
            raise FeedFetchError('دریافت فید بیش از حد طول کشید.')
        except (OSError, urllib3.exceptions.HTTPError, ValueError) as exc:
            if isinstance(exc, FeedFetchError):
                raise
            raise FeedFetchError('دریافت فید RSS ممکن نشد.') from exc
        finally:
            if response is not None:
                response.close()
            if pool is not None:
                pool.close()
    raise FeedFetchError('تعداد تغییر مسیرهای فید RSS بیش از حد مجاز است.')
