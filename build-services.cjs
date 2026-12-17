const fs=require('node:fs'),vm=require('node:vm')
const pages=require('./services.json')
const base='https://urgentfix.md'
const template=fs.readFileSync('index.html','utf8').replaceAll('\r','')
const script=fs.readFileSync('js/script.js','utf8')
const dict=vm.runInNewContext(script.slice(script.indexOf('const I18N ='),script.indexOf('function detectLang'))+'\nI18N')
const urls=['/']
for(const [i,row] of pages.entries())for(const [j,lang] of ['ru','ro'].entries()){
 const [id]=row, path='/'+row[j+1]+'/', title=row[j+3],desc=row[j+5],hint=row[j+7]
 const tr=dict[lang]
 urls.push(path)
 let html=template.replace('<html lang="ru">','<html lang="'+lang+'" data-service="'+id+'">')
 .replace(/<title>.*?<\/title>/,'<title>'+title+' | UrgentFix</title>')
 .replace(/((?:name|property)="(?:og:|twitter:)?(description|title|url|locale)" content=")[^"]+/g,(_,pre,key)=>pre+({description:desc,title:title+' | UrgentFix',url:base+path,locale:j?'ro_RO':'ru_RU'})[key])
 .replace('<link rel="canonical" href="https://urgentfix.md/">','<link rel="canonical" href="'+base+path+'">\n'+['ru','ro'].map((l,k)=>'<link rel="alternate" hreflang="'+l+'" href="'+base+'/'+row[k+1]+'/">').join('\n'))
 .replace('href="#hero"','href="/'+lang+'/"')
 .replace(/<section id="hero"[\s\S]*?<\/section>/,'<section id="hero" class="pt-32 pb-20 bg-navy-950 text-white text-center"><div class="max-w-5xl mx-auto px-4"><h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight">'+title+'</h1><p class="mt-6 text-lg text-slate-300">'+desc+'</p><a class="mt-7 inline-flex bg-signal-orange text-white font-bold px-6 py-3 rounded-xl" href="tel:+37379247790">+373 79 247 790</a> <a class="mt-7 inline-flex bg-signal-green text-white font-bold px-6 py-3 rounded-xl" href="#calculator">'+(j?'Solicită un specialist':'Вызвать мастера')+'</a></div></section>')
 .replace(/<div class="svcChoices"[\s\S]*?(?=<div class="service-panel)/,'')
 .replace(/<div class="service-panel[^"]*" id="svc-(\w+)"[\s\S]*?(?=<div class="service-panel|  <\/div>\n<\/section>)/g,(block,service)=>service===id?block.replace('service-panel hidden','service-panel'):'')
 .replace(/data-i18n="services.title">.*?<\/h2>/,'>'+(j?'Înainte de vizită':'Перед визитом мастера')+'</h2>')
 .replace(/data-i18n="services.subtitle">.*?<\/p>/,'>'+hint+'</p>')
 .replace(/(<([a-z0-9]+) [^>]*data-i18n="([^"]+)"[^>]*>)([^<]*)(?=<\/\2>)/g,(_,pre,tag,key,text)=>pre+(tr[key]||text))
 .replace(/<option data-i18n="(.*?)">/g,(m,k)=>k===['calc.opt2','calc.opt3','services.tabHeating'][i]?m.replace('<option','<option selected'):m)
 .replace(/data-lang="(ru|ro)"/g,(m,l)=>m+' data-href="/'+row[l==='ru'?1:2]+'/"')
 .replace(/(<a data-detail="(\w+)" href=")[^"]+/g,(_,pre,k)=>pre+'/'+pages.find(r=>r[0]===k)[1+j]+'/')
 .replace(/data-i18n="contacts.zoneText">[^<]*/, 'data-i18n="contacts.zoneText">'+require('./content/settings.json')[j?'zoneTextRo':'zoneTextRu'])
 if((html.match(/data-service-panel=/g)||[]).length!==1||!html.includes('id="calculator"'))throw Error(path)
 fs.mkdirSync(row[1+j],{recursive:true})
 fs.writeFileSync(row[1+j]+'/index.html',html)
}
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(u=>'  <url><loc>'+base+u+'</loc></url>').join('\n')+'\n</urlset>\n')
