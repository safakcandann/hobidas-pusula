'use strict';
function lastTripAt(area) {
    const normalize = name => String(name || '').trim().toLocaleLowerCase('tr');
    const matches = name => normalize(name) === normalize(area);
    const journal = state.journalEntries.filter(row => matches(row.spot)).map(row => ({
        at: new Date(String(row.dateTime).length === 16 ? row.dateTime + '+03:00' : row.dateTime).getTime(),
        lure: row.lure, count: row.count, species: row.species, duration: Number(row.duration) * 60
    }));
    const sessions = read('v5_sessions', []).filter(row => matches(row.area)).map(row => ({
        at: Number(row.start), lure: row.lure, count: row.count, duration: row.minutes
    }));
    return [...journal, ...sessions].filter(row => Number.isFinite(row.at)).sort((a,b) => b.at-a.at)[0];
}
window.renderShoreNotes = function(s) {
    const anchor = document.getElementById('selectedSpotDesc');
    if (!anchor) return;
    let section = document.getElementById('shoreBook');
    if (!section) {
        section = document.createElement('section');
        section.id = 'shoreBook';
        anchor.after(section);
    }
    const trip = lastTripAt(s.name), key = 'shore_'+s.id;
    const note = fieldNote15(s.id);
    const stamp = trip && new Date(trip.at).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
    const summary = trip ? [stamp,trip.duration>0?trip.duration+' dk':'',trip.lure,Number.isFinite(Number(trip.count))?trip.count+' balık':'',trip.species].filter(Boolean).join(' · ') : '';
    const signature=JSON.stringify([s.id,summary,note.updated]);
    if(section.dataset.signature===signature)return;
    section.dataset.signature=signature;
    const safe=escapeHtml;
    section.innerHTML=`<div class="shore-last"><h3>Son avım</h3><p>${safe(summary||'Bu merada henüz av kaydın yok.')}</p>${trip?.lure?'<button class="v4btn" id="reuseShore">Aynı takımla planla</button>':''}</div>
    <details class="shore-info"><summary>Kıyı bilgileri</summary>
    ${typeof note.photo==='string' && note.photo.startsWith('data:image/jpeg;base64,')?'<img class="shore-photo" alt="Kendi kıyı fotoğrafım" src="'+safe(note.photo)+'">':''}
    <p><b>Zemin</b> · ${safe(note.bottom||s.bottom||'Henüz kaydedilmedi')}</p>
    <p><b>Gece ışığı</b> · ${safe(note.light||'Henüz kaydedilmedi')}</p>
    <p><b>Erişim</b> · ${safe(note.access||'Henüz kaydedilmedi')}</p>
    <p><b>Kıyı yönü</b> · ${safe(note.bearing||'Doğrulanmadı')}</p><p><b>Su bulanıklığı</b> · ${safe(note.clarity||'Gözlem yok')}</p><p><b>Takılma / güvenlik</b> · ${safe(note.risk||'Doğrulanmadı')}</p><p><b>Av izni</b> · ${safe(note.permit||'Yerinde doğrulanmalı')}</p><p><b>Derinlik (20 / 50 / 100 m açık)</b> · ${safe(note.depthProfile||'Ölçüm yok')}</p><p><small>Derinlik ve kıyı notları kişisel gözlemdir; seyir ya da güvenlik garantisi değildir.</small></p><a href="https://www.tarimorman.gov.tr/BSGM" target="_blank" rel="noopener noreferrer">Güncel av kuralları ↗</a>
    ${note.updated?'<small>Kendi saha gözlemin · '+safe(note.observed||'')+'</small>':''}
    <details><summary>Saha gözlemi kaydet</summary><form>
    <label>Zemin<input name="bottom" maxlength="140" placeholder="Kumsal, taşlık…" value="${safe(note.bottom||'')}"></label>
    <label>Otopark<input name="parking" maxlength="100" value="${safe(note.parking||'')}"></label><label>Gece ışığı<input name="light" maxlength="100" placeholder="Örn. İskele çevresi aydınlık" value="${safe(note.light||'')}"></label>
    <label>Kıyıya erişim<input name="access" maxlength="180" placeholder="Park yeri, yürüyüş süresi…" value="${safe(note.access||'')}"></label>
    <label>Ölçtüğün derinlik (m)<input name="depth995" type="number" step="0.1" min="0.1" max="500" value="${safe(note.depth995||'')}"></label>
    <label>Yeni su sıcaklığı ölçümü (°C) · 3 saat geçerli<input name="temp995" type="number" min="-2" max="45" step="0.1"></label>
    <label>Denize veya göle bakış yönü<input name="bearing" maxlength="80" placeholder="Örn. güneybatıya bakıyor" value="${safe(note.bearing||'')}"></label><label>Su bulanıklığı<input name="clarity" maxlength="100" placeholder="Berrak, bulanık…" value="${safe(note.clarity||'')}"></label><label>Takılma / güvenlik<input name="risk" maxlength="200" value="${safe(note.risk||'')}"></label><label>Av izni / kaynak<input name="permit" maxlength="200" placeholder="Resmî kaynak, tarih" value="${safe(note.permit||'')}"></label><label>Derinlik gözlemi (20 / 50 / 100 m)<input name="depthProfile" maxlength="160" placeholder="Yalnızca ölçtüğün / kaynaklı değerler" value="${safe(note.depthProfile||'')}"></label><label>Kıyı fotoğrafı<input name="photo" type="file" accept="image/*"></label><label>Gözlem tarihi<input name="observed" type="date" required max="${localNow().slice(0,10)}" value="${safe(note.observed||localNow().slice(0,10))}"></label>
    <button class="v4btn">Kaydet</button></form></details></details>`;
    if(trip?.lure)section.querySelector('#reuseShore').onclick=()=>{
        reusedTackle={area:s.name,lure:trip.lure};
        const match=Object.keys(species).find(k=>species[k][0]===trip.species);
        if(match)target=match;
        document.querySelector('[data-go="FORECAST"]').click();
        document.getElementById('planTime')?.scrollIntoView({block:'center'});
    };
    section.querySelector('form').onsubmit=async e=>{
        e.preventDefault();
        const values=Object.fromEntries(new FormData(e.target));
        const form=e.target,button=form.querySelector('button');button.disabled=true;
        try{
            const file=values.photo;
            values.photo=note.photo||'';
            if(file?.size){
                const bitmap=await createImageBitmap(file);
                const ratio=Math.min(1,720/Math.max(bitmap.width,bitmap.height));
                const canvas=document.createElement('canvas');
                canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
                canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
                values.photo=canvas.toDataURL('image/jpeg',.72);
            }
            if(values.temp995){values.measured995=Date.now()}else{values.temp995=note.temp995;values.measured995=note.measured995}
            if(write(key,{...values,updated:Date.now()}) && spot().id===s.id){
                window.renderShoreNotes(s);window.hp999?.attach();section.querySelector('.shore-info').open=true;
            }
        }catch{alert('Fotoğraf açılamadı. Başka bir görsel seçebilirsin.')}
        finally{button.disabled=false}
    };
};
if(state.selectedSpot)renderShoreNotes(state.selectedSpot);
