#!/usr/bin/env python3
"""motion.js（動作分析）と extras.js（重心・おすすめ商品・施術の候補）の中身を、index.html と demo.html の本体スクリプトの中に入れる。
本体のスクリプトは { 'use strict'; ... } のブロックで包まれていて外から中の関数が見えないため、同じブロックの最後に入れる。
motion.js / extras.js を直したら、このスクリプトを実行してから公開する：  python3 tools/inject_motion.py"""
import os,re
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES=[('motion.js','動作分析'),('extras.js','追加機能'),('sport.js','トップ選手との比較'),('learn.js','学習機能'),('scan.js','患者さんに見せる画面')]
for f in ['index.html','demo.html']:
    p=os.path.join(ROOT,f);s=open(p,encoding='utf-8').read()
    s=re.sub(r'<script src="motion\.js[^"]*"></script>\n?','',s)
    for fn,label in FILES:
        src=open(os.path.join(ROOT,fn),encoding='utf-8').read()
        B='\n/* ==== '+label+'：ここから（'+fn+' から自動で入れています。直すときは '+fn+' を直して tools/inject_motion.py を実行） ==== */\n'
        E='\n/* ==== '+label+'：ここまで ==== */\n'
        if B in s:
            i=s.index(B);j=s.index(E,i)+len(E);s=s[:i]+B+src+E+s[j:]
        else:
            i=s.find("<script>\n{\n'use strict';");j=s.find('\n}\n</script>',i)
            if i<0 or j<0: raise SystemExit(f+': 本体のスクリプトが見つかりません')
            s=s[:j]+B+src+E+s[j:]
    open(p,'w',encoding='utf-8').write(s);print(f,'ok')
