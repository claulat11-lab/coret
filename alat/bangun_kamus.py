"""Membangun kamus-id.csv, kamus-en.csv, dan nama.csv.
Perlu: pip install wordfreq, lalu taruh di alat/sumber/:
  id_ID.dic                       github.com/LibreOffice/dictionaries (folder id)
  00-indonesian-wordlist.lst      github.com/geovedi/indonesian-wordlist
  an-array-of-english-words.json  isi index.json dari paket npm an-array-of-english-words
"""
import os
D=os.path.dirname(os.path.abspath(__file__))
import re,glob,json
from wordfreq import *
rd=lambda g:[x.strip() for x in open(glob.glob(D+'/sumber/'+g)[0],encoding='latin1')]
ok=re.compile(r'^[a-z]+$')
lo=set(x.split('/')[0].lower() for x in rd('id_ID.dic')); lo={w for w in lo if ok.match(w)}
g={x.lower() for x in rd('00-indonesian-wordlist.lst') if ok.match(x.lower())}
en=set(json.load(open(D+'/sumber/an-array-of-english-words.json')))

drop=set('''long come part real start system person call order open general along human post young talk turn clear hear point power wide plot kiss notes water stop using large deposit
standard online software download over best before after take time make final_ male mate smoking desire rush rank desk hunting trend sing crash retail relief fault wing sending reserve aside gender_ armed interior stadium_ jail virginia
lift rise ring sold serve partner drop lose bone superior_ rating_ recall layer seed hook tube strip input_ tail coaching slip trips skip caring metropolitan_ patrol grip lung rental leak setup torn deck lambs bent stir merger pencil modeling towel swap reunion hail bake wagon tens haul poles lining lace coding absorb banker prop chop neural biting tray temp boxer overweight pike perimeter_ pulp dumping rant lever baton pointer grad drip vans soak snatch tandem_ mast zoning comb siding cling banter dumping sampling monitoring forming coating steel risk based inspection failure thickness surface strength hard heat
data_ and the of for with that this from have are was were been being has had not but you your his her its our their who what when where why how all any each which will would can could should may might must than then also into onto upon between through during above below under again further once here there more most other some such only own same too very just because while'''.replace('_ ','_').split())
drop={w for w in drop if not w.endswith('_')}
Z=lambda w:zipf_frequency(w,'id'); ZE=lambda w:zipf_frequency(w,'en')
ID={}
for w in lo|g:
    if len(w)<2 or w in drop: continue
    if w not in lo and w in en and ZE(w)>Z(w)+.3 and ZE(w)>2.5: continue
    if w not in lo and Z(w)==0 and len(w)<5: continue
    ID[w]=round(Z(w),1)
roots=lo&set(ID)
extra='''mengunggah mengunduh pemodelan pemindaian pemutakhiran unduhan adiabatis adsorpsi absorpsi biseksi interdifusi galvanil bepergian numerik mikrostruktur makrostruktur galvanisasi difraktogram spektroskopi intergranular transgranular interdendritik passivasi pasivasi inhibitor elektrokimia polarisasi potensiodinamik fraktografi metalografi komposit termokopel resistivitas konduktivitas otomotif manufaktur elektroda elektrolit hidrokarbon mitigasi probabilitas kuantitatif kualitatif parameter variabel korelasi regresi validasi verifikasi implementasi optimasi optimalisasi daring luring unggah unduh tautan surel gawai peladen luaran masukan pranala peramban sintering annealing_ austenit ferit martensit bainit perlit sementit intermetalik substrat presipitat dislokasi interstisial substitusional skripsi tesis disertasi signifikan metodologi responden kuesioner validitas reliabilitas literatur referensi abstrak lampiran akuntabilitas transparansi digitalisasi interoperabilitas integritas inspeksi degradasi delaminasi adhesi kohesi viskositas densitas porositas morfologi topografi nanopartikel biokompatibilitas'''.split()
for w in extra:
    if w[-1]!='_': ID.setdefault(w,round(Z(w),1)); roots.add(w)
EN={w for w in en if w not in ID and len(w)>1 and (ZE(w)>=1.7 or ZE(w)>=1.2 and len(w)>=8)}
terms='''galvannealed galvannealing galvanneal galvanizing intergranular_ online website email offline software hardware microstructure nanoparticle sputtering powdering flaking zincate metallography passivation cladding weldability formability workflow stakeholder dataset framework cybersecurity blockchain chatbot startup webinar podcast smartphone fintech scatterplot spreadsheet timestep mindset overfitting underfitting dropout hyperparameter backend frontend fullstack plugin login logout username'''.split()
for w in terms:
    if w[-1]!='_' and w not in ID or w in('email','website'): EN.add(w); 
for w in('online','offline','website','software','hardware'): ID.pop(w,None); EN.add(w)
EN-=set(ID)
# Indonesian words from corpus unknown to lists, for review
for w in [w for w in ID if re.match(r'^(di|me|men|mem|meng|ber|ter|nge)(download|upload|print|scan|review|update|share|posting|online|follow|tag|edit|setting|charge|install|booking|cancel|request|submit|record)',w) and w not in('mengedit','diedit','menyetting')]: del ID[w]
miss=[w for w in top_n_list('id',14000) if w.isalpha() and w not in ID and w not in EN and len(w)>3]
with open(D+'/../kamus-id.csv','w') as f:
    f.write('kata,frekuensi,dasar,inggris\n'+'\n'.join(f"{w},{ID[w] or ''},{1 if w in roots else ''},{round(ZE(w),1) if w in en and ZE(w)>3 else ''}" for w in sorted(ID))+'\n')
with open(D+'/../kamus-en.csv','w') as f:
    f.write('kata,frekuensi\n'+'\n'.join(f"{w},{round(ZE(w),1) or ''}" for w in sorted(EN))+'\n')
print(len(ID),len(EN),len(miss))

nm=set(w for w in top_n_list('en',45000) if w.isalpha() and w.isascii() and len(w)>2 and w not in ID and w not in EN and w not in en)
bad=re.compile(r'^(di|ke)[a-z]{3,}|(nya|mu|ku|lah|kah|pun)$')
nm|=set(w for w in miss if not bad.search(w) and w.isascii() and (ZE(w)>1.5) and Z(w)<5.2)
nm|=set('depok salemba krakatau cilegon cikarang karawang pertamina medcom petrokimia gresik'.split())
nm={w for w in nm if w not in ID and w not in EN}
open(D+'/../nama.csv','w').write('nama\n'+'\n'.join(sorted(nm))+'\n'); print('nama',len(nm))
