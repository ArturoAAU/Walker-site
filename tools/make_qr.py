"""Makes a print-ready QR code for your website.

Usage:
    pip install "qrcode[pil]"
    python tools/make_qr.py https://your-link.vercel.app

It writes qr.png (for slides and posters) and qr.svg (for print) next to this script.
The QR uses the highest error correction, so it still scans if the print is a little worn.
"""
import sys
from pathlib import Path

import qrcode
import qrcode.image.svg
from qrcode.constants import ERROR_CORRECT_H

if len(sys.argv) != 2 or not sys.argv[1].startswith("http"):
    sys.exit("Give the full link, for example: python tools/make_qr.py https://your-link.vercel.app")

url = sys.argv[1]
out = Path(__file__).resolve().parent

qr = qrcode.QRCode(error_correction=ERROR_CORRECT_H, box_size=24, border=4)
qr.add_data(url)
qr.make(fit=True)

qr.make_image(fill_color="#1F4E3D", back_color="white").save(out / "qr.png")
qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage, error_correction=ERROR_CORRECT_H, border=4).save(out / "qr.svg")
print("Saved", out / "qr.png", "and", out / "qr.svg", "for", url)
