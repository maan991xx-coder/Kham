#!/usr/bin/env python3
"""Builds the 6-slide pitch deck (pitch/index.html) as one self-contained file."""
import base64, re, sys
D = '/tmp/deck/'
def b64(p): return base64.b64encode(open(p, 'rb').read()).decode()
F = D + 'package/files/ibm-plex-sans-arabic-'
fonts = ''.join(
    f"@font-face{{font-family:Plex;font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{b64(F + sub + '-' + str(w) + '-normal.woff2')}) format('woff2');unicode-range:{rng}}}"
    for w in (400, 700) for sub, rng in (('arabic', 'U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFF,U+200C-200F'), ('latin', 'U+0000-00FF,U+2000-206F,U+20AC,U+2122,U+2190-21FF')))
def qr(n):
    s = open(D + n + '.svg').read()
    return re.sub(r'<\?xml.*?\?>', '', s).replace('width="31mm" height="31mm"', 'class="qr-svg"').replace('<path ', '<path fill="#14212A" ')
shot = lambda n: 'data:image/jpeg;base64,' + b64(D + n + '.jpg')

# ---------- illustration pieces (flat editorial: cream blocks, navy shadows, one red arrow) ----------
CREAM, CREAM_D, CREAM_DD, NAVY, RED, INK = '#EFE6D2', '#D6C9AE', '#B9A98A', '#173445', '#E2452B', '#14212A'
def block(x, y, w, h, d=46, shadow=True):
    """a block seen slightly from the side: front, top, side faces"""
    return (f'<polygon points="{x},{y} {x+w},{y} {x+w+d},{y-d*.55} {x+d},{y-d*.55}" fill="{CREAM}"/>'
            f'<polygon points="{x+w},{y} {x+w+d},{y-d*.55} {x+w+d},{y+h-d*.55} {x+w},{y+h}" fill="{CREAM_DD}"/>'
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{CREAM_D}"/>'
            + (f'<polygon points="{x},{y+h} {x+w},{y+h} {x+w-90},{y+h+70} {x-150},{y+h+70}" fill="{NAVY}" opacity=".55"/>' if shadow else ''))
def hatch(x, y, w, h):
    return ''.join(f'<line x1="{x+i}" y1="{y}" x2="{x+i-60}" y2="{y+h}" stroke="{CREAM_DD}" stroke-width="2" opacity=".5"/>' for i in range(20, w + 60, 26))
def arrow(points, sw=34):
    pts = ' '.join(f'{a},{b}' for a, b in points)
    (x1, y1), (x2, y2) = points[-2], points[-1]
    import math
    ang = math.atan2(y2 - y1, x2 - x1)
    L, W = 92, 70
    tip = (x2 + math.cos(ang) * L * .55, y2 + math.sin(ang) * L * .55)
    bl = (x2 - math.cos(ang) * L * .45 + math.cos(ang + math.pi / 2) * W, y2 - math.sin(ang) * L * .45 + math.sin(ang + math.pi / 2) * W)
    br = (x2 - math.cos(ang) * L * .45 - math.cos(ang + math.pi / 2) * W, y2 - math.sin(ang) * L * .45 - math.sin(ang + math.pi / 2) * W)
    sh = ' '.join(f'{a+18},{b+22}' for a, b in points)
    return (f'<polyline points="{sh}" fill="none" stroke="{NAVY}" stroke-opacity=".35" stroke-width="{sw}" stroke-linejoin="miter"/>'
            f'<polyline class="arw" points="{pts}" fill="none" stroke="{RED}" stroke-width="{sw}" stroke-linejoin="miter" pathLength="1"/>'
            f'<polygon class="arh" points="{tip[0]:.0f},{tip[1]:.0f} {bl[0]:.0f},{bl[1]:.0f} {br[0]:.0f},{br[1]:.0f}" fill="{RED}"/>')
def brush(x, y, rot):
    return (f'<g transform="translate({x} {y}) rotate({rot})"><rect x="-8" y="-150" width="16" height="130" rx="6" fill="{INK}"/>'
            f'<rect x="-22" y="-24" width="44" height="26" fill="#9AA7AE"/><path d="M-26 2h52l-6 58h-40z" fill="{RED}"/></g>')
def truck(x, y, s=1):
    return (f'<g transform="translate({x} {y}) scale({s})"><rect x="0" y="0" width="300" height="120" rx="10" fill="{CREAM}"/>'
            f'<rect x="0" y="0" width="300" height="120" rx="10" fill="url(#hatch)" opacity=".5"/>'
            f'<path d="M300 30h80l50 50v40H300z" fill="{INK}"/><rect x="318" y="44" width="54" height="34" rx="4" fill="#7FB3C4"/>'
            f'<circle cx="70" cy="128" r="28" fill="{INK}"/><circle cx="70" cy="128" r="11" fill="{CREAM_D}"/>'
            f'<circle cx="370" cy="128" r="28" fill="{INK}"/><circle cx="370" cy="128" r="11" fill="{CREAM_D}"/>'
            f'<polygon points="0,156 430,156 380,200 -60,200" fill="{NAVY}" opacity=".45"/></g>')
def pin(x, y, c=RED):
    return f'<g transform="translate({x} {y})"><path d="M0 0c-26-34-40-52-40-74a40 40 0 0 1 80 0c0 22-14 40-40 74z" fill="{c}"/><circle cx="0" cy="-74" r="15" fill="{CREAM}"/></g>'
def mound(x, y, w, h):
    return (f'<polygon points="{x},{y} {x+w*.42},{y-h} {x+w*.55},{y-h*.86} {x+w},{y}" fill="{CREAM_D}"/>'
            f'<polygon points="{x+w*.42},{y-h} {x+w*.55},{y-h*.86} {x+w},{y} {x+w*.62},{y}" fill="{CREAM_DD}"/>'
            f'<polygon points="{x-40},{y} {x+w+20},{y} {x+w-60},{y+50} {x-160},{y+50}" fill="{NAVY}" opacity=".5"/>')
DEFS = (f'<defs><pattern id="hatch" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">'
        f'<line x1="0" y1="0" x2="0" y2="22" stroke="{CREAM_DD}" stroke-width="3"/></pattern></defs>')
def art(body, vb='0 0 1920 1080', cls='art'):
    return f'<svg class="{cls}" viewBox="{vb}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{DEFS}{body}</svg>'

# slide 1: stairs + rising arrow + brush (the reference composition, mirrored for RTL)
ART1 = art(block(700, 800, 1300, 280) + block(380, 640, 420, 440) + block(60, 720, 360, 360)
           + f'<rect x="380" y="640" width="420" height="440" fill="url(#hatch)" opacity=".35"/>'
           + arrow([(1060, 860), (860, 690), (690, 740), (540, 520), (400, 560), (280, 300)])
           + brush(1120, 870, -40))
# slide 2: three material stacks
def stack(x, y, cols):
    return ''.join(block(x, y - i * 92, 230, 92, 40, i == 0).replace(CREAM_D, c, 1) for i, c in enumerate(cols))
ART2 = art(stack(160, 900, ['#D6C9AE', '#CDBF9F', '#E7DDC6']) + stack(460, 900, ['#B98B5A', '#C99A66']) + stack(760, 900, ['#9AA7AE', '#AEB8BE', '#8E9AA1', '#BAC3C8'])
           + arrow([(240, 520), (520, 470), (820, 330)], 26))
# slide 3: heaps that keep growing + arrow down into the dump
ART3 = art(mound(40, 1000, 420, 260) + mound(300, 1010, 520, 380) + mound(640, 1020, 300, 170)
           + arrow([(800, 440), (600, 520), (500, 480), (380, 600)], 28))
# slide 4: truck on a road + pins (route through everyone)
ART4 = art(f'<path d="M-40 980 C 380 880, 760 1010, 1200 900 S 1800 860, 1980 940" fill="none" stroke="{CREAM}" stroke-width="64" stroke-linecap="round" opacity=".9"/>'
           f'<path d="M-40 980 C 380 880, 760 1010, 1200 900 S 1800 860, 1980 940" fill="none" stroke="{INK}" stroke-width="5" stroke-dasharray="30 26" opacity=".6"/>'
           + pin(260, 950) + pin(780, 975, INK) + pin(1460, 915) + truck(130, 640, .8))
# slide 6: big arrow to the top
ART6 = art(block(80, 780, 560, 300) + block(330, 620, 300, 460) + arrow([(720, 880), (560, 740), (450, 790), (250, 420)]) + brush(780, 880, -35))

# ---------- slides ----------
SLIDES = []
def slide(n, kicker, title, body, art_svg='', band='', cls=''):
    SLIDES.append(f'''<section class="slide {cls}" data-n="{n}" aria-label="{title}">
  <div class="grain"></div>{art_svg}
  <header class="top"><span>تدوير صناعي · مسابقة الابتكار</span><span>ديسمبر 2026</span></header>
  <div class="head"><p class="kick"><i></i>{kicker}</p><h1>{title}</h1></div>
  {body}
  {f'<div class="band"><p>{band}</p></div>' if band else ''}
  <footer class="pg"><b>{n:02d}</b> / 06</footer>
</section>''')

slide(1, 'فريق المشروع الطلابي', 'تدوير صناعي',
      '<p class="sub">سوق المواد الخام المتبقية في شمال الشرقية</p>', ART1,
      'المصنع يتخلّص من مادته، والمشتري يأخذها بالكيس أو بالطن، والسعر واضح: <b>المادة + النقل + 6%</b>. الولايات الست فقط: إبراء، المضيبي ومعها سناو، بدية، القابل، وادي بني خالد، دماء والطائيين.', 'hero')

slide(2, 'ملخص المشروع', 'الفكرة',
      '''<ul class="pts">
  <li><b>من يبيع؟</b><span>مصانع ومحاجر الشرقية</span></li>
  <li><b>من يشتري؟</b><span>ورش، مطاحن، مزارع، مستثمرون</span></li>
  <li><b>كيف؟</b><span>طلب ← توزيع ← شاحنة مشتركة</span></li>
  <li><b>السعر</b><span>المادة + النقل + <em>6%</em> عمولة</span></li>
</ul>''', ART2,
      'المشغّل اليوم فريقنا، والهدف أن تتبنّى الحكومة المنصة وتشغّلها.', 'right')

slide(3, 'المشكلة', 'مخلفات تُرمى',
      '''<div class="nums">
  <div><b>5–6</b><small>مليون طن</small><span>مخلفات رخام سنوياً في عُمان</span></div>
  <div><b>43,216</b><small>طن</small><span>نفايات صناعية استلمتها «بيئة» في 2025</span></div>
  <div><b>1/1/2026</b><small>&nbsp;</small><span>وقف تصدير الخردة والبلاستيك</span></div>
</div>
<ul class="pts slim">
  <li><b>المصنع</b><span>ما يعرف مين يحتاج مادته</span></li>
  <li><b>المشتري الصغير</b><span>ما يقدر ياخذ 20 طن</span></li>
</ul>''', ART3,
      'المصادر: Oman Observer (مارس وديسمبر 2025) · Oman Observer عن «بيئة» 2025 · Times of Oman (يناير 2026).', 'right')

steps = [('السوق العكسي', 'المصنع يطلب، والموردون يعرضون'), ('خريطة الترابط', 'أقرب منشأة لك'), ('المؤشرات', 'أرقام كل ولاية'),
         ('السوق', 'شراء بالكيس أو بالطن'), ('جولة التوزيع', 'كل 6 أشهر، حسب مبلغك'), ('المستشار الذكي', 'يقترح المادة ويقارن السعر'), ('الشهادات', 'للبائع وللمشتري')]
slide(4, 'الحل المقترح', 'سبع صفحات',
      '<ol class="seven">' + ''.join(f'<li><i>{i+1}</i><b>{t}</b><span>{d}</span></li>' for i, (t, d) in enumerate(steps)) + '</ol>', ART4,
      'شاحنة واحدة تمر على الجميع، وتنقسم كلفتها. والنتيجة: دخل للمصنع، ومادة رخيصة للمشتري، ونفايات أقل في المكب.', 'wide')

slide(5, 'العرض التجريبي', 'جرّب الموقع',
      f'''<div class="demo">
  <figure class="browser b1"><div class="bar"><i></i><i></i><i></i></div><img src="{shot('market')}" alt="صفحة السوق"></figure>
  <figure class="browser b2"><div class="bar"><i></i><i></i><i></i></div><img src="{shot('map')}" alt="خريطة الترابط"></figure>
  <a class="link" href="https://maan991xx-coder.github.io/Kham/" target="_blank" rel="noopener"><span class="qr">{qr('site')}</span><span><small>رابط الموقع</small><b dir="ltr">maan991xx-coder.github.io/Kham</b></span></a>
</div>''', '',
      'يعمل على الجوال والحاسوب، بالعربية والإنجليزية، وبدون إنترنت. كل الأرقام التجارية فيه أمثلة.', 'right s5')

slide(6, 'رابط العرض', 'شكراً لكم',
      f'''<a class="link big" href="https://maan991xx-coder.github.io/Kham/pitch/" target="_blank" rel="noopener"><span class="qr">{qr('deck')}</span><span><small>رابط العرض التقديمي</small><b dir="ltr">maan991xx-coder.github.io/Kham/pitch</b></span></a>
<p class="next"><b>الخطوة الجاية</b>تجربة ميدانية 8 أسابيع في الولايات الست</p>''', ART6,
      'نحوّل ما يُرمى في شمال الشرقية إلى اقتصاد يبقى فيها.', 'right')

CSS = fonts + '''
*{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%;background:#0E1A21;overflow:hidden;font-family:Plex,system-ui,sans-serif;color:#fff}
.deck{position:fixed;inset:0;display:grid;place-items:center}
.stage{width:1920px;height:1080px;position:relative;transform-origin:center;flex:none}
.slide{position:absolute;inset:0;overflow:hidden;background:#3C8DA6;opacity:0;visibility:hidden;transition:opacity .5s ease,visibility 0s .5s;border-radius:0}
.slide.on{opacity:1;visibility:visible;transition:opacity .5s ease}
.slide::before{content:"";position:absolute;inset:0;background:radial-gradient(1200px 700px at 30% 20%,rgba(255,255,255,.12),transparent 60%),radial-gradient(900px 600px at 90% 100%,rgba(10,40,55,.35),transparent 70%)}
.grain{position:absolute;inset:0;opacity:.28;mix-blend-mode:multiply;pointer-events:none;z-index:3;
 background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .1  0 0 0 0 .15  0 0 0 0 .18  0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}
.art{position:absolute;inset:0;width:100%;height:100%;z-index:1}
.top{position:absolute;top:34px;inset-inline:0;display:flex;justify-content:center;gap:28px;font-size:20px;color:rgba(255,255,255,.7);letter-spacing:.02em;z-index:4}
.head{position:absolute;top:110px;inset-inline-start:110px;z-index:4}
.kick{display:flex;align-items:center;gap:22px;font-size:34px;color:#fff;font-weight:400;margin-bottom:6px}
.kick i{width:4px;height:52px;background:rgba(255,255,255,.75);display:block}
h1{font-weight:700;font-size:210px;line-height:1.02;letter-spacing:-.01em;text-shadow:0 6px 0 rgba(20,52,69,.25)}
.hero h1{font-size:250px}
.sub{position:absolute;top:440px;inset-inline-start:118px;font-size:46px;font-weight:700;color:#fff;z-index:4;max-width:900px;line-height:1.35}
.band{position:absolute;inset-inline:0;bottom:0;z-index:5;background:rgba(18,28,33,.74);backdrop-filter:blur(4px);padding:34px 110px 38px}
.band p{font-size:30px;line-height:1.6;color:rgba(255,255,255,.92);max-width:1600px}
.band b{color:#FFB199}
.pg{position:absolute;bottom:40px;inset-inline-end:110px;z-index:6;font-size:22px;color:rgba(255,255,255,.6)}
.pg b{color:#fff}
.hero .pg{display:none}
/* points */
.pts{position:absolute;z-index:4;top:400px;inset-inline-start:110px;list-style:none;display:grid;gap:22px;width:860px}
.pts li{display:grid;grid-template-columns:270px 1fr;align-items:baseline;gap:24px;padding-bottom:18px;border-bottom:2px solid rgba(255,255,255,.28)}
.pts b{font-size:40px;font-weight:700}
.pts span{font-size:40px;color:rgba(255,255,255,.92)}
.pts em{font-style:normal;color:#FFD0C2;background:#E2452B;padding:0 14px;border-radius:10px;color:#fff}
.pts.slim{top:720px;gap:12px}
.pts.slim li{grid-template-columns:330px 1fr;padding-bottom:10px}
.pts.slim b,.pts.slim span{font-size:34px}
.nums{position:absolute;z-index:4;top:420px;inset-inline-start:110px;display:grid;grid-template-columns:repeat(3,280px);gap:40px}
.nums div{display:grid}
.nums b{font-size:72px;font-weight:700;line-height:1;direction:ltr;text-align:right}
.nums small{font-size:30px;color:#FFD0C2;margin:6px 0 4px}
.nums span{font-size:26px;max-width:320px;line-height:1.4;color:rgba(255,255,255,.88)}
/* seven */
.wide .head{top:96px}.wide h1{font-size:170px}
.seven{position:absolute;z-index:4;top:350px;inset-inline:110px;list-style:none;display:grid;grid-template-columns:repeat(4,1fr);gap:22px}
.seven li{background:rgba(239,230,210,.95);color:#14212A;border-radius:28px;padding:26px 28px 28px;display:grid;gap:6px;box-shadow:14px 18px 0 rgba(23,52,69,.35);min-height:170px}
.seven li i{font-style:normal;width:52px;height:52px;border-radius:50%;background:#E2452B;color:#fff;display:grid;place-items:center;font-weight:700;font-size:28px}
.seven li b{font-size:36px;font-weight:700}
.seven li span{font-size:26px;color:#3A4A52}
.seven li:nth-child(-n+3) i{background:#14212A}
/* demo */
.demo{position:absolute;inset:0;z-index:4}
.browser{position:absolute;background:#F4EFE4;border-radius:22px;overflow:hidden;box-shadow:24px 30px 0 rgba(23,52,69,.45)}
.browser .bar{height:34px;display:flex;gap:9px;align-items:center;padding:0 16px;background:#E6DECD}
.browser .bar i{width:12px;height:12px;border-radius:50%;background:#C8BBA2}
.browser img{display:block;width:100%}
.b1{width:660px;top:430px;inset-inline-end:100px;transform:rotate(-2deg)}
.b2{width:460px;top:660px;inset-inline-end:420px;transform:rotate(3deg)}
.link{position:absolute;display:flex;align-items:center;gap:30px;color:#fff;text-decoration:none;top:420px;inset-inline-start:110px;z-index:5}
.link .qr{background:#EFE6D2;padding:16px;border-radius:24px;box-shadow:14px 16px 0 rgba(23,52,69,.4)}
.qr-svg{width:220px;height:220px;display:block}
.link small{display:block;font-size:30px;color:rgba(255,255,255,.8)}
.link b{display:block;font-size:44px;font-weight:700;border-bottom:4px solid #E2452B;padding-bottom:4px}
.demo .link{top:420px;flex-direction:row;align-items:center;gap:28px}
.demo ~ .head h1,.right .demo+* {}
.s5 h1{font-size:170px}
.big{top:420px}
.next{position:absolute;z-index:4;top:740px;inset-inline-start:110px;font-size:34px;color:rgba(255,255,255,.92);display:grid;gap:4px}
.next b{font-size:26px;color:#FFD0C2;font-weight:400}
/* motion */
.arw{stroke-dasharray:1;stroke-dashoffset:1}
.on .arw{animation:draw 1.4s .25s cubic-bezier(.6,.1,.2,1) forwards}
.arh{opacity:0}.on .arh{animation:pop .35s 1.5s forwards}
.on h1,.on .sub,.on .pts li,.on .nums div,.on .seven li,.on .link,.on .browser,.on .next{animation:rise .7s cubic-bezier(.2,.8,.2,1) both}
.on .pts li:nth-child(2),.on .nums div:nth-child(2),.on .seven li:nth-child(2){animation-delay:.08s}
.on .pts li:nth-child(3),.on .nums div:nth-child(3),.on .seven li:nth-child(3){animation-delay:.16s}
.on .pts li:nth-child(4),.on .seven li:nth-child(4){animation-delay:.24s}
.on .seven li:nth-child(5){animation-delay:.32s}.on .seven li:nth-child(6){animation-delay:.4s}.on .seven li:nth-child(7){animation-delay:.48s}
.on .b2{animation-delay:.15s}
@keyframes draw{to{stroke-dashoffset:0}}@keyframes pop{to{opacity:1}}
@keyframes rise{from{opacity:0;translate:0 40px}}
.b1{animation-name:rise}
.nav{position:fixed;bottom:18px;left:18px;display:flex;gap:8px;z-index:20;opacity:.35;transition:opacity .2s}
.nav:hover{opacity:1}
.nav button{width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.15);color:#fff;font-size:22px;cursor:pointer}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.arw{stroke-dashoffset:0}.arh{opacity:1}}
@media print{@page{size:1920px 1080px;margin:0}html,body{overflow:visible;background:none}.deck{position:static;display:block}.stage{transform:none!important}
 .slide{position:relative;opacity:1;visibility:visible;page-break-after:always;break-after:page;width:1920px;height:1080px}.arw{stroke-dashoffset:0}.arh{opacity:1}.nav{display:none}
 .slide *{animation:none!important}}
'''
JS = '''
const S=[...document.querySelectorAll('.slide')],st=document.querySelector('.stage');let i=0;
const fit=()=>{const k=Math.min(innerWidth/1920,innerHeight/1080);st.style.transform=`scale(${k})`};
const go=n=>{i=Math.max(0,Math.min(S.length-1,n));S.forEach((s,j)=>s.classList.toggle('on',j===i));history.replaceState(null,'','#'+(i+1))};
addEventListener('resize',fit);fit();go((parseInt(location.hash.slice(1))||1)-1);
addEventListener('keydown',e=>{if(['ArrowLeft','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();go(i+1)}else if(['ArrowRight','PageUp','Backspace'].includes(e.key)){e.preventDefault();go(i-1)}else if(e.key==='Home')go(0);else if(e.key==='End')go(S.length-1);else if(e.key==='f'||e.key==='F'){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})}});
document.querySelector('[data-next]').onclick=()=>go(i+1);document.querySelector('[data-prev]').onclick=()=>go(i-1);
document.addEventListener('click',e=>{if(e.target.closest('a,button'))return;go(e.clientX<innerWidth/2?i+1:i-1)});
let x0=null;addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true});addEventListener('touchend',e=>{if(x0===null)return;const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>50)go(d>0?i+1:i-1);x0=null});
'''
html = f'''<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>تدوير صناعي — العرض التقديمي</title>
<meta name="description" content="عرض تدوير صناعي في 6 شرائح: العنوان، الملخص، المشكلة، الحل (7 صفحات)، رابط الموقع، رابط العرض.">
<style>{CSS}</style></head><body>
<main class="deck"><div class="stage">
{''.join(SLIDES)}
</div></main>
<div class="nav"><button type="button" data-prev aria-label="السابق">›</button><button type="button" data-next aria-label="التالي">‹</button></div>
<script>{JS}</script></body></html>'''
open(sys.argv[1] if len(sys.argv) > 1 else D + 'index.html', 'w', encoding='utf-8').write(html)
print(len(html))
