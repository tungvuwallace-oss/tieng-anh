import os, json, hashlib
root=os.path.dirname(os.path.abspath(__file__))
skip={'sw.js','sw.template.js','build.py','README.md','package.json','vercel.json','.gitignore'}
files=[]
for d,_,fs in os.walk(root):
    rel=os.path.relpath(d,root)
    if rel.startswith('api') or (rel!='.' and rel.split(os.sep)[0].startswith('.')): continue
    for f in fs:
        p=os.path.normpath(os.path.join(rel,f)).replace('\\','/')
        if p in skip or f.startswith('.') or f.endswith('.txt'): continue
        files.append(p)
files=sorted(files)
h=hashlib.sha1()
for f in files: h.update(open(os.path.join(root,f),'rb').read())
ver=h.hexdigest()[:10]
tpl=open(os.path.join(root,'sw.template.js')).read()
lst=['./']+['./'+f for f in files]
open(os.path.join(root,'sw.js'),'w').write(tpl.replace('__VERSION__',ver).replace('__FILES__',json.dumps(lst)))
print('sw version',ver,len(lst),'files')
