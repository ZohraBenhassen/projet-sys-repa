const {
  Presentation,
  PresentationFile,
  column,
  text,
  fill,
  hug,
} = await import(
  'file:///C:/Users/zb77377/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs'
);

const presentation = Presentation.create({
  slideSize: { width: 1920, height: 1080 },
});

const slide = presentation.slides.add();
slide.compose(
  column(
    {
      name: 'root',
      width: fill,
      height: fill,
      padding: 80,
      gap: 20,
    },
    [
      text('SkillSwap test', {
        name: 'slide-title',
        width: fill,
        height: hug,
        style: { fontSize: 60, bold: true, color: '#10212B' },
      }),
    ],
  ),
  {
    frame: { left: 0, top: 0, width: 1920, height: 1080 },
    baseUnit: 8,
  },
);

const pptxBlob = await PresentationFile.exportPptx(presentation);
await pptxBlob.save(
  'C:/Users/zb77377/Documents/Codex/2026-04-27/make-an-app-frontend-flutter-and/tmp/presentations/skillswap-presentation/output/test_output.pptx',
);

console.log('pptx ok');

const png = await presentation.export({ slide, format: 'png' });
console.log(typeof png, Array.isArray(png), Object.keys(png), png.constructor?.name);
const bytes = Buffer.from(await png.arrayBuffer());
await import('node:fs/promises').then((fs) =>
  fs.writeFile(
    'C:/Users/zb77377/Documents/Codex/2026-04-27/make-an-app-frontend-flutter-and/tmp/presentations/skillswap-presentation/scratch/test_slide.png',
    bytes,
  ),
);
console.log('png ok');
