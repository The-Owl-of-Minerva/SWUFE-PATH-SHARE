"""Generate a release PDF from the approved, JSON-compatible articles array."""
from pathlib import Path
from datetime import date
import json, re, argparse
from xml.sax.saxutils import escape
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, HRFlowable
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.cidfonts import UnicodeCIDFont

root=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser()
p.add_argument('--version',default='v0.1')
p.add_argument('--date',default=date.today().isoformat())
args=p.parse_args()
src=(root/'articles.js').read_text('utf-8')
articles=json.loads(re.search(r'window\.ARTICLES\s*=\s*(\[.*\])\s*;',src,re.S).group(1))
pdfmetrics.registerFont(UnicodeCIDFont('STSong-Light'))
ink=HexColor('#1d2c2a'); muted=HexColor('#53645d'); green=HexColor('#245e53')
def style(name,size,leading,color=ink,after=8):
 return ParagraphStyle(name,fontName='STSong-Light',fontSize=size,leading=leading,textColor=color,spaceAfter=after,wordWrap='CJK')
title=style('title',32,44,ink,14); subtitle=style('sub',15,23,green,12)
h1=style('h1',23,32,green,13); h2=style('h2',16,24,ink,9); body=style('body',12,21,ink,9); small=style('small',10,17,muted,7)
story=[]
def add(s,st=body):story.append(Paragraph(escape(str(s)),st))
def gap(n=12):story.append(Spacer(1,n))
def line():story.append(HRFlowable(width='100%',thickness=.6,color=HexColor('#d4dcd4'),spaceBefore=7,spaceAfter=18))
gap(55);add('西财个人经验分享',title);add('路径手册',title)
add('创刊说明与投稿规范' if not articles else '升学 · 就业与实习',subtitle)
add(f'{args.version}  |  {args.date}',small);line()
add('让经验在不同届的西财学生之间流动。',h2)
add('汇集西财学生真实的升学、就业与实习经历，为正在探索方向的同学提供参考。经验的价值不是提供标准答案，而是让后来的人看到更多可能性。')
gap(15);add('收录范围',h2)
add('升学：保研、考研、国内硕转博、出国。')
add('就业与实习：实习、就业上岸。')
add('领域：商科、互联网与人工智能、其他。')
gap(10)
add(f'本期收录 {len(articles)} 篇已审核经验。' if articles else '当前为创刊说明，暂未收录真实经验。后续版本将定期收录经审核并获作者授权的稿件。',small)
add('本项目由学生自发共建，与学校官方招生、就业指导无关。个人经验仅供参考，政策与流程须以机构最新公告为准。',small)
story.append(PageBreak())
add('投稿与写作规范',h1)
for x in [
'1. 欢迎实名、化名或匿名。必须注明年级、学院和专业方向。',
'2. 统一标题：领域 || 路径 || 学校/机构 || 原作者自拟标题。',
'3. 经验必须真实，注明经历时间，区分个人感受、观点与可验证事实。',
'4. 不发表尖锐、偏激或歧视言论，不进行人身攻击，不泄露他人隐私；欢迎理性讨论困难与不足。',
'5. 联系方式为自愿公开项，包括微信、邮箱、小红书等；不公开请写“无”。',
'6. 稿件经审核并取得作者确认和发布授权后，正式发布于网页、飞书只读版和 PDF。']:add(x)
gap(6);add('投稿模板',h2)
for x in ['领域 / 路径 / 学校或机构 / 自拟标题','名字（实名、化名或匿名）','年级 / 学院 / 专业方向','联系方式（可不留，写“无”）','正文：个人背景、选择原因、时间安排、关键经验、困难与反思、给后来者的建议。','发布授权：同意经审核的稿件公开在网页、飞书正式版与 PDF；联系方式仅按本人确认的范围发布。']:add(x,small)
route_order=['保研','考研','国内硕转博','出国','实习','就业上岸']
for t in route_order:
 for a in [x for x in articles if x['type']==t]:
  story.append(PageBreak());add(t,subtitle);add(' || '.join(a[k] for k in ['category','type','institution','title']),h1)
  au=a['author']
  for label,k in [('名字','name'),('年级','grade'),('学院','college'),('专业方向','major'),('联系方式','contact')]:add(f'{label}：{au.get(k) or ("无" if k=="contact" else "匿名" if k=="name" else "未填写")}',small)
  line()
  for block in a['body']:
   add(block['heading'],h2)
   for para in block['paragraphs']:add(para)
def footer(c,doc):
 c.setStrokeColor(HexColor('#d4dcd4'));c.line(54,48,A4[0]-54,48)
 c.setFont('STSong-Light',9);c.setFillColor(muted);c.drawString(54,32,'西财个人经验分享  |  '+args.version);c.drawRightString(A4[0]-54,32,str(doc.page))
out=root/'public'/'latest-handbook.pdf'
SimpleDocTemplate(str(out),pagesize=A4,rightMargin=54,leftMargin=54,topMargin=55,bottomMargin=65,title='西财个人经验分享 - 路径手册',author='西财个人经验分享').build(story,onFirstPage=footer,onLaterPages=footer)
print(out)
