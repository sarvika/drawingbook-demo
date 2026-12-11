import { ArrowLeft, Check, SearchX } from 'lucide-react'
import type { ReactNode } from 'react'
import { BrandMark, Button, ButtonLink, Card, Column, ErrorState, Field, FramelessShell, Grid, Heading, Input, Select, Stack, Step, Stepper, Surface, Text, TextAnchor, ThemeSwitch, type FramelessWidth, type ShellBackground } from '@sarvika/drawingbook'
import { BRAND } from '../sample'

/** The sample pages shown in FramelessShell, by the `content` of the shell frame. */
export type FramelessContent = 'sign-in' | 'split' | 'sign-up' | 'not-found' | 'onboarding'

/** The link under a sign-in form. */
function SignUpLink() {
  return (
    <Text tone="muted" align="center">
      New to Acme? <TextAnchor href="#sign-up">Create an account</TextAnchor>
    </Text>
  )
}

/** The sign-in form in a card. */
function SignInForm() {
  return (
    <Card>
      <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
        <Field label="Email">
          <Input type="email" autoComplete="email" placeholder="ada@example.com" />
        </Field>
        <Field label="Password">
          <Input type="password" autoComplete="current-password" />
        </Field>
        <Button variant="primary" type="submit">Sign in</Button>
      </form>
    </Card>
  )
}

/** A sign-in page: a heading, the form and a link to sign up. With `logo`, the brand's mark sits above the heading, for a page without the top row. */
function SignInPage({ logo = false }: { logo?: boolean }) {
  return (
    <>
      <Stack gap={1} align="center">
        {logo && <BrandMark name="Acme" className="mb-3 size-10 text-lg" />}
        <Heading level={1} align="center">Sign in to Acme</Heading>
        <Text tone="muted" align="center">Use the email you were invited with.</Text>
      </Stack>
      <SignInForm />
      <SignUpLink />
    </>
  )
}

/**
 * Sign-in beside a panel about the product, at the `narrow` width: a Grid of two columns of 6 from its lg size, one
 * above the other below it. The form comes first, so it is first on a phone.
 */
function SplitSignInPage() {
  return (
    <Grid mode="wide" align="stretch">
      <Column span={6}>
        <Stack gap={6} justify="center" grow>
          <Stack gap={1}>
            <Heading level={1}>Sign in to Acme</Heading>
            <Text tone="muted">Use the email you were invited with.</Text>
          </Stack>
          <SignInForm />
          <SignUpLink />
        </Stack>
      </Column>
      <Column span={6}>
        <Surface tone="accent" padding={8} gap={5} justify="center" grow>
          <Heading level={2} size="xl" tone="accent">Orders, teams and revenue in one place</Heading>
          <Stack gap={3}>
            {['See every order as it comes in', 'Share reports with your team', 'Track revenue against your targets'].map((line) => (
              <Stack key={line} direction="row" gap={2}>
                <Check className="size-4 flex-none" aria-hidden />
                <Text tone="ink-2">{line}</Text>
              </Stack>
            ))}
          </Stack>
        </Surface>
      </Column>
    </Grid>
  )
}

/** Sign-up at the `form` width: the grid there has 4 columns, so the two name fields span 2 each. */
function SignUpPage() {
  return (
    <>
      <Stack gap={1} align="center">
        <Heading level={1} align="center">Create your account</Heading>
        <Text tone="muted" align="center">Free for teams of up to 5 people.</Text>
      </Stack>
      <Card>
        <form onSubmit={(e) => e.preventDefault()}>
          <Grid>
            <Column span={{ sm: 2 }}>
              <Field label="First name"><Input autoComplete="given-name" /></Field>
            </Column>
            <Column span={{ sm: 2 }}>
              <Field label="Last name"><Input autoComplete="family-name" /></Field>
            </Column>
            <Column>
              <Field label="Work email"><Input type="email" autoComplete="email" /></Field>
            </Column>
            <Column>
              <Field label="Password" hint="At least 12 characters."><Input type="password" autoComplete="new-password" /></Field>
            </Column>
            <Column>
              <Button variant="primary" type="submit" className="w-full">Create account</Button>
            </Column>
          </Grid>
        </form>
      </Card>
      <Text tone="muted" align="center">
        Have an account? <TextAnchor href="#sign-in">Sign in</TextAnchor>
      </Text>
    </>
  )
}

/** A page that is not there, for a person who is not signed in: the error and a way back. */
function NotFoundPage() {
  return (
    <ErrorState page code="404" title="Page not found" tone="warn" icon={SearchX} actions={<ButtonLink to="/" icon={ArrowLeft}>Back to the start</ButtonLink>}>
      The link may be old, or the page may have moved.
    </ErrorState>
  )
}

/** The first step of setting up a team, at the `narrow` width from the top: the steps, then the fields in a 12-column grid. */
function OnboardingPage() {
  return (
    <>
      <Stack gap={1}>
        <Text size="sm" tone="subtle">Step 1 of 3</Text>
        <Heading level={1}>Set up your team</Heading>
      </Stack>
      <Stepper activeStep={0} label="Setup">
        <Step step={0} label="Team" />
        <Step step={1} label="People" />
        <Step step={2} label="Billing" />
      </Stepper>
      <Card title="Your team">
        <Grid mode="wide">
          <Column span={{ md: 4, lg: 6 }}>
            <Field label="Team name"><Input placeholder="North" /></Field>
          </Column>
          <Column span={{ md: 4, lg: 6 }}>
            <Field label="Team size">
              <Select placeholder="Choose a size">
                <option value="1">Just me</option>
                <option value="2-10">2 to 10</option>
                <option value="11-50">11 to 50</option>
                <option value="51+">More than 50</option>
              </Select>
            </Field>
          </Column>
          <Column>
            <Field label="What the team works on" optional><Input placeholder="Orders and returns" /></Field>
          </Column>
        </Grid>
      </Card>
      <Stack direction="row" justify="end" gap={2}>
        <Button variant="ghost">Skip for now</Button>
        <Button variant="primary">Continue</Button>
      </Stack>
    </>
  )
}

/** Each sample page with the width and alignment it is shown at. */
const PAGES: Record<FramelessContent, { width: FramelessWidth; align: 'center' | 'top'; Page: (props: { bare: boolean }) => ReactNode }> = {
  'sign-in': { width: 'form', align: 'center', Page: ({ bare }) => <SignInPage logo={bare} /> },
  split: { width: 'narrow', align: 'center', Page: SplitSignInPage },
  'sign-up': { width: 'form', align: 'center', Page: SignUpPage },
  'not-found': { width: 'form', align: 'center', Page: NotFoundPage },
  onboarding: { width: 'narrow', align: 'top', Page: OnboardingPage },
}

/** A sample page in FramelessShell: with the brand, a theme switch and links at the foot, or without them when `bare`. */
export default function FramelessSample({ content, bare, background }: { content: FramelessContent; bare: boolean; background: ShellBackground }) {
  const { width, align, Page } = PAGES[content]
  const corners = bare ? {} : { brand: BRAND, actions: <ThemeSwitch />, footer: <><TextAnchor href="#terms">Terms</TextAnchor><TextAnchor href="#privacy">Privacy</TextAnchor></> }
  return (
    <FramelessShell background={background} width={width} align={align} {...corners}>
      <Page bare={bare} />
    </FramelessShell>
  )
}
