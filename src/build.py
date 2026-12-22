import os
D=os.path.dirname(os.path.abspath(__file__))

head=open(os.path.join(D,'head.html')).read()
tpls=open(os.path.join(D,'tpl_dcam.html')).read()+'\n'+open(os.path.join(D,'tpl_more.html')).read()+'\n'+open(os.path.join(D,'tpl_vzt.html')).read()+'\n'+open(os.path.join(D,'tpl_men.html')).read()
core=open(os.path.join(D,'core.js')).read().split('/*EXPORT*/')[0]
core2=open(os.path.join(D,'core2.js')).read()+'\n'+open(os.path.join(D,'core3.js')).read()+'\n'+open(os.path.join(D,'core4.js')).read()+'\n'+open(os.path.join(D,'core5.js')).read()
js=open(os.path.join(D,'helpers.js')).read()+'\n'+open(os.path.join(D,'cards.js')).read()+'\n'+open(os.path.join(D,'stroje.js')).read()+'\n'+open(os.path.join(D,'sol.js')).read()+'\n'+open(os.path.join(D,'stvs.js')).read()+'\n'+open(os.path.join(D,'figures.js')).read().rstrip().rstrip('}')+open(os.path.join(D,'figures2.js')).read()+'\n'+open(os.path.join(D,'figures3.js')).read()+'\n'+open(os.path.join(D,'figures4.js')).read()+'\n}\n'+'\n'+open(os.path.join(D,'mods.js')).read()+'\n'+open(os.path.join(D,'lab.js')).read()+'\n'+open(os.path.join(D,'inside.js')).read()+'\n'+open(os.path.join(D,'diag.js')).read()+'\n'+open(os.path.join(D,'labx.js')).read()+'\n'+open(os.path.join(D,'zk.js')).read()+'\n'+open(os.path.join(D,'add.js')).read()+'\n'+open(os.path.join(D,'add2.js')).read()+'\n'+open(os.path.join(D,'g3.js')).read()+'\n'+open(os.path.join(D,'g3m.js')).read()+'\n'+open(os.path.join(D,'g3x.js')).read()+'\n'+open(os.path.join(D,'g3v.js')).read()+'\n'+open(os.path.join(D,'nove.js')).read()+'\n'+open(os.path.join(D,'obvod.js')).read()+'\n'+open(os.path.join(D,'dtc.js')).read()+'\n'+open(os.path.join(D,'trn.js')).read()+'\n'+open(os.path.join(D,'fazsch.js')).read()+'\n'+open(os.path.join(D,'faz.js')).read()+'\n'+open(os.path.join(D,'hod.js')).read()+'\n'+open(os.path.join(D,'trlab.js')).read()+'\n'+open(os.path.join(D,'trf.js')).read()+'\n'+open(os.path.join(D,'ctl.js')).read()+'\n'+open(os.path.join(D,'pole.js')).read()+'\n'+open(os.path.join(D,'poly.js')).read()+'\n'+open(os.path.join(D,'engine.js')).read()
js=js.replace("/* ---------- start ---------- */","""document.addEventListener('click', e => { const a = e.target.closest('.toc a'); if (!a) return; e.preventDefault(); const t = document.getElementById(a.getAttribute('href').slice(1)); if (t) t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); });
/* ---------- start ---------- */""")
three=open(os.path.join(D,'vendor','three.bundle.js')).read()
html=head+tpls+'\n<script>\n'+three+'\n</script>\n<script>\n'+core+'\n'+core2+'\n</script>\n<script>\n{\n'+js+'\n}\n</script>\n</body>\n</html>\n'
open(os.path.join(D,'..','index.html'),'w').write(html)
print('built',len(html))
