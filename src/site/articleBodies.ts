import type { ComponentType } from 'react'
import { ColorPage, MotionPage, ShapePage, ThisSitePage, TypographyPage } from './articles'

/** The pages with a body of their own, by the key the registry gives them. */
export const ARTICLES: Record<string, ComponentType> = {
  color: ColorPage,
  typography: TypographyPage,
  shape: ShapePage,
  motion: MotionPage,
  'this-site': ThisSitePage,
}
