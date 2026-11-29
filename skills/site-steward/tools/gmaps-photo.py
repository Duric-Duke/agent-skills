#!/usr/bin/env python3
"""Print the full-size image URL hidden in a Google Maps photo link, or download it.

Usage:
  python3 gmaps-photo.py "<maps photo link>"               -> prints the full-size URL
  python3 gmaps-photo.py "<maps photo link>" out.jpg       -> downloads it

A Maps photo link carries the image after "!6s" (URL-encoded, ending in "=w203-h146-k-no") and the
original size after "!7i<width>!8i<height>". Asking for "=w<width>-h<height>-k-no" returns the original.
Use only for photos the owner may publish (their own Business Profile photos), one link at a time.
"""
import re
import sys
import urllib.parse
import urllib.request


def full_size_url(link: str) -> str:
    start = link.index("!6s") + 3
    end = link.index("%3Dw", start)
    base = urllib.parse.unquote(link[start:end])
    size = re.search(r"!7i(\d+)!8i(\d+)", link)
    if not size:
        return base + "=s0"
    return f"{base}=w{size.group(1)}-h{size.group(2)}-k-no"


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    url = full_size_url(sys.argv[1])
    if len(sys.argv) > 2:
        urllib.request.urlretrieve(url, sys.argv[2])
        print(sys.argv[2])
    else:
        print(url)
