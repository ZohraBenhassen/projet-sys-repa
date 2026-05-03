import fs from 'node:fs/promises';
import path from 'node:path';

const artifact = await import(
  'file:///C:/Users/zb77377/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs'
);

const {
  Presentation,
  PresentationFile,
  row,
  column,
  grid,
  layers,
  text,
  chart,
  rule,
  fill,
  hug,
  fixed,
  wrap,
  fr,
  auto,
} = artifact;

const workspace = 'C:/Users/zb77377/Documents/Codex/2026-04-27/make-an-app-frontend-flutter-and/tmp/presentations/skillswap-presentation';
const scratchDir = path.join(workspace, 'scratch');
const outputDir = path.join(workspace, 'output');
const sourceRenderDir = path.join(scratchDir, 'source-renders');
const pptxRenderDir = path.join(scratchDir, 'pptx-renders');

await fs.mkdir(sourceRenderDir, { recursive: true });
await fs.mkdir(pptxRenderDir, { recursive: true });
await fs.mkdir(outputDir, { recursive: true });

const colors = {
  cream: '#F5F1E8',
  ink: '#14232D',
  muted: '#5E6B73',
  teal: '#1E6F78',
  coral: '#EF8354',
  gold: '#F6BD60',
  sand: '#E7DFD0',
  slate: '#30434D',
  white: '#FFFFFF',
};

const slideSize = { width: 1920, height: 1080 };
const frame = { left: 0, top: 0, width: slideSize.width, height: slideSize.height };
const baseUnit = 8;

function solid(color) {
  return { type: 'solid', color };
}

function titleStack(title, subtitle, accent = colors.coral) {
  return column(
    {
      name: 'title-stack',
      width: fill,
      height: hug,
      gap: 18,
    },
    [
      rule({
        name: 'title-rule',
        width: fixed(180),
        stroke: accent,
        weight: 5,
      }),
      text(title, {
        name: 'slide-title',
        width: fill,
        height: hug,
        style: {
          fontSize: 56,
          bold: true,
          color: colors.ink,
        },
      }),
      text(subtitle, {
        name: 'slide-subtitle',
        width: wrap(1220),
        height: hug,
        style: {
          fontSize: 24,
          color: colors.muted,
        },
      }),
    ],
  );
}

function fullSpanTitle(title, subtitle, accent = colors.coral) {
  return column(
    {
      name: `title-wrap-${title.slice(0, 10)}`,
      width: fill,
      height: hug,
      gap: 0,
      columnSpan: 2,
    },
    [titleStack(title, subtitle, accent)],
  );
}

function sectionHeading(kicker, headline, detail, color = colors.ink) {
  return column(
    {
      name: `section-${headline.slice(0, 12)}`,
      width: fill,
      height: hug,
      gap: 8,
    },
    [
      text(kicker, {
        name: `${headline.slice(0, 12)}-kicker`,
        width: fill,
        height: hug,
        style: { fontSize: 16, bold: true, color: colors.teal },
      }),
      text(headline, {
        name: `${headline.slice(0, 12)}-headline`,
        width: fill,
        height: hug,
        style: { fontSize: 28, bold: true, color },
      }),
      text(detail, {
        name: `${headline.slice(0, 12)}-detail`,
        width: fill,
        height: hug,
        style: { fontSize: 20, color: colors.muted },
      }),
    ],
  );
}

async function saveBlob(blob, filePath) {
  const bytes = Buffer.from(await blob.arrayBuffer());
  await fs.writeFile(filePath, bytes);
}

const presentation = Presentation.create({ slideSize });

// Slide 1
{
  const slide = presentation.slides.add();
  slide.background.fill = solid(colors.teal);
  slide.compose(
    grid(
      {
        name: 'slide-1-root',
        width: fill,
        height: fill,
        columns: [fr(1.12), fr(0.88)],
        rows: [auto, fr(1), auto],
        columnGap: 48,
        rowGap: 32,
        padding: { x: 88, y: 72 },
      },
      [
        column(
          {
            name: 'cover-text',
            width: fill,
            height: hug,
            gap: 18,
            columnSpan: 2,
          },
          [
            text('APPLICATION D ECHANGE DE COMPETENCES', {
              name: 'cover-kicker',
              width: fill,
              height: hug,
              style: { fontSize: 18, bold: true, color: '#D9F0F3' },
            }),
            text('SkillSwap', {
              name: 'cover-title',
              width: wrap(980),
              height: hug,
              style: { fontSize: 108, bold: true, color: colors.white },
            }),
            text(
              'Une plateforme locale ou chacun peut enseigner, apprendre et echanger du temps plutot que de l argent.',
              {
                name: 'cover-subtitle',
                width: wrap(1080),
                height: hug,
                style: { fontSize: 30, color: '#E5F6F7' },
              },
            ),
          ],
        ),
        column(
          {
            name: 'cover-left',
            width: fill,
            height: fill,
            gap: 26,
            justify: 'end',
          },
          [
            text('Objectif', {
              name: 'cover-objective-label',
              width: fill,
              height: hug,
              style: { fontSize: 20, bold: true, color: colors.gold },
            }),
            text(
              'Rendre l entraide locale simple, fiable et motivante grace a un systeme de profils, de matching, de credits temps et de sessions structurees.',
              {
                name: 'cover-objective-text',
                width: wrap(840),
                height: hug,
                style: { fontSize: 34, color: colors.white },
              },
            ),
          ],
        ),
        column(
          {
            name: 'cover-right',
            width: fill,
            height: fill,
            gap: 22,
            justify: 'center',
          },
          [
            text('5', {
              name: 'cover-metric-1',
              width: fill,
              height: hug,
              style: { fontSize: 132, bold: true, color: colors.gold },
            }),
            text('fonctions coeur du produit', {
              name: 'cover-metric-1-label',
              width: wrap(420),
              height: hug,
              style: { fontSize: 26, color: colors.white },
            }),
            text('FR', {
              name: 'cover-metric-2',
              width: fill,
              height: hug,
              style: { fontSize: 72, bold: true, color: colors.coral },
            }),
            text('interface localisee en francais', {
              name: 'cover-metric-2-label',
              width: wrap(420),
              height: hug,
              style: { fontSize: 24, color: '#E5F6F7' },
            }),
          ],
        ),
        text('Prototype presente pour Zohra Ben Hassen', {
          name: 'cover-footer',
          columnSpan: 2,
          width: fill,
          height: hug,
          style: { fontSize: 16, color: '#D9F0F3' },
        }),
      ],
    ),
    { frame, baseUnit },
  );
}

// Slide 2
{
  const slide = presentation.slides.add();
  slide.background.fill = solid(colors.cream);
  slide.compose(
    grid(
      {
        name: 'slide-2-root',
        width: fill,
        height: fill,
        columns: [fr(0.95), fr(1.05)],
        rows: [auto, auto, fr(1)],
        columnGap: 64,
        rowGap: 36,
        padding: { x: 88, y: 72 },
      },
      [
        fullSpanTitle(
          'Le probleme',
          'Des competences utiles existent partout autour de nous, mais les echanges restent informels, disperses et difficiles a organiser.'
        ),
        column(
          {
            name: 'problem-lead-wrap',
            width: fill,
            height: hug,
            gap: 0,
            columnSpan: 2,
          },
          [
            text(
              'Aujourd hui, apprendre ou transmettre une competence demande souvent de payer, de chercher longtemps ou de dependre du bouche a oreille. SkillSwap transforme cette frustration en reseau local d entraide organise.',
              {
                name: 'problem-lead',
                width: wrap(980),
                height: hug,
                style: { fontSize: 30, color: colors.ink },
              },
            ),
          ],
        ),
        column(
          {
            name: 'problem-left',
            width: fill,
            height: fill,
            gap: 26,
          },
          [
            sectionHeading(
              'Friction 1',
              'Pas de marche local simple',
              'Les gens ne savent pas qui peut vraiment aider dans leur quartier ou leur ville.'
            ),
            sectionHeading(
              'Friction 2',
              'La confiance manque',
              'Sans avis, historique ou cadre clair, il est dur de s engager dans un echange.'
            ),
          ],
        ),
        column(
          {
            name: 'problem-right',
            width: fill,
            height: fill,
            gap: 26,
          },
          [
            sectionHeading(
              'Friction 3',
              'Le temps n est pas valorise',
              'Quand il n y a pas d argent, il faut quand meme equilibrer les efforts fournis et recus.'
            ),
            sectionHeading(
              'Resultat',
              'Des echanges qui n arrivent jamais',
              'Beaucoup d intentions, peu de coordination, et aucune boucle durable d apprentissage entre voisins.'
            ),
          ],
        ),
      ],
    ),
    { frame, baseUnit },
  );
}

// Slide 3
{
  const slide = presentation.slides.add();
  slide.background.fill = solid(colors.white);
  slide.compose(
    grid(
      {
        name: 'slide-3-root',
        width: fill,
        height: fill,
        columns: [fr(1), fr(1)],
        rows: [auto, fr(1), fr(1)],
        columnGap: 42,
        rowGap: 34,
        padding: { x: 88, y: 72 },
      },
      [
        fullSpanTitle(
          'La proposition de valeur',
          'SkillSwap remplace la logique monetaire par une logique de temps, de confiance et de proximite.'
        ),
        sectionHeading(
          'Objectif 1',
          'Connecter les bons profils',
          'Chaque utilisateur declare ce qu il peut offrir et ce qu il veut apprendre.'
        ),
        sectionHeading(
          'Objectif 2',
          'Favoriser les echanges locaux',
          'Le matching tient compte de la proximite geographique pour encourager des liens concrets.'
        ),
        sectionHeading(
          'Objectif 3',
          'Mesurer la reciprocite',
          'Les credits temps rendent l echange clair : enseigner rapporte, apprendre consomme.'
        ),
        sectionHeading(
          'Objectif 4',
          'Installer la confiance',
          'Messagerie, sessions planifiees, notes et avis donnent un cadre stable et rassurant.'
        ),
      ],
    ),
    { frame, baseUnit },
  );
}

// Slide 4
{
  const slide = presentation.slides.add();
  slide.background.fill = solid(colors.cream);
  slide.compose(
    column(
      {
        name: 'slide-4-root',
        width: fill,
        height: fill,
        padding: { x: 88, y: 72 },
        gap: 42,
      },
      [
        titleStack(
          'Parcours utilisateur',
          'Une boucle simple en 5 temps pour aller de la decouverte a la fidelisation.'
        ),
        row(
          {
            name: 'journey-row',
            width: fill,
            height: fill,
            gap: 26,
          },
          [
            sectionHeading(
              '01',
              'Creer son profil',
              'Nom, bio, competences proposees, competences recherchees, credits de depart.'
            ),
            sectionHeading(
              '02',
              'Trouver un match',
              'Le fil Explorer presente les profils proches et la compatibilite des echanges.'
            ),
            sectionHeading(
              '03',
              'Discuter',
              'La messagerie clarifie le besoin, le format et la disponibilite.'
            ),
            sectionHeading(
              '04',
              'Planifier une session',
              'Chat ou visio, date, duree, salle de session et impact sur les credits.'
            ),
            sectionHeading(
              '05',
              'Evaluer et revenir',
              'Les avis, notes et credits ferment la boucle et alimentent les prochains echanges.'
            ),
          ],
        ),
      ],
    ),
    { frame, baseUnit },
  );
}

// Slide 5
{
  const slide = presentation.slides.add();
  slide.background.fill = solid(colors.white);
  slide.compose(
    column(
      {
        name: 'slide-5-root',
        width: fill,
        height: fill,
        padding: { x: 88, y: 72 },
        gap: 30,
      },
      [
        titleStack(
          'Fonctionnalites cles',
          'Le prototype couvre deja la logique produit principale, de la connexion au retour d experience.'
        ),
        grid(
          {
            name: 'features-grid',
            width: fill,
            height: fill,
            columns: [fixed(300), fr(1)],
            rows: [auto, auto, auto, auto, auto, auto],
            columnGap: 28,
            rowGap: 18,
          },
          [
            text('Fonction', {
              name: 'features-header-1',
              width: fill,
              height: hug,
              style: { fontSize: 22, bold: true, color: colors.teal },
            }),
            text('Valeur utilisateur / valeur produit', {
              name: 'features-header-2',
              width: fill,
              height: hug,
              style: { fontSize: 22, bold: true, color: colors.teal },
            }),
            text('Profils', {
              name: 'feature-1-title',
              width: fill,
              height: hug,
              style: { fontSize: 28, bold: true, color: colors.ink },
            }),
            text('Chaque membre expose ses competences, ses besoins, sa localisation et ses credits.', {
              name: 'feature-1-body',
              width: fill,
              height: hug,
              style: { fontSize: 22, color: colors.muted },
            }),
            text('Matching local', {
              name: 'feature-2-title',
              width: fill,
              height: hug,
              style: { fontSize: 28, bold: true, color: colors.ink },
            }),
            text('L application met en avant les profils proches et les complementarites de competences.', {
              name: 'feature-2-body',
              width: fill,
              height: hug,
              style: { fontSize: 22, color: colors.muted },
            }),
            text('Messagerie', {
              name: 'feature-3-title',
              width: fill,
              height: hug,
              style: { fontSize: 28, bold: true, color: colors.ink },
            }),
            text('Une conversation dediee permet de preciser l objectif et de creer une relation avant la session.', {
              name: 'feature-3-body',
              width: fill,
              height: hug,
              style: { fontSize: 22, color: colors.muted },
            }),
            text('Sessions', {
              name: 'feature-4-title',
              width: fill,
              height: hug,
              style: { fontSize: 28, bold: true, color: colors.ink },
            }),
            text('L echange devient un rendez-vous structuré avec mode chat ou visio et suivi des credits.', {
              name: 'feature-4-body',
              width: fill,
              height: hug,
              style: { fontSize: 22, color: colors.muted },
            }),
            text('Avis et credits', {
              name: 'feature-5-title',
              width: fill,
              height: hug,
              style: { fontSize: 28, bold: true, color: colors.ink },
            }),
            text('La reputation et la valeur du temps sont reinjectees dans la plateforme pour renforcer la confiance.', {
              name: 'feature-5-body',
              width: fill,
              height: hug,
              style: { fontSize: 22, color: colors.muted },
            }),
          ],
        ),
      ],
    ),
    { frame, baseUnit },
  );
}

// Slide 6
{
  const slide = presentation.slides.add();
  slide.background.fill = solid(colors.cream);
  slide.compose(
    grid(
      {
        name: 'slide-6-root',
        width: fill,
        height: fill,
        columns: [fr(1), fr(1)],
        rows: [auto, fr(1), fr(1)],
        columnGap: 42,
        rowGap: 34,
        padding: { x: 88, y: 72 },
      },
      [
        fullSpanTitle(
          'Experience produit',
          'Le prototype en francais est organise autour de quatre espaces simples a comprendre et a revisiter.'
        ),
        sectionHeading(
          'Tab 1',
          'Explorer',
          'Voir les profils compatibles, comprendre ce que chacun offre et lancer une proposition d echange.'
        ),
        sectionHeading(
          'Tab 2',
          'Sessions',
          'Suivre les rendez-vous a venir, les sessions terminees, la duree et le solde de credits.'
        ),
        sectionHeading(
          'Tab 3',
          'Messages',
          'Converser, ajuster les details et garder une relation continue avec ses partenaires.'
        ),
        sectionHeading(
          'Tab 4',
          'Profil',
          'Afficher son identite, ses competences, ses avis recus et ses indicateurs de confiance.'
        ),
      ],
    ),
    { frame, baseUnit },
  );
}

// Slide 7
{
  const slide = presentation.slides.add();
  slide.background.fill = solid(colors.white);
  slide.compose(
    grid(
      {
        name: 'slide-7-root',
        width: fill,
        height: fill,
        columns: [fr(1.05), fr(0.95)],
        rows: [auto, fr(1)],
        columnGap: 52,
        rowGap: 32,
        padding: { x: 88, y: 72 },
      },
      [
        fullSpanTitle(
          'Modele de credits temps',
          'Le systeme de credits rend la reciprocite visible sans basculer dans une logique de paiement classique.'
        ),
        chart({
          name: 'credit-chart',
          chartType: 'bar',
          width: fill,
          height: fill,
          config: {
            title: 'Effet des actions sur les credits',
            categories: ['Inscription', 'Enseigner 1 session', 'Suivre 1 session', 'Recevoir un avis'],
            series: [
              {
                name: 'Credits',
                values: [5, 2, -1, 1],
              },
            ],
          },
        }),
        column(
          {
            name: 'credits-explainer',
            width: fill,
            height: fill,
            gap: 24,
          },
          [
            text('Pourquoi ce modele fonctionne', {
              name: 'credits-title',
              width: fill,
              height: hug,
              style: { fontSize: 30, bold: true, color: colors.ink },
            }),
            text(
              '- Le temps devient une unite commune entre des competences tres differentes.\n- Les membres qui donnent de la valeur peuvent apprendre a leur tour.\n- Le produit encourage la participation sans imposer d argent.\n- Les avis ajoutent une petite recompense et un signal de qualite.',
              {
                name: 'credits-body',
                width: fill,
                height: hug,
                style: { fontSize: 23, color: colors.muted },
              },
            ),
          ],
        ),
      ],
    ),
    { frame, baseUnit },
  );
}

// Slide 8
{
  const slide = presentation.slides.add();
  slide.background.fill = solid(colors.cream);
  slide.compose(
    grid(
      {
        name: 'slide-8-root',
        width: fill,
        height: fill,
        columns: [fr(1), fr(1)],
        rows: [auto, fr(1), auto],
        columnGap: 56,
        rowGap: 28,
        padding: { x: 88, y: 72 },
      },
      [
        fullSpanTitle(
          'Architecture technique',
          'Le produit est concu comme un prototype rapidement evolutif : frontend mobile/web en Flutter et backend API en Node.js.'
        ),
        column(
          {
            name: 'frontend-column',
            width: fill,
            height: fill,
            gap: 18,
          },
          [
            text('Frontend Flutter', {
              name: 'frontend-title',
              width: fill,
              height: hug,
              style: { fontSize: 34, bold: true, color: colors.teal },
            }),
            text(
              '- Interface en francais\n- Ecrans : connexion, explorer, sessions, messages, profil\n- Client API centralise\n- Compatibilite Chrome, desktop et Android',
              {
                name: 'frontend-body',
                width: fill,
                height: hug,
                style: { fontSize: 22, color: colors.ink },
              },
            ),
          ],
        ),
        column(
          {
            name: 'backend-column',
            width: fill,
            height: fill,
            gap: 18,
          },
          [
            text('Backend Node.js', {
              name: 'backend-title',
              width: fill,
              height: hug,
              style: { fontSize: 34, bold: true, color: colors.coral },
            }),
            text(
              '- API REST pour auth, overview, messages, reviews et sessions\n- Persistance locale en JSON\n- Matching par competences et proximite\n- Base legere prete pour passer ensuite a Postgres ou Supabase',
              {
                name: 'backend-body',
                width: fill,
                height: hug,
                style: { fontSize: 22, color: colors.ink },
              },
            ),
          ],
        ),
        text(
          'Prochaine etape technique : brancher une vraie base de donnees, du temps reel pour la messagerie et une vraie solution visio.',
          {
            name: 'architecture-footer',
            columnSpan: 2,
            width: wrap(1320),
            height: hug,
            style: { fontSize: 22, color: colors.muted },
          },
        ),
      ],
    ),
    { frame, baseUnit },
  );
}

// Slide 9
{
  const slide = presentation.slides.add();
  slide.background.fill = solid(colors.white);
  slide.compose(
    grid(
      {
        name: 'slide-9-root',
        width: fill,
        height: fill,
        columns: [fr(1), fr(1)],
        rows: [auto, fr(1)],
        columnGap: 52,
        rowGap: 34,
        padding: { x: 88, y: 72 },
      },
      [
        fullSpanTitle(
          'Impact potentiel et feuille de route',
          'SkillSwap peut commencer comme produit communautaire local puis grandir vers des usages education, employabilite et freelance.'
        ),
        column(
          {
            name: 'impact-column',
            width: fill,
            height: fill,
            gap: 12,
          },
          [
            text(
              'Creation de valeur locale\nDes talents de proximite deviennent visibles et accessibles.',
              {
                name: 'impact-1-block',
                width: fill,
                height: hug,
                style: { fontSize: 19, color: colors.ink, bold: true },
              },
            ),
            text(
              'Apprentissage plus abordable\nLa reciprocite remplace une partie de la depense monetaire.',
              {
                name: 'impact-2-block',
                width: fill,
                height: hug,
                style: { fontSize: 19, color: colors.ink, bold: true },
              },
            ),
            text(
              'Communautes plus engagees\nLe produit peut servir villes, campus, associations et coworking.',
              {
                name: 'impact-3-block',
                width: fill,
                height: hug,
                style: { fontSize: 19, color: colors.ink, bold: true },
              },
            ),
          ],
        ),
        column(
          {
            name: 'roadmap-column',
            width: fill,
            height: fill,
            gap: 14,
          },
          [
            text('Roadmap 1 - Stabiliser le prototype', {
              name: 'roadmap-1-title',
              width: fill,
              height: hug,
              style: { fontSize: 24, bold: true, color: colors.ink },
            }),
            text('Base de donnees, auth durable, notifications et administration.', {
              name: 'roadmap-1-body',
              width: fill,
              height: hug,
              style: { fontSize: 16, color: colors.muted },
            }),
            text('Roadmap 2 - Rendre les echanges vivants', {
              name: 'roadmap-2-title',
              width: fill,
              height: hug,
              style: { fontSize: 24, bold: true, color: colors.ink },
            }),
            text('Temps reel, visio reelle, filtres avances et carte locale.', {
              name: 'roadmap-2-body',
              width: fill,
              height: hug,
              style: { fontSize: 16, color: colors.muted },
            }),
            text('Roadmap 3 - Monter en echelle', {
              name: 'roadmap-3-title',
              width: fill,
              height: hug,
              style: { fontSize: 24, bold: true, color: colors.ink },
            }),
            text('Mode communautes, partenariats locaux et analytics de retention.', {
              name: 'roadmap-3-body',
              width: fill,
              height: hug,
              style: { fontSize: 16, color: colors.muted },
            }),
          ],
        ),
      ],
    ),
    { frame, baseUnit },
  );
}

// Slide 10
{
  const slide = presentation.slides.add();
  slide.background.fill = solid(colors.teal);
  slide.compose(
    grid(
      {
        name: 'slide-10-root',
        width: fill,
        height: fill,
        columns: [fr(1.1), fr(0.9)],
        rows: [auto, fr(1), auto],
        columnGap: 42,
        rowGap: 28,
        padding: { x: 88, y: 72 },
      },
      [
        column(
          {
            name: 'closing-stack',
            width: fill,
            height: hug,
            gap: 18,
            columnSpan: 2,
          },
          [
            text('Conclusion', {
              name: 'closing-kicker',
              width: fill,
              height: hug,
              style: { fontSize: 20, bold: true, color: colors.gold },
            }),
            text('SkillSwap transforme des competences dispersées en reseau d entraide local.', {
              name: 'closing-title',
              width: wrap(1180),
              height: hug,
              style: { fontSize: 68, bold: true, color: colors.white },
            }),
          ],
        ),
        text(
          'Le prototype prouve deja l idee centrale : si l on relie profils, confiance, credits temps et sessions simples, on peut creer une nouvelle economie locale de l apprentissage.',
          {
            name: 'closing-left',
            width: wrap(860),
            height: hug,
            style: { fontSize: 30, color: '#E9F6F7' },
          },
        ),
        column(
          {
            name: 'closing-right',
            width: fill,
            height: fill,
            gap: 18,
            justify: 'center',
          },
          [
            text('Prochaines decisions', {
              name: 'closing-right-title',
              width: fill,
              height: hug,
              style: { fontSize: 28, bold: true, color: colors.gold },
            }),
            text(
              '- Finaliser le socle technique\n- Ajouter le temps reel et la visio\n- Tester avec une premiere communaute locale\n- Mesurer activation, sessions et retention',
              {
                name: 'closing-right-body',
                width: fill,
                height: hug,
                style: { fontSize: 24, color: colors.white },
              },
            ),
          ],
        ),
        text('Presentation de concept produit - SkillSwap', {
          name: 'closing-footer',
          columnSpan: 2,
          width: fill,
          height: hug,
          style: { fontSize: 16, color: '#D9F0F3' },
        }),
      ],
    ),
    { frame, baseUnit },
  );
}

const pptxPath = path.join(outputDir, 'output.pptx');
const pptxBlob = await PresentationFile.exportPptx(presentation);
await pptxBlob.save(pptxPath);

for (const slide of presentation.slides.items) {
  const png = await presentation.export({ slide, format: 'png' });
  await saveBlob(png, path.join(sourceRenderDir, `slide-${slide.index + 1}.png`));
}

const loaded = await Presentation.load(pptxPath);
for (const slide of loaded.slides.items) {
  const png = await loaded.export({ slide, format: 'png' });
  await saveBlob(png, path.join(pptxRenderDir, `slide-${slide.index + 1}.png`));
}

const manifest = {
  title: 'SkillSwap Presentation',
  slides: presentation.slides.items.length,
  pptx: pptxPath,
  sourceRenders: sourceRenderDir,
  pptxRenders: pptxRenderDir,
};

await fs.writeFile(
  path.join(scratchDir, 'manifest.json'),
  `${JSON.stringify(manifest, null, 2)}\n`,
  'utf8',
);

console.log(JSON.stringify(manifest, null, 2));
