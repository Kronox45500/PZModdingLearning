"""Vérification de l'interface dans un vrai navigateur (Playwright + Chromium) :
page des niveaux, 8 parcours (en-tête, pastilles, sommaire, encadrés), lexique, tous les exercices,
bibliothèque (filtres, fichiers, exécution), menus clic droit, fenêtres ISUI, sauvegarde et affichage mobile."""
import asyncio, pathlib, sys
from playwright.async_api import async_playwright

URL = (pathlib.Path(__file__).parent.parent / "local.html").resolve().as_uri()
LEVELS = ['deb-', 'deb=', 'deb+', 'int-', 'int=', 'int+', 'avance', 'expert']
TIT = {'-': 'En clair', '=': "L'essentiel", '+': 'En bref'}
VT = {'-': 'Vocabulaire et rappels', '=': 'Vocabulaire du programmeur', '+': 'Pour les développeurs'}
TIER = {'deb-': '-', 'deb=': '=', 'deb+': '+', 'int-': '-', 'int=': '=', 'int+': '+', 'avance': '=', 'expert': '+'}
OUTILS = "['bac-a-sable','lexique','niveau','projets']"


async def main():
    probs = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1440, 'height': 900})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL)
        await pg.wait_for_timeout(500)
        if await pg.locator('.card').count() != 8:
            probs.append('page niveaux : 8 cartes attendues')
        for lv in LEVELS:
            await pg.click('#lvl'); await pg.wait_for_timeout(120)
            await pg.click(f'[data-level="{lv}"]'); await pg.wait_for_timeout(150)
            head = await pg.inner_text('#lvl'); prog = await pg.inner_text('#prog')
            studs = await pg.locator('#studs li').count()
            path = await pg.evaluate("[...document.querySelectorAll('#toc > button[data-id] .n')].filter(n=>/^\\d+$/.test(n.textContent)).length")
            total = int(prog.split('/')[1].split()[0])
            print(f'{lv:7} | {head} | {prog} | pastilles={studs} | sommaire={path}')
            if studs != total or path != total:
                probs.append(f'{lv} : compteurs incohérents')
            ids = await pg.evaluate(f"[...document.querySelectorAll('#toc > button[data-id]')].map(b=>b.dataset.id).filter(i=>!{OUTILS}.includes(i))")
            for i in ids:
                await pg.evaluate(f"location.hash='{i}'"); await pg.wait_for_timeout(50)
                idee = await pg.locator('.idee b').all_inner_texts(); voc = await pg.locator('.voc h3').all_inner_texts()
                t = TIER[lv]
                if idee != [TIT[t]] or voc != [VT[t]]:
                    probs.append(f'{lv}/{i} : encadrés {idee} {voc}')
            await pg.click('button[data-id="lexique"]'); await pg.wait_for_timeout(100)
            n = await pg.locator('.lex div').count()
            if n < 40:
                probs.append(f'{lv} : lexique trop court ({n})')
        # tous les exercices, au niveau expert (les autres sont dans « Autres leçons »)
        ids = await pg.evaluate(f"[...document.querySelectorAll('#toc button[data-id]')].map(b=>b.dataset.id).filter(i=>!{OUTILS}.includes(i))")
        for i in ids:
            await pg.evaluate(f"location.hash='{i}'"); await pg.wait_for_timeout(60)
            await pg.click('#showSol'); await pg.click('#loadSol'); await pg.click('#check'); await pg.wait_for_timeout(150)
            r = await pg.inner_text('#res')
            if 'réussi' not in r:
                probs.append(f'exercice {i} : {r}')
            await pg.click('#reset'); await pg.click('#check'); await pg.wait_for_timeout(150)
            r = await pg.inner_text('#res')
            if 'réussi' in r:
                probs.append(f'exercice {i} : le code de départ passe')
        print('exercices testés :', len(ids))
        await pg.click('#lvl'); await pg.click('[data-level="deb-"]'); await pg.wait_for_timeout(150)
        allumees = await pg.locator('#studs li.on').count()
        print('après les exercices, Débutant − :', await pg.inner_text('#prog'), '| pastilles allumées :', allumees)
        if allumees < 30:
            probs.append('progression : pastilles non allumées')
        # clic droit dans l'inventaire et sur la vue, fenêtre ISUI, temps réel
        await pg.evaluate("location.hash='menus-contextuels'"); await pg.wait_for_timeout(100)
        await pg.click('#loadEx'); await pg.click('#run'); await pg.wait_for_timeout(300)
        await pg.click('#tree [data-menu]'); await pg.wait_for_timeout(100)
        opts = await pg.locator('#menu button').all_inner_texts()
        if not any('Examiner' in o for o in opts):
            probs.append(f'menu inventaire : {opts}')
        await pg.locator('#menu button', has_text='Examiner').first.click(); await pg.wait_for_timeout(100)
        box = await pg.locator('#scene').bounding_box()
        await pg.mouse.click(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2, button='right'); await pg.wait_for_timeout(150)
        if await pg.locator('#menu').is_hidden():
            probs.append('menu du monde : pas affiché')
        await pg.keyboard.press('Escape')
        await pg.evaluate("location.hash='interface-isui'"); await pg.wait_for_timeout(100)
        await pg.click('#showSol'); await pg.click('#loadSol'); await pg.click('#run'); await pg.wait_for_timeout(300)
        if await pg.locator('#ecran .ui.win').count() != 1:
            probs.append('fenêtre ISUI non affichée')
        await pg.click('.sim[data-sim="__tuerZombie()"]'); await pg.wait_for_timeout(150)
        await pg.click('#vPlay'); await pg.wait_for_timeout(1300); await pg.click('#vPlay')
        txt = await pg.inner_text('#ecran')
        if 'Zombies : 1' not in txt:
            probs.append(f'fenêtre ISUI non mise à jour : {txt!r}')
        await pg.locator('#ecran button.b', has_text='Fermer').click(); await pg.wait_for_timeout(150)
        if await pg.locator('#ecran .ui.win').count() != 0:
            probs.append('le bouton Fermer de la fenêtre ISUI ne ferme pas')
        await pg.screenshot(path='/tmp/ui_isui.png')
        # sauvegarde et rechargement
        await pg.evaluate("location.hash='moddata'"); await pg.wait_for_timeout(100)
        await pg.click('#loadEx'); await pg.click('#run'); await pg.wait_for_timeout(250)
        await pg.click('#reload'); await pg.wait_for_timeout(250)
        out = await pg.inner_text('#out')
        if 'ModData : 2 visite(s)' not in out:
            probs.append('Sauver et recharger : ModData non conservée')
        # bibliothèque
        await pg.goto(URL + '#projets'); await pg.wait_for_timeout(250)
        nb = await pg.locator('.card').count(); total = await pg.evaluate('BIBLIO.length')
        if nb != total:
            probs.append(f'bibliothèque : {nb} cartes au lieu de {total}')
        await pg.click('[data-filtre="Expert"]'); await pg.wait_for_timeout(100)
        if await pg.locator('.card').count() != await pg.evaluate("BIBLIO.filter(p=>p.niv==='Expert').length"):
            probs.append('filtre Expert')
        await pg.click('[data-filtre="Tous"]'); await pg.click('[data-cat="Interface"]'); await pg.wait_for_timeout(100)
        if await pg.locator('.card').count() != await pg.evaluate("BIBLIO.filter(p=>p.cat==='Interface').length"):
            probs.append('filtre Interface')
        await pg.click('[data-cat="Toutes"]')
        await pg.screenshot(path='/tmp/ui_biblio.png')
        pids = await pg.evaluate("BIBLIO.map(p=>p.id)")
        for pid in pids:
            await pg.evaluate(f"location.hash='proj-{pid}'"); await pg.wait_for_timeout(80)
            nfiles = await pg.locator('.file').count()
            if nfiles != await pg.evaluate(f"BIBLIO.find(p=>p.id==='{pid}').files.length"):
                probs.append(f'projet {pid} : fichiers manquants')
            await pg.click('#run'); await pg.wait_for_timeout(200)
            for xb in await pg.locator('#xtra .xb').all():
                await xb.click(); await pg.wait_for_timeout(80)
            await pg.click('.sim[data-sim="__tuerZombie()"]'); await pg.wait_for_timeout(80)
            await pg.click('.sim[data-sim="__runAll(__clock()+60)"]'); await pg.wait_for_timeout(120)
            errs_out = await pg.locator('#out .e').all_inner_texts()
            if errs_out:
                probs.append(f'projet {pid} : {errs_out[:2]}')
        print('projets testés :', len(pids))
        await pg.evaluate("location.hash='proj-journal-survie'"); await pg.wait_for_timeout(150)
        await pg.click('#run'); await pg.wait_for_timeout(200); await pg.click('#xtra .xb'); await pg.wait_for_timeout(150)
        await pg.click('#vBig'); await pg.wait_for_timeout(250)
        await pg.screenshot(path='/tmp/ui_journal.png')
        m = await b.new_page(viewport={'width': 390, 'height': 844})
        await m.goto(URL + '#evenements'); await m.wait_for_timeout(500)
        w = await m.evaluate('document.documentElement.scrollWidth')
        if w > 390:
            probs.append(f'mobile : largeur {w}px')
        await m.screenshot(path='/tmp/ui_mobile.png', full_page=False)
        await b.close()
    print('erreurs JS :', errs)
    if errs:
        probs.append('erreurs JavaScript')
    print('PROBLÈMES :', probs or 'aucun')
    sys.exit(1 if probs else 0)

asyncio.run(main())
