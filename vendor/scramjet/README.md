# Vendored Scramjet runtime

The proxy browser runs [Scramjet](https://github.com/MercuryWorkshop/scramjet) v2. These files are the browser half; the server half is a Wisp endpoint (see `../../server/README.md`).

| File | Package | Version |
| --- | --- | --- |
| `scramjet.js` | `@mercuryworkshop/scramjet` | `2.0.67-alpha.2` |
| `scramjet.wasm` | `@mercuryworkshop/scramjet` | `2.0.67-alpha.2` |
| `controller.api.js` | `@mercuryworkshop/scramjet-controller` | `0.0.14` |
| `controller.inject.js` | `@mercuryworkshop/scramjet-controller` | `0.0.14` |
| `controller.sw.js` | `@mercuryworkshop/scramjet-controller` | `0.0.14` |
| `scramjet-utils.js` | `@mercuryworkshop/scramjet-utils` | `0.0.3` (patched, see below) |
| `epoxy-client.js` | `@mercuryworkshop/epoxy-transport` | `3.0.1` |

Do not mix these with the v1 packages (`scramjet.all.js`, `bare-mux`, `epoxy-transport` v2). Scramjet 1.x is end-of-life and uses a different API (`$scramjetLoadController`); `latest` on npm still points at 1.1.0, so install the versions above explicitly.

## The utils patch

`scramjet-utils@0.0.3` was published before `scramjet@2.0.67-alpha.2` and `scramjet-controller@0.0.14`. It performs strict equality checks on both versions when a plugin is constructed, so it throws even though the API it uses is unchanged. The vendored copy has exactly two string literals changed:

- `"2.0.67-alpha.1"` → `"2.0.67-alpha.2"`
- `"0.0.13"` → `"0.0.14"`

No code was changed. When a newer `scramjet-utils` is published against these versions, replace the file and drop this note.

## Updating

Download the tarballs from npm and copy the browser bundles:

```sh
npm pack @mercuryworkshop/scramjet@<version> \
         @mercuryworkshop/scramjet-controller@<version> \
         @mercuryworkshop/scramjet-utils@<version> \
         @mercuryworkshop/epoxy-transport@<version>
```

The paths used here are `package/dist/` for every package. Keep the controller and core versions matched: `controller.api.js` asserts the core version at startup. `scramjet.js` must load before `controller.api.js`, and `controller.api.js` before `scramjet-utils.js`.

## Licences

All four packages are **AGPL-3.0-only**:

- `@mercuryworkshop/scramjet` (core and wasm)
- `@mercuryworkshop/scramjet-controller`
- `@mercuryworkshop/scramjet-utils`
- `@mercuryworkshop/epoxy-transport`

This repository is public, so the source for this copy is available at the same URL; if you deploy a modified version, publish your changes under the AGPL as well.
