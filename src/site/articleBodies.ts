import type { ComponentType } from 'react'
import { ColorPage, IconsPage, MotionPage, ShapePage, ThisSitePage, TypographyPage } from './articles'

/** The pages with a body of their own, by the key the registry gives them. */
export const ARTICLES: Record<string, ComponentType> = {
  color: ColorPage,
  typography: TypographyPage,
  shape: ShapePage,
  icons: IconsPage,
  motion: MotionPage,
  'this-site': ThisSitePage,
}
