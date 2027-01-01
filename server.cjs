const html=require('node:fs').readFileSync('index.html')
require('node:http').createServer((req,res)=>{
 res.setHeader('Permissions-Policy','microphone=(self), camera=()')
 res.setHeader('Referrer-Policy','no-referrer')
 if(req.url==='/api/status'){res.writeHead(200,{'Content-Type':'application/json'});return res.end('{"ok":true}')}
 if(req.url.split('?')[0]!=='/'){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'})
 res.end(html)
}).listen(process.env.PORT||3197,process.env.HOST||'127.0.0.1')
