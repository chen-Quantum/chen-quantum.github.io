# Research project pages

Astro builds a page at `/projects/<id>/` for each published project with an entry in [studies.json](../../src/data/studies.json). The project collection defines the public links. Research previews feature short films and interactive demos. Keep draft manuscripts and their source files out of public folders and downloads. Legacy index fragments and standalone demos still work.

## Add or revise a study

1. Check the public repository and record the experiment's assumptions, comparison, result and limitations. Keep any private implementation outside the site. Distinguish a conceptual illustration from a replay of a released run.
2. Add a collection entry in `src/content/projects` and a record in `src/data/studies.json`. Use a stable id. The film stem can differ from the project id. Keep tables rectangular and link another published project.
3. Edit and test the demo in its own public repository first. The browser entry is `demo/lab.js` for studies, `lab.js` for the three puzzles and ShuffleScope. After the project checks pass, pin the public commit and Git blob IDs in `scripts/project-sources.json`. Use `git hash-object <file>` for each changed asset. Run `python scripts/sync-projects.py --from-dir /path/to/public-checkouts` with one folder per repository at its pinned commit, then `python scripts/sync-projects.py`. The puzzle adapter replaces only the final startup call with a module export. Keep the GitHub link in the collection entry pointed at the same public repository.
4. Place the MP4, WebP poster and English VTT descriptions together in `public/studies/films`. The page reads the VTT source when it builds the transcript. Cue buttons seek to their respective start times.
5. Run `pnpm build` and `node scripts/check-studies.mjs`. Test playback, reduced motion, keyboard operation and mobile layout. The static check covers discovery, page sections, lab exports and files. It does not evaluate scientific claims.

## Regenerate the films

The checked-in MP4s are ready for the static build. Rendering is an offline step. Use Python 3.11 or later with NumPy and Pillow, plus FFmpeg with libx264. The module headers list fonts and public source clips. Run each script from its own directory.

| Directory | Command | Contents |
|---|---|---|
| experiments | `python3 render.py` | After the Click and Coupler Atlas. The header lists public files for checking the animations. |
| learning | `python3 render.py` | QEGK, QIFM, QWO and two public video previews. Supply the seven source clips in `originals/`. |
| structure | `python3 films.py` | XY-QAOA, QBRL, electrostatics and visual sequences. Supply the released visual sequence in `assets/sequence_source.mp4`. |

Review the files before copying the three outputs for each film to the public folder. Keep temporary render frames and local inputs out of the build. Font and codec versions may change the encoded bytes.

## Data and interpretation

The interactive previews use fictional examples and dedicated short films. Keep research data, papers and private implementations separate from these demos.

The other modules document their source tables or model equations alongside the implementation. The QTCL wipe uses public demo 1. The visual sequence viewer uses a six-by-six WebP atlas of the 36 source frames. Regenerate it with `ffmpeg -i assets/sequence_source.mp4 -vf tile=6x6 -frames:v 1 -quality 94 sequence.webp`. The pixel differences use the decoded source, before atlas compression.
