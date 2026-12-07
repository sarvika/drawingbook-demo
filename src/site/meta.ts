// What drawingbook-react publishes about itself (its meta.json): the source of its files, for props, code and tokens,
// and its design docs.
import meta from 'drawingbook-react/meta.json'

export const LIBRARY: { name: string; version: string; sources: Readonly<Record<string, string>>; docs: Readonly<Record<string, string>> } = meta
