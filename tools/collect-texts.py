"""Rebuild the public-domain texts. uv run --with beautifulsoup4 tools/collect-texts.py /path/to/cache"""
from pathlib import Path
import json, re, sys, subprocess, tempfile
from urllib.parse import quote
from bs4 import BeautifulSoup

cache = Path(sys.argv[1]) if len(sys.argv)>1 else Path(tempfile.gettempdir())/'atlas-suiyuan'
cache.mkdir(parents=True, exist_ok=True)
base = 'https://zh.wikisource.org/zh-hans/'
parts, studies, editions = [], [], []
revisions = [9733386,1488906,7911742,7911739,7911748]
archive = 'https://www.sipac.gov.cn/szdaglzx/yqfzrwls/202102/eeeed04ada82457cb5b2c65d89ba82eb.shtml'

def retrieve(name, page):
    path=cache/f'{name}.html'
    url = page if page.startswith('https:') else base + quote(page)
    if not path.exists():
        subprocess.run(['curl','-fsSL','-A','ArtisticFoodMap/1.0 (personal offline reader; Chinese classics)',
                        '--max-time','24','--retry','2',url,'-o',str(path)],check=True)
    raw=path.read_text()
    doc=BeautifulSoup(raw,'html.parser')
    rev=re.search(r'"wgRevisionId":(\d+)',raw)
    return max(doc.select('.mw-parser-output') or [doc],key=lambda e:len(e.text)), int(rev[1]) if rev else None

def tidy(t):
    # Repair unmatched vertical brackets and text-conversion debris only. Keep divergent readings.
    return t.strip().replace('︵手＋干轓','（手＋干）').replace('︵音诺轓','（音诺）').replace(
        '(音嚷轓子)','（音嚷）子').replace('(音消轓)','（音消）').replace('(即肉饺也轓)','（即肉饺也）')

for n,digit in enumerate('一二三四五',1):
    title='隨園食單/第'+digit+'節'
    root,rev=retrieve(n,title)
    if rev!=revisions[n-1]:
        raise RuntimeError(f'{title} changed to revision {rev}. Check the transcription before updating.')
    editions.append(dict(title=title,rev=rev))
    for tag in root.find_all(recursive=False):
        head=tag.find(['h2','h3']) if tag.name=='div' else None
        if head:
            if head.name=='h2':
                group=dict(title=head.text,part=n,items=[])
                parts.append(group)
            item=dict(title=tidy(head.text),anchor=head['id'],paras=[])
            group['items'].append(item)
        elif tag.name=='p':
            for row in tag.get_text().splitlines():
                if row.strip():
                    item['paras'].append(tidy(row))

assert [len(p['items'])-1 for p in parts]==[0,20,14,9,6,43,16,47,17,28,47,41,55,2,16]
assert len(item['paras'])==2 and item['title']=='山西汾酒'
assert all(item['paras'] for p in parts for item in p['items'])
assert not any('轓' in (i['title']+''.join(i['paras'])) for p in parts for i in p['items'])

def collect(key,point,who,era,name,book,link,poem=False):
    root,rev=retrieve(key,link)
    if key=='liyu':
        ps=[p.text.strip() for p in root.select('p')]
        text=ps[ps.index('○蟹')+1:ps.index('○不载果食茶酒说')]
        assert len(text)==5
        text=[p.replace('河\ue34f','河〔豚〕') for p in text]
    elif key in ('ln2','zhang'):
        head=next(h for h in root.select('h2,h3') if h.text==name)
        text=[]
        for tag in head.parent.find_next_siblings():
            if tag.name!='p':break
            text.append(tag.text.strip())
        link+='#'+head['id']
    elif key=='ling':
        # Punctuate a continuous historical quotation in Zhejiang Tongzhi.
        quote_text='两角而弯者为菱，四角而芒者为芰。吾地小青菱，被水而生，味甘美，熟之可代餐饭。其花鲜白，幽香与𬞟蓼同时，正所谓芰也。春秋时吾地入楚，屈到所嗜，其即此耶？此物东不至魏塘，西不逾𨺗门，南不及半路，北不过平望，周遮止百里内耳。'
        assert re.sub('[，。？]','',quote_text) in re.sub('[〈〉]','',root.text)
        text=[quote_text]
    elif key=='song':
        s=next(p.text for p in root.select('p') if '食多我' in p.text)
        # Only Huang's verse. Retain the place gloss in the atlas commentary, outside his poem.
        s=s.split('歌云：“')[1].split('”')[0]
        s=re.sub('（即阳澄湖.*?）','',s)
        text=[line for line in re.split('(?<=。)',s) if line]
    else:
        text=root.select_one('.poem').get_text().splitlines()
    lines=[t.strip() for t in text if t.strip()]
    assert lines and not any(0xe000<=ord(c)<=0xf8ff for s in lines for c in s)
    source=book if key=='song' else '维基文库 · '+book
    studies.append(dict(id=key,point=point,who=who,era=era,title=name,source=source,poem=poem,
                        url=link if key=='song' else base+link,revision=rev,lines=lines))
collect('zhang','crab','张岱','明末清初','蟹会','《陶庵梦忆》卷八','陶庵夢憶/卷08')
collect('liyu','crab','李渔','清初','蟹','《闲情偶寄》饮馔部 · 肉食第三','閑情偶寄/飲饌部/肉食第三')
studies[-1]['note']='电子底本有三处「河」后的字无法显示，依文意暂拟作〔豚〕。'
collect('ln2','biluo','王应奎','清','碧螺春','《柳南续笔》卷二','柳南續筆/卷2')
collect('lutong','yangxian','卢仝','唐','走笔谢孟谏议寄新茶','《全唐诗》卷三百八十八','走筆謝孟諫議寄新茶',True)
collect('yuan','guzhu','袁高','唐','茶山诗','《全唐诗》卷三百一十四','茶山詩',True)
collect('ling','ling','李日华','明','小青菱','《浙江通志》卷一百二引《紫桃轩杂缀》','浙江通志_(四庫全書本)/卷102')
studies[-1]['note']='此为《浙江通志》「菱芰」条所引文字，题目与标点为编者所加。「𨺗门」即陡门，南界随引文作「半路」。'
collect('song','lakeCrab','黄子云','清','食蟹歌','苏州工业园区档案管理中心 · 〈阳澄湖清水大闸蟹〉所载诗文',archive,True)
studies[-1]['note']='所据录文在「西湖」后注阳澄湖。注语移至此处，诗文按句分行。'
j=lambda data:json.dumps(data,ensure_ascii=False,separators=(',',':'))
Path('assets/classics.js').write_text('// Original texts in the public domain. Wikisource transcriptions, CC BY-SA 4.0.\n'
    +'window.SUIYUAN='+j(dict(parts=parts,editions=editions))+'\nwindow.SHORT_TEXTS='+j(studies)+'\n')
print('sections, headings, paragraphs:',len(parts),sum(len(p['items']) for p in parts),sum(len(i['paras']) for p in parts for i in p['items']))
print([(s['who'],len(s['lines']),s['lines'][-1][-16:]) for s in studies])
