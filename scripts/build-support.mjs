/** Writes store/support.md, the public help page, from the words the app shows. */
import { writeFile } from 'node:fs/promises';
import { build } from 'esbuild';

const { outputFiles } = await build({ entryPoints: ['src/data/about.ts'], bundle: true, format: 'esm', write: false });
const about = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`);

await writeFile('store/support.md', `<!-- Made by \`npm run build:support\` from src/data/about.ts. Change that file, not this one. -->
# PetAid help

**Is your pet hurt now?** Phone a vet. We cannot help with emergencies by email.

**Contact:** [${about.CONTACT}](mailto:${about.CONTACT})

[Privacy policy](privacy.md) · [Credits and licences](../CREDITS.md)

## Questions

${about.QUESTIONS.map(({ question, answer }) => `### ${question}\n\n${answer}`).join('\n\n')}

## Please read

${about.DISCLAIMER.map((line) => `- ${line}`).join('\n')}

PetAid is published by ${about.PUBLISHER}.
`);
