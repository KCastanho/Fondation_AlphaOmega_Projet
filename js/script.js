'use strict';
const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
const data = [{ id: 1, theme: 'IA', title: 'Apprendre à l’heure de l’intelligence artificielle', desc: 'Comprendre comment l’IA pourrait transformer l’apprentissage et le rôle de l’enseignant.', time: '09:30', part: 'Le matin', format: 'Table ronde', profiles: ['Étudiant', 'Enseignant', 'Journaliste'] }, { id: 2, theme: 'Orientation', title: 'Trouver sa voie sans subir son orientation', desc: 'Échanger sur les choix d’études et les moyens de mieux accompagner les jeunes.', time: '10:45', part: 'Le matin', format: 'Débat', profiles: ['Étudiant', 'Parent'] }, { id: 3, theme: 'Santé mentale', title: 'Le bien-être au cœur de la réussite scolaire', desc: 'Réfléchir aux conditions qui permettent aux élèves de s’épanouir à l’école.', time: '11:30', part: 'Le matin', format: 'Conférence', profiles: ['Parent', 'Enseignant'] }, { id: 4, theme: 'Numérique', title: 'Les écrans : menace ou opportunité ?', desc: 'Croiser les points de vue sur les usages numériques des enfants et adolescents.', time: '14:00', part: 'L’après-midi', format: 'Table ronde', profiles: ['Parent', 'Citoyen', 'Journaliste'] }, { id: 5, theme: 'Décrochage', title: 'Comment redonner le goût d’apprendre ?', desc: 'Explorer des pistes pour mieux accompagner les élèves en difficulté.', time: '15:00', part: 'L’après-midi', format: 'Débat', profiles: ['Enseignant', 'Citoyen'] }, { id: 6, theme: 'Égalité des chances', title: 'Une école qui donne sa chance à chacun', desc: 'Imaginer des réponses collectives aux inégalités éducatives.', time: '16:00', part: 'L’après-midi', format: 'Table ronde', profiles: ['Citoyen', 'Journaliste', 'Étudiant'] }, { id: 7, theme: 'IA', title: 'L’IA, quels usages pour les élèves ?', desc: 'Discuter des usages concrets et des limites des outils numériques en classe.', time: '14:30', part: 'L’après-midi', format: 'Débat', profiles: ['Étudiant', 'Parent', 'Enseignant'] }, { id: 8, theme: 'Orientation', title: 'Choisir son avenir dans un monde qui change', desc: 'Partager des pistes pour s’orienter et développer son autonomie.', time: '15:30', part: 'L’après-midi', format: 'Table ronde', profiles: ['Étudiant', 'Parent'] }];
const themes = ['IA', 'Orientation', 'Santé mentale', 'Numérique', 'Décrochage', 'Égalité des chances'];
let filter = 'Tous';
function read(key, def) { try {
    return JSON.parse(localStorage.getItem('gfe27-' + key)) ?? def;
}
catch {
    return def;
} }
function write(key, val) { try {
    localStorage.setItem('gfe27-' + key, JSON.stringify(val));
}
catch { } }
let saved = new Set(read('saved', []));
let votes = new Set(read('votes', []));
let toastTimer;
let regTrigger = null;
function toast(t) { $('#toast').textContent = t; $('#toast').hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').hidden = true, 3500); }
function renderFilters() { $('#filters').innerHTML = ''; ['Tous', ...themes].forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = t; b.setAttribute('aria-pressed', String(t === filter)); b.addEventListener('click', () => { filter = t; renderFilters(); renderSessions(); $$("#filters button").find(x => x.textContent === t)?.focus(); }); $('#filters').append(b); }); }
function renderSessions() { const items = filter === 'Tous' ? data : data.filter(x => x.theme === filter); $('#sessions').innerHTML = items.map(x => `<article class="session"><div class="session-top"><span class="tag">${x.theme} · ${x.format}</span><span class="time">${x.time}</span></div><h3>${x.title}</h3><p>${x.desc}</p><button class="bookmark" data-save="${x.id}" aria-pressed="${saved.has(x.id)}">${saved.has(x.id) ? '✓ Ajouté à mon parcours' : '＋ Ajouter à mon parcours'}</button></article>`).join(''); $('#savedCount').textContent = saved.size ? `${saved.size} conférence(s) sauvegardée(s).` : ''; $$('[data-save]').forEach(b => b.onclick = () => { const id = Number(b.dataset.save); if (saved.has(id)) {
    saved.delete(id);
    toast('Conférence retirée.');
}
else {
    saved.add(id);
    toast('Conférence ajoutée à votre parcours.');
} write('saved', [...saved]); renderSessions(); $(`[data-save="${id}"]`)?.focus(); }); }
renderFilters();
renderSessions();
$('#topics').innerHTML = themes.map((t, i) => `<label><input type="checkbox" value="${t}" ${i < 2 ? 'checked' : ''}><span>${t}</span></label>`).join('');
const profileTopics = { 'Étudiant': ['IA', 'Orientation'], 'Parent': ['Orientation', 'Santé mentale', 'Numérique'], 'Citoyen': ['Égalité des chances', 'Décrochage'], 'Journaliste': ['IA', 'Égalité des chances'], 'Groupe': ['Orientation', 'Égalité des chances'], 'Enseignant': ['IA', 'Santé mentale', 'Décrochage'], 'Autre': ['Orientation', 'Égalité des chances'] };
$$('[data-profile]').forEach(b => b.onclick = () => { const p = b.dataset.profile; $('#profile').value = p; syncBirth('planner'); $$('#topics input').forEach(x => x.checked = profileTopics[p].includes(x.value)); $('#regProfile').value = p; syncBirth('reg'); $('#plannerResult').hidden = true; $('#profile').focus({ preventScroll: true }); $('#parcours').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
$('#plannerForm').addEventListener('submit', e => { e.preventDefault(); if (!checkBirth('planner', true) || !checkParty('planner'))
    return; const interests = $$('#topics input:checked').map(i => i.value), part = $('#availability').value, profile = $('#profile').value; if (!interests.length && !saved.size) {
    toast('Choisissez au moins un sujet.');
    $('#topics input').focus();
    return;
} const result = data.filter(x => (interests.includes(x.theme) || saved.has(x.id)) && (part === 'Toute la journée' || part === x.part)).sort((a, b) => a.time.localeCompare(b.time)); const el = $('#plannerResult'); el.hidden = false; el.innerHTML = '<h3>Votre sélection de démonstration</h3>'; const party = partyInfo('planner'); if (profile === 'Parent' || profile === 'Groupe') {
    const p = document.createElement('p');
    p.className = 'party-summary';
    p.textContent = party.label;
    el.append(p);
} if (!result.length) {
    const p = document.createElement('p');
    p.textContent = 'Aucun créneau correspondant. Essayez un autre sujet ou une autre disponibilité.';
    el.append(p);
    el.focus();
    return;
} result.forEach(x => { const d = document.createElement('div'); d.className = 'result-item'; const s = document.createElement('small'); s.textContent = x.time + ' · ' + x.format + (x.profiles.includes(profile) ? ' · Adapté à votre profil' : ''); const t = document.createElement('strong'); t.textContent = x.title; d.append(s, t); el.append(d); }); const b = document.createElement('button'); b.type = 'button'; b.className = 'btn secondary u-mt-12'; b.textContent = 'Copier mon programme'; b.onclick = () => copy('Mon programme indicatif — Grand Forum 2027\n' + result.map(x => x.time + ' — ' + x.title).join('\n')); el.append(b); const reg = document.createElement('button'); reg.type = 'button'; reg.className = 'btn u-mt-12'; reg.textContent = party.total > 1 ? 'Réserver nos ' + party.total + ' places gratuites ↗' : 'Réserver ma place gratuite ↗'; reg.onclick = openReg; el.append(reg); el.focus(); });
const questions = [{ id: 1, theme: 'IA', text: 'Comment préparer les jeunes à un avenir où l’intelligence artificielle est omniprésente ?', count: 128 }, { id: 2, theme: 'Orientation', text: 'Comment aider les jeunes à trouver leur voie dans un monde qui change ?', count: 96 }, { id: 3, theme: 'Décrochage', text: 'Comment garantir à chaque jeune les mêmes chances de réussir ?', count: 74 }];
function renderQuestions() { const list = $('#questionsList'); list.innerHTML = ''; questions.forEach(q => { const a = document.createElement('article'); a.className = 'question'; const c = document.createElement('div'); const t = document.createElement('span'); t.className = 'tag'; t.textContent = q.theme; const p = document.createElement('p'); p.textContent = q.text; c.append(t, p); const b = document.createElement('button'); b.type = 'button'; b.className = 'vote'; b.setAttribute('aria-label', 'Voter pour : ' + q.text); b.setAttribute('aria-pressed', String(votes.has(q.id))); b.innerHTML = '<span aria-hidden="true">↑</span><strong>' + (q.count + (votes.has(q.id) ? 1 : 0)) + '</strong>'; b.onclick = () => { votes.has(q.id) ? votes.delete(q.id) : votes.add(q.id); write('votes', [...votes]); renderQuestions(); document.querySelectorAll('.vote')[questions.indexOf(q)].focus(); }; a.append(c, b); list.append(a); }); }
renderQuestions();
$('#questionText').addEventListener('input', e => $('#charCount').textContent = e.target.value.length + ' / 240 caractères · Ne partagez aucune donnée personnelle.');
$('#questionForm').addEventListener('submit', e => { e.preventDefault(); const value = $('#questionText').value.trim(); if (value.length < 10) {
    toast('Votre question doit contenir au moins 10 caractères.');
    return;
} $('#questionFeedback').textContent = '✓ Question reçue dans la simulation. Elle serait soumise à modération avant publication ; rien n’a été envoyé.'; $('#questionText').value = ''; $('#questionText').dispatchEvent(new Event('input')); toast('Question proposée (démo).'); });
async function copy(t) { try {
    await navigator.clipboard.writeText(t);
    toast('Texte copié !');
}
catch {
    const a = document.createElement('textarea');
    a.value = t;
    a.style.position = 'fixed';
    a.style.opacity = '0';
    document.body.append(a);
    a.select();
    let ok = false;
    try {
        ok = document.execCommand('copy');
    }
    catch { }
    a.remove();
    if (ok)
        toast('Texte copié !');
    else
        window.prompt('Copiez ce texte :', t);
} }
const shareText = 'On va au Grand Forum de l’Éducation ensemble ? Le mercredi 13 octobre 2027 à la Maison de la Radio, à Paris. C’est gratuit ! Chacun réserve sa propre place. Informations officielles : https://www.alphaomegafondation.com/';
async function share() { if (navigator.share) {
    try {
        await navigator.share({ title: 'Grand Forum de l’Éducation 2027', text: shareText });
        return;
    }
    catch (e) {
        if (e.name === 'AbortError')
            return;
    }
} await copy(shareText); }
$('#shareDuo').onclick = share;
$('#regShare').onclick = share;
function calendar() { const content = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DC Playoffs//Prototype Forum//FR', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT', 'UID:gfe2027-prototype@dcplayoffs.local', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z', 'DTSTART;VALUE=DATE:20271013', 'DTEND;VALUE=DATE:20271014', 'SUMMARY:Grand Forum de l’Éducation 2027', 'LOCATION:Maison de la Radio\\, Paris', 'DESCRIPTION:Date annoncée dans le brief. Horaires à confirmer. Ce rappel ne constitue pas une inscription.', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n'); const u = URL.createObjectURL(new Blob([content], { type: 'text/calendar;charset=utf-8' })); const a = document.createElement('a'); a.href = u; a.download = 'grand-forum-education-2027.ics'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000); toast('Fichier calendrier créé.'); }
$('#calendar').onclick = calendar;
$('#regCalendar').onclick = calendar;
const dialog = $('#registration');
function openReg() { if (dialog.open)
    return; regTrigger = document.activeElement; $('#regForm').reset(); $('#regProfile').value = $('#profile').value || 'Citoyen'; syncBirth('reg'); if (needsAdult($('#profile').value) && $('#plannerBirth').value) {
    $('#regBirth').value = $('#plannerBirth').value;
    checkBirth('reg', false);
} $('#regAvailability').value = $('#availability').value; for (const key of ['Children', 'Group'])
    $('#reg' + key).value = $('#planner' + key).value; syncParty('reg'); $('#regForm').hidden = false; $('#regSuccess').hidden = true; $('#modalTitle').textContent = 'Réservez votre place.'; $('#regProgress').textContent = 'Inscription · Démonstration'; dialog.showModal(); $('#modalTitle').focus(); }
$$('[data-register]').forEach(b => b.onclick = openReg);
$('#closeReg').onclick = () => dialog.close();
$('#regDone').onclick = () => dialog.close();
dialog.addEventListener('close', () => { if (regTrigger?.isConnected)
    regTrigger.focus(); });
dialog.addEventListener('click', e => { if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        dialog.close();
} });
$('#regForm').addEventListener('submit', e => { e.preventDefault(); if (!checkBirth('reg', true) || !checkParty('reg'))
    return; prepareBooking(); const name = $('#firstName').value.trim(); $('#thanks').textContent = 'Merci' + (name ? ', ' + name : '') + ' ! Votre réservation de démonstration est confirmée pour ' + booking.party.total + ' personne' + (booking.party.total > 1 ? 's' : '') + '.'; $('#regForm').hidden = true; $('#regSuccess').hidden = false; $('#modalTitle').textContent = 'À bientôt au forum !'; $('#regProgress').textContent = 'Confirmation · Démonstration'; $('#regShare').textContent = $('#inviteCheck').checked ? 'Envoyer mon invitation duo' : 'Inviter un proche'; $('#regSlot').textContent = 'Votre créneau indicatif : ' + $('#regAvailability').value + '. Vous pourrez le modifier lors de la reconfirmation.'; $('#regForm').reset(); syncBirth('reg'); $('#modalTitle').focus(); });
$('#menu').onclick = () => { const nav = $('#navlinks'); const open = nav.classList.toggle('open'); $('#menu').setAttribute('aria-expanded', String(open)); $('#menu').setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu'); if (open)
    $('#navlinks a').focus(); };
$$('#navlinks a').forEach(a => a.onclick = e => { const target = $(a.getAttribute('href')); if (target) {
    e.preventDefault();
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    target.scrollIntoView();
    try {
        history.replaceState(null, '', a.getAttribute('href'));
    }
    catch { }
} $('#navlinks').classList.remove('open'); $('#menu').setAttribute('aria-expanded', 'false'); $('#menu').setAttribute('aria-label', 'Ouvrir le menu'); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#navlinks').classList.contains('open')) {
    $('#navlinks').classList.remove('open');
    $('#menu').setAttribute('aria-expanded', 'false');
    $('#menu').setAttribute('aria-label', 'Ouvrir le menu');
    $('#menu').focus();
} });
function downloadText(filename, content) { const u = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' })); const a = document.createElement('a'); a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000); toast('Fichier téléchargé.'); }
// V5 – validation de la majorité, parcours d'inscription et feedback (démonstration locale).
function localDate(d = new Date()) { return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); }
function isAdult(value) { if (!/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false; const [y, m, d] = value.split('-').map(Number), today = new Date(); const birth = new Date(y, m - 1, d); if (birth.getFullYear() !== y || birth.getMonth() !== m - 1 || birth.getDate() !== d || birth > today)
    return false; let age = today.getFullYear() - y; if (today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d))
    age--; return age >= 18; }
function profileFor(prefix) { return $(prefix === 'planner' ? '#profile' : '#regProfile'); }
function needsAdult(profile) { return profile === 'Étudiant' || profile === 'Citoyen'; }
function setAgeGate(prefix, locked) { const group = $('#' + prefix + 'Gated'); group.disabled = locked; if (locked && prefix === 'planner')
    $('#plannerResult').hidden = true; }
function syncBirth(prefix) { syncParty(prefix); const active = needsAdult(profileFor(prefix).value), field = $('#' + prefix + 'BirthField'), input = $('#' + prefix + 'Birth'), error = $('#' + prefix + 'BirthError'); field.hidden = !active; input.disabled = !active; input.required = active; input.max = localDate(); input.setCustomValidity(''); input.removeAttribute('aria-invalid'); error.hidden = true; error.textContent = ''; if (!active)
    input.value = ''; setAgeGate(prefix, active && !isAdult(input.value)); if (active && input.value)
    checkBirth(prefix, false); }
function checkBirth(prefix, report) { const input = $('#' + prefix + 'Birth'), error = $('#' + prefix + 'BirthError'); if (!needsAdult(profileFor(prefix).value)) {
    setAgeGate(prefix, false);
    return true;
} const valid = isAdult(input.value); setAgeGate(prefix, !valid); const msg = valid ? '' : (!input.value ? 'Indiquez votre date de naissance pour débloquer le formulaire.' : 'Vous devez avoir au moins 18 ans pour poursuivre avec ce profil. Les autres champs sont désactivés.'); input.setCustomValidity(msg); if (valid) {
    input.removeAttribute('aria-invalid');
    error.hidden = true;
    error.textContent = '';
}
else {
    input.setAttribute('aria-invalid', 'true');
    error.hidden = false;
    error.textContent = msg;
    if (report) {
        input.focus();
        input.reportValidity();
    }
} return valid; }
function partyInfo(prefix) { const profile = profileFor(prefix).value; const children = profile === 'Parent' ? $('#' + prefix + 'Children').valueAsNumber : 0; const total = profile === 'Groupe' ? $('#' + prefix + 'Group').valueAsNumber : 1 + children; const label = profile === 'Parent' ? `${total} place${total === 1 ? '' : 's'} · 1 parent et ${children} enfant${children === 1 ? '' : 's'}` : profile === 'Groupe' ? `${total} places · Groupe (responsable inclus)` : '1 place'; return { profile, children, total, label }; }
function partyInput(prefix) { const p = profileFor(prefix).value; return p === 'Parent' ? $('#' + prefix + 'Children') : p === 'Groupe' ? $('#' + prefix + 'Group') : null; }
function checkParty(prefix) { const input = partyInput(prefix); if (!input)
    return true; const n = input.valueAsNumber; const ok = input.checkValidity() && Number.isSafeInteger(n) && Number.isSafeInteger(partyInfo(prefix).total); if (!ok) {
    input.focus();
    input.reportValidity();
    return false;
} return true; }
function syncParty(prefix) { const profile = profileFor(prefix).value; for (const [key, active] of [['Children', profile === 'Parent'], ['Group', profile === 'Groupe']]) {
    const input = $('#' + prefix + key);
    $('#' + prefix + key + 'Field').hidden = !active;
    input.disabled = !active;
    input.required = active;
    input.setCustomValidity('');
    if (active && !Number.isSafeInteger(partyInfo(prefix).total) && input.value !== '')
        input.setCustomValidity('Indiquez un nombre entier valide.');
} const summary = $('#' + prefix + 'PartySummary'); const input = partyInput(prefix); summary.hidden = !input || !input.validity.valid; summary.textContent = summary.hidden ? '' : partyInfo(prefix).label; }
for (const prefix of ['planner', 'reg']) {
    for (const key of ['Children', 'Group'])
        $('#' + prefix + key).addEventListener('input', () => { syncParty(prefix); if (prefix === 'planner')
            $('#plannerResult').hidden = true; });
    profileFor(prefix).addEventListener('change', () => { syncBirth(prefix); if (prefix === 'planner')
        $('#plannerResult').hidden = true; });
    const input = $('#' + prefix + 'Birth');
    input.addEventListener('input', () => { checkBirth(prefix, false); if (prefix === 'planner')
        $('#plannerResult').hidden = true; });
    input.addEventListener('change', () => checkBirth(prefix, false));
    input.addEventListener('invalid', () => checkBirth(prefix, false));
    syncBirth(prefix);
}
let booking = null;
function prepareBooking() { const ref = 'DEMO-' + (globalThis.crypto?.randomUUID?.().slice(0, 8) || Math.random().toString(36).slice(2, 10)).toUpperCase(); booking = { ref, slot: $('#regAvailability').value, consent: $('#reminderConsent').checked, party: partyInfo('reg') }; $('#ticketRef').textContent = ref; $('#ticketInfo').textContent = '13 octobre 2027 · Maison de la Radio, Paris · ' + booking.slot + ' · ' + booking.party.label; $('#mailDetails').open = false; renderMailSchedule(); }
function renderMailSchedule() { if (!booking)
    return; $('#mailConsentStatus').textContent = booking.consent ? 'Vous avez accepté les trois rappels. Quatre messages sont prévus dans ce scénario.' : 'Vous n’avez pas autorisé les rappels. Seul l’e-mail de confirmation de réservation est prévu.'; $('#withdrawReminders').hidden = !booking.consent; $('#googleFavoriteHelp').textContent = (booking.consent ? 'Les horaires et le programme 2027 seront annoncés sur le site de la fondation.' : 'Vous n’avez pas choisi les rappels par e-mail : pour ne pas manquer les horaires et le programme 2027, suivez les annonces de la fondation.') + ' Ajoutez-la à vos favoris Google : ses actualités apparaîtront en priorité dans « À la une » et Discover. Un compte Google est nécessaire.'; const mails = [['Immédiatement après la réservation', 'Votre place au Grand Forum est réservée !', 'Votre billet gratuit de démonstration : ' + booking.ref + '. Créneau : ' + booking.slot + '. ' + booking.party.label + '. Ajoutez la date à votre calendrier.']]; if (booking.consent)
    mails.push(['29 septembre 2027 · J-14', 'Plus que deux semaines avant le forum !', 'Retrouvez votre programme et préparez votre venue. Si vous ne pouvez plus venir, vous pourrez libérer votre place via la billetterie.'], ['6 octobre 2027 · J-7', 'Plus qu’une semaine avant le forum !', 'Le Grand Forum approche. Retrouvez votre programme, vérifiez votre créneau et préparez votre venue à la Maison de la Radio. Si vous ne pouvez plus venir, vous pourrez libérer votre place via la billetterie.'], ['12 octobre 2027 · J-1', 'C’est demain !', 'Rendez-vous à la Maison de la Radio. Pensez à votre billet et aux informations pratiques.']); const host = $('#mailSchedule'); host.replaceChildren(); for (const [date, subject, body] of mails) {
    const card = document.createElement('article');
    card.className = 'mail-card';
    const when = document.createElement('p');
    when.className = 'small';
    when.textContent = date + ' · Aperçu fictif';
    const title = document.createElement('strong');
    title.textContent = subject;
    const text = document.createElement('p');
    text.textContent = body;
    card.append(when, title, text);
    host.append(card);
} if (booking.consent) {
    const note = document.createElement('p');
    note.className = 'small';
    note.textContent = 'Envoi prévu uniquement pour les rappels futurs et tant que votre accord est actif. Aucun message n’est réellement programmé dans ce fichier.';
    host.append(note);
} }
$('#withdrawReminders').onclick = () => { if (!booking)
    return; booking.consent = false; renderMailSchedule(); $('#mailDetails summary').focus(); toast('Accord retiré dans la simulation. Les rappels sont annulés.'); };
$('#downloadTicket').onclick = () => { if (!booking)
    return; downloadText('billet-' + booking.ref + '.txt', 'BILLET DE DÉMONSTRATION — NON VALABLE POUR L’ENTRÉE\nGrand Forum de l’Éducation 2027\nRéférence : ' + booking.ref + '\n13 octobre 2027 — Maison de la Radio, Paris\nCréneau : ' + booking.slot + '\nParticipants : ' + booking.party.label + '\nEntrée gratuite. Ce document ne constitue pas une réservation réelle.'); };
const feedbackDialog = $('#feedbackDialog');
let feedbackTrigger = null;
function openFeedback() { feedbackTrigger = document.activeElement; $('#feedbackForm').reset(); $('#feedbackSuccess').hidden = true; const available = localDate() >= '2027-10-14'; $('#feedbackGate').hidden = available; $('#feedbackForm').hidden = !available; feedbackDialog.showModal(); $('#feedbackTitle').focus(); }
$('#openFeedback').onclick = openFeedback;
$('#closeFeedback').onclick = () => feedbackDialog.close();
$('#feedbackDone').onclick = () => feedbackDialog.close();
$('#testFeedback').onclick = () => { $('#feedbackGate').hidden = true; $('#feedbackForm').hidden = false; $('#feedbackForm input').focus(); };
$('#feedbackForm').addEventListener('submit', e => { e.preventDefault(); $('#feedbackForm').reset(); $('#feedbackForm').hidden = true; $('#feedbackSuccess').hidden = false; $('#feedbackSuccess').focus(); });
feedbackDialog.addEventListener('close', () => { if (feedbackTrigger?.isConnected)
    feedbackTrigger.focus(); });
