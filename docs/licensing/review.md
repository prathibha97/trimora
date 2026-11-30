# T006 — Repository and codec license review

Reviewed: 2026-11-30. Inspected baseline: `54b3ee2` (`dev`). Status: **P00 review complete**; release-artifact attribution and native compliance are continuing T014/T061 responsibilities, not a blanket approval of future builds.

## Repository decision

The owner selected **MIT** in this chat. The repository previously had no root license. `LICENSE` now licenses Trimora's original code/documentation under MIT with copyright `2026 Trimora contributors`; all three workspace package manifests and their lockfile entries declare MIT. `private: true` still prevents accidental npm publication; it is not a license restriction. Free hosting and future paid subscriptions do not change the source license. MIT permits downstream commercial use as well as free use, subject to its notice requirement. See the [official MIT text](https://opensource.org/license/mit).

Third-party code, fonts, native binaries, generated components and upstream copyright notices keep their own terms. The root license cannot relicense them. Do not claim exclusive authorship over copied library/component code. Image fixtures must have documented redistribution permission; user uploads are not licensed by the repository's code license.

## Current dependency baseline

`dependency-license-inventory.json` records **788 npm package-lock entries** and **49 declared Go module requirements**, including tooling/optional platform packages. These counts are not a count of deployed runtime libraries. The inventory uses lockfile license declarations and matching installed package metadata to fill missing declarations, plus local Go notice filenames and hashes. BSD-family inference is a review aid rather than a definitive SPDX classification. It does not prove that every source file, embedded asset or native dependency shares the package's headline license.

The 61 npm entries missing a lockfile license declaration were resolved from installed package.json files with matching versions. No package-level license declaration remains unknown in that snapshot. Exact notices, actual runtime reachability and platform-native component coverage must still be checked at packaging time.

| Component | Inspected license/evidence | Decision and obligation |
| --- | --- | --- |
| Gin 1.12.0 | Installed module LICENSE: MIT | Retain upstream copyright/permission notice with redistributed copies/binaries. Do not replace it with Trimora's notice. |
| Air 1.67.4 | Installed tool LICENSE: GPL version 3 text | Development subprocess only. Running it to rebuild independent application code does not itself relicense that code. Keep Air out of production images; distributing Air itself requires its own GPL compliance. No Air source is imported into the API. |
| Go runtime and standard image/jpeg + image/png | Go LICENSE: BSD-3-Clause | Preserve source/binary notices, disclaimer and non-endorsement terms. JPEG/PNG baseline only; not a WebP encoder. |
| Next/React/Radix/shadcn and most JS packages | Installed manifests/lockfile: predominantly MIT | Retain applicable upstream notices for shipped code, including copied UI components. Framework/package metadata alone is not a complete attribution bundle. |
| JSZip 3.10.2 | Installed manifest: MIT OR GPL-3.0-or-later | Select the **MIT alternative** for Trimora distribution; preserve its MIT license/copyright. Keep subdependency licenses too (including pako's MIT AND Zlib declaration). |
| Geist 1.9.2 | Installed LICENSE.txt: SIL Open Font License | Preserve font copyright/OFL with redistributed font assets; respect reserved-name/modification conditions. Do not claim the fonts are MIT. |
| lucide-react 1.83.0 | Installed manifest: ISC | Preserve applicable copyright and permission notice. |
| sharp 0.35.5 and platform binaries | Apache-2.0 package plus platform-specific composite declarations | Include Apache license/NOTICE where applicable and retain native dependencies' separate terms. Do not infer a native bundle is Apache-only. |
| @img/sharp-libvips 1.3.4 variants | Lockfile declares LGPL-3.0-or-later; optional platform alternatives | These already occur in the frontend dependency graph. Inventory actual deployed bundle, include relevant terms/notices and fulfill source/replacement obligations when conveying native artifacts. No Go codec has been selected by this review. |
| Other declarations | Inventory includes BSD/ISC/Apache/0BSD/BlueOak/Python-2.0/CC0, MPL-2.0 and CC-BY-4.0 | Preserve exact notices; review MPL covered-file source obligations if distributing modified covered files, and attribution requirements for redistributed CC-BY data. They are not converted to MIT. |

Primary corroboration: [Air license at pinned tag](https://github.com/air-verse/air/blob/v1.67.4/LICENSE), [Go LICENSE](https://github.com/golang/go/blob/master/LICENSE), [Sharp installation/licensing](https://sharp.pixelplumbing.com/install/#licensing), and [OFL](https://openfontlicense.org/). Package-level declarations for **this** review come from the installed/locked versions, not a claim about all future upstream versions.

## Codec candidates — licensing only; selection remains T014

| Candidate | License boundary | Adoption requirements |
| --- | --- | --- |
| Go standard JPEG/PNG pipeline plus official x/image WebP decoder | Go-family BSD-style notices; inspect the pinned module and its PATENTS file where present | Keep exact notices. Official WebP decoder does not satisfy launch WebP encoding. Select a maintained encoder separately. |
| govips wrapper + libvips | govips MIT; libvips **LGPL-2.1-or-later**; enabled codec/system dependencies have separate licenses | Permissible candidate for an MIT application subject to component obligations. Prefer an auditable shared-library build and record exact versions, enabled loaders and link strategy. A wrapper's MIT license does not remove native obligations. |
| Native libwebp for WebP encoding | BSD-3-Clause-style COPYING plus separate PATENTS grant | Retain COPYING and patent notices; inspect pinned release and any bundled third-party code. Does not itself solve the entire resize/metadata pipeline. |
| libjpeg-turbo native JPEG | IJG + BSD-style terms; component source also includes zlib/libpng-style terms | Follow the selected release's license roll-up. Preserve notices and include the IJG acknowledgment in distributed product documentation where required; mark source changes. |
| libpng native PNG | PNG Reference Library License v2 for current covered core; older/contrib files can differ | Preserve required notices, identify modifications and inspect exact build components. Do not label it MIT. |

Sources: [govips LICENSE](https://github.com/davidbyttow/govips/blob/master/LICENSE), [libvips project/license](https://www.libvips.org/), [libwebp COPYING](https://github.com/webmproject/libwebp/blob/main/COPYING) and [PATENTS](https://github.com/webmproject/libwebp/blob/main/PATENTS), [libjpeg-turbo licensing roll-up](https://github.com/libjpeg-turbo/libjpeg-turbo/blob/main/LICENSE.md), [libpng LICENSE](https://github.com/pnggroup/libpng/blob/libpng16/LICENSE).

These upstream branch references establish candidate families only; T014 must record pinned versions and inspect their actual license/NOTICE/PATENTS files before adoption. No new codec, Docker image or native library is installed here. `chai2010/webp` is not recommended as a new dependency: its upstream repository currently states it is no longer maintained; maintenance is separate from license permissibility.

## Distribution and hosting rules

For MIT/BSD/ISC components, ship their required notices alongside the relevant source/binaries/browser assets. For Apache components also preserve applicable NOTICE/attribution and modification notices. Do not strip notices while minifying/bundling.

For LGPL native artifacts that are conveyed (including distributed containers), preserve notices/license, provide the required corresponding library source/materials and allow the replacement/relinking/reverse-engineering rights required by the applicable LGPL version. Library modifications remain under their applicable terms. A shared-library build can simplify replacement; it is not by itself complete compliance. Static linkage or prebuilt multi-codec bundles need an artifact-specific assessment. Ordinary network use is different from delivering a container/binary to someone else; verify the actual delivery model and do not assume that 'free service' removes obligations. No AGPL runtime dependency is selected by this review; inspect any future network-copyleft candidate before adoption.

Air is a separate development executable, not a linked runtime dependency. Its tool registration in go.mod does not mean it belongs in an API image. The same distinction applies to MPL tooling such as test/CSS utilities: inspect what is actually delivered instead of applying every development license to Trimora's original source.

## Follow-through in implementation order

- **T014 (codec ADR):** choose/pin codec and native dependencies, list each license/notice, record linkage and required source/replacement approach. Technical performance/cancellation proof is still required; this review does not select libvips.
- **T019/T054 (fixtures):** record authorship/license/provenance of every committed image corpus; no scraped private images.
- **T055 (CI):** regenerate the inventory and inspect newly introduced/missing license metadata as dependencies change. This is review input, not a legal certification or a replacement for source inspection.
- **T061/T063/T068 (release):** derive the exact platform runtime/component graph, package complete third-party license/NOTICE/PATENTS texts and applicable corresponding source/relinking materials, preserve font notices in delivered assets, and verify the final container/browser artifact. Include Go's runtime notice. Check base image/system packages separately.

`THIRD_PARTY_NOTICES.md` is a navigation/obligation summary, **not** a complete redistribution license bundle. The inventory is likewise not a final SBOM. Production artifacts do not yet exist; release-specific checks cannot truthfully be marked complete today.

## Reproduce this review baseline

```sh
python3 scripts/license-inventory.py
```

Run after installing the locked JavaScript dependencies and downloading the declared Go dependencies. The script does not download them; missing local evidence remains explicit. It uses only Python's standard library plus `go env`/`git` metadata. Re-run when lockfiles or Go versions change; review JSON diffs and exact upstream notices, not only heuristic family labels.

T006 is complete when the owner-selected root license, baseline inventory, candidate license boundaries and implementation/release follow-up obligations are recorded. It is **not** the codec-selection task or certification that every future executable/container is compliant.

## Configuration dependency update

The configuration loader now imports `github.com/caarlos0/env/v11` at `v11.4.2` (MIT, verified from the downloaded module LICENSE). Preserve its upstream copyright/license in distributed runtime notices. The refreshed inventory includes 49 declared Go requirements; the original T006 baseline had 48 before this addition. This changes the dependency inventory, not the pending native-codec or release-artifact review requirements.
