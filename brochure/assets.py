# Builds the brochure's photos (JPEG, slightly warmed to sit on cream) and QR codes.
# Run with a Python that has Pillow and qrcode installed.
from pathlib import Path
from PIL import Image, ImageEnhance
import qrcode, qrcode.image.svg

ROOT = Path(__file__).resolve().parent
EV = ROOT.parent / 'public/img/recap/events'
OUT = ROOT / 'assets'
PHOTOS = ['re-vogue/re-vogue-12', 'crew-sync/crew-sync-01', 'pulse/pulse-01', 'the-carbon-inheritance/the-carbon-inheritance-02',
          'stalls/stalls-08', 'conference/conference-03', 'surreal/surreal-01', 'waste-renaissance/waste-renaissance-01', 're-vogue/re-vogue-07']
for p in PHOTOS:
    im = Image.open(EV / f'{p}-1600.webp').convert('RGB')
    im = ImageEnhance.Color(im).enhance(.82)
    warm = Image.new('RGB', im.size, (244, 230, 205))
    Image.blend(im, warm, .08).save(OUT / f"{p.split('/')[1]}.jpg", quality=88)

LINKS = {'site': 'https://sankhya-timeline.vercel.app', 'instagram': 'https://www.instagram.com/tiss.sankhya',
         'linkedin': 'https://www.linkedin.com/company/sankhyatissmumbai/', 'recap': 'https://sankhya-timeline.vercel.app/recap.html',
         'ghg': 'https://sankhya-timeline.vercel.app/reports/sankhya-2026/ghg-verification-report.pdf'}
for k, url in LINKS.items():
    q = qrcode.QRCode(border=0, error_correction=qrcode.constants.ERROR_CORRECT_M, image_factory=qrcode.image.svg.SvgPathImage)
    q.add_data(url); q.make(fit=True)
    q.make_image().save(OUT / f'qr-{k}.svg')
print('ok')
