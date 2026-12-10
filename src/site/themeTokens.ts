import { parseDarkValues, parseTokens, type Token } from '../tokens'
import { LIBRARY } from './meta'

const css = LIBRARY.sources['styles/tokens.css'] ?? ''

/** The tokens of @sarvika/drawingbook (styles/tokens.css), and the values the dark theme gives them. */
export const TOKENS = parseTokens(css)
export const DARK = parseDarkValues(css)

/** A token's value in each theme: the dark one is the light one when the dark theme does not change it. */
export const themeValues = (t: Token) => ({ light: t.value, dark: DARK.get(t.name) ?? t.value })
