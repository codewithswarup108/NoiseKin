const fs=require('node:fs')
const read=p=>fs.readFileSync(p,'utf8')
const html=read('page.html').replace('/*css*/',()=>read('style.css')).replace('/*app*/',()=>['sound.js','art.js','app.js'].map(read).join('\n;\n'))
fs.writeFileSync('index.html',html)
