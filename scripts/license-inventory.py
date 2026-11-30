from pathlib import Path
import json,re,hashlib,collections,subprocess
r=Path(__file__).resolve().parents[1];out=r/'docs/licensing';out.mkdir(exist_ok=True)
lock=json.loads((r/'package-lock.json').read_text());npm=[]
for path,item in lock['packages'].items():
 if not path.startswith('node_modules/') or item.get('link'):continue
 p=r/path/'package.json';d=json.loads(p.read_text()) if p.exists() else {}
 match=d.get('version')==item.get('version');license=item.get('license') or (d.get('license') if match else None)
 files=[str(f.relative_to(r/path)) for f in (r/path).glob('*') if f.is_file() and any(x in f.name.lower() for x in ('license','copying','notice'))]
 npm.append({'package_path':path,'version':item.get('version'),'license_declaration':license or 'REVIEW_REQUIRED','evidence':'package-lock.json' if item.get('license') else ('installed package.json (matching version)' if license else 'not found'),'dev':bool(item.get('dev')),'optional':bool(item.get('optional')),'local_notice_files':files})
def detect(s):
 s=' '.join(s.split())
 if 'GNU GENERAL PUBLIC LICENSE' in s:return 'GPL-3.0 (see exact upstream terms)'
 if 'Apache License' in s and 'Version 2.0' in s:return 'Apache-2.0'
 if 'Permission is hereby granted, free of charge' in s:return 'MIT'
 if 'Redistribution and use in source and binary forms' in s:return 'BSD-style (retain exact notice; inspect conditions)'
 if 'Mozilla Public License' in s:return 'MPL-2.0'
 return 'REVIEW_REQUIRED'
go=[];mod=(r/'apps/api/go.mod').read_text();cache=Path(subprocess.check_output(['go','env','GOMODCACHE'],cwd=r/'apps/api',text=True).strip())
for name,version in re.findall(r'^\s+([^\s]+) (v[^\s]+)',mod,re.M):
 escaped=''.join('!'+c.lower() if c.isupper() else c for c in name);root=cache/(escaped+'@'+version)
 files=[f for f in root.glob('*') if f.is_file() and any(x in f.name.lower() for x in ('license','licence','copying','notice','patents'))]
 primary=next((f for f in files if f.name.lower().startswith(('license','licence','copying'))),None)
 go.append({'module':name,'version':version,'scope':'development tool' if name=='github.com/air-verse/air' else 'declared requirement (not necessarily linked into API)','license_family':detect(primary.read_text(errors='replace')) if primary else 'REVIEW_REQUIRED','notice_files':[{'path':f.name,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()} for f in files]})
data={'review_date':'2026-11-30','baseline_commit':subprocess.check_output(['git','rev-parse','--short','HEAD'],cwd=r,text=True).strip(),'scope':'Dependency declarations plus local notice evidence; not a complete release SBOM or legal compatibility certification. Platform optional packages are lockfile alternatives, not all installed artifacts. Go family detection is a review aid, not an SPDX conclusion. Native release-specific dependency graphs remain T014/T061.','javascript':npm,'go':go}
(out/'dependency-license-inventory.json').write_text(json.dumps(data,indent=2)+'\n')
summary={'npm_entries':len(npm),'npm_unresolved':sum(i['license_declaration']=='REVIEW_REQUIRED' for i in npm),'npm_license_counts':dict(collections.Counter(i['license_declaration'] for i in npm)),'go_declared':len(go),'go_review_required':[i['module'] for i in go if i['license_family']=='REVIEW_REQUIRED']}
(out/'summary.json').write_text(json.dumps(summary,indent=2));print(json.dumps(summary,indent=2))
