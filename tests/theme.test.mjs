import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const code=ts.transpileModule(readFileSync(new URL('../src/theme.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const theme={};new Function('exports',code)(theme);
test('system follows the device; explicit choices override it',()=>{
  assert.equal(theme.resolveTheme('system',true),'dark');assert.equal(theme.resolveTheme('system',false),'light');
  assert.equal(theme.resolveTheme('light',true),'light');assert.equal(theme.resolveTheme('dark',false),'dark');
  assert.equal(theme.validTheme('invalid'),'system');assert.equal(theme.validTheme(null),'system');
});
function boot(saved,systemDark,blocked=false){const root={dataset:{},style:{}};vm.runInNewContext(theme.themeBootstrap,{document:{documentElement:root},localStorage:{getItem(){if(blocked)throw Error('Storage blocked');return saved}},matchMedia:()=>({matches:systemDark})});return root;}
test('first-paint initialization respects saved preferences and tolerates blocked storage',()=>{
  assert.equal(boot('dark',false).dataset.theme,'dark');assert.equal(boot('light',true).dataset.theme,'light');
  assert.equal(boot(null,true).dataset.theme,'dark');assert.equal(boot('invalid',false).dataset.theme,'light');
  assert.equal(boot(null,true,true).style.colorScheme,'dark');
});
function luminance(hex){const c=hex.match(/\w\w/g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722}
function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
test('text, secondary copy, status text and primary buttons meet WCAG AA contrast',()=>{
  for(const [fg,bg] of [['F1F5F9','1E293B'],['94A3B8','1E293B'],['B5C1D1','334155'],['B8A9F0','1E293B'],['8DD8B5','29463C'],['F0A3AC','462D3B'],['201B35','B8A9F0'],['657187','FFFFFF'],['657187','F7F8FC'],['75629F','F3F2FA'],['376C50','EDF6EF'],['59677D','EFEAFB'],['59677D','E8F3ED'],['705A89','ECE6F8'],['6E5B91','F0ECF8'],['B3BED0','233B34'],['815B22','FAF0DC'],['5E6B80','E8F3ED'],['A9B6C9','334155'],['66517D','EAE3F7'],['79551F','FAF1E2'],['DED2F9','3B3453'],['F2CB87','403628']])assert.ok(contrast(fg,bg)>=4.5,`${fg} on ${bg}: ${contrast(fg,bg)}`);
});
