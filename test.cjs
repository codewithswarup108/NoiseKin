require('./sound.js')
const {analyze,example,encode,decode,fuse}=Kin
const assert=require('node:assert/strict'),test=require('node:test')
test('silence, tiny clips and malformed links are rejected',()=>{
 assert.throws(()=>analyze(new Float32Array(24000),24000))
 assert.throws(()=>analyze([1],24000))
 assert.throws(()=>decode('invalid'))
})
test('deterministic audio features distinguish hum and clap',()=>{
 const a=example(0),b=example(1)
 assert.deepEqual(a,example(0))
 assert.ok(a[0]>b[0]&&a[1]<b[1]&&a[2]<b[2]&&a[3]<b[3])
 assert.deepEqual(decode(encode(b)),b)
})
test('equal parents rejected and hybrid independent of order',()=>{
 const a=example(0),b=example(2)
 assert.throws(()=>fuse(a,a))
 assert.deepEqual(fuse(a,b),fuse(b,a))
 assert.notDeepEqual(fuse(a,b),a)
})
console.log([0,1,2,3].map(i=>[example(i).slice(0,4),Kin.hash(example(i))]))
