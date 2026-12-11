import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ColorCode, ColorText } from './ColorCode'
import { CodeBlock } from '@sarvika/drawingbook'
import { Markdown } from './markdown'
import { splitColors } from './colors'

describe('splitColors', () => {
  it('finds hex codes and color functions, and keeps the text between them', () => {
    expect(splitColors('0 0 0 1px rgba(22, 22, 29, .08), 0 6px #6040E0 and rgb(255 255 255 / 0.7)')).toEqual([
      { text: '0 0 0 1px ', color: false },
      { text: 'rgba(22, 22, 29, .08)', color: true },
      { text: ', 0 6px ', color: false },
      { text: '#6040E0', color: true },
      { text: ' and ', color: false },
      { text: 'rgb(255 255 255 / 0.7)', color: true },
    ])
  })

  it('leaves text that is not a color', () => {
    expect(splitColors('--color-ink: var(--x); #12345 #GGG').every((r) => !r.color)).toBe(true)
  })
})

describe('ColorCode', () => {
  const writeText = vi.fn<(text: string) => Promise<void>>()
  beforeEach(() => {
    writeText.mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
  })
  afterEach(() => vi.useRealTimers())

  it('shows a square of the color and copies the code on click', async () => {
    vi.useFakeTimers()
    const { container } = render(<ColorCode value="#6040E0" />)

    expect((container.querySelector('[aria-hidden]') as HTMLElement).style.background).toContain('rgb(96, 64, 224)')
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Copy #6040E0' })))

    expect(writeText).toHaveBeenCalledWith('#6040E0')
    expect(screen.getByRole('button', { name: 'Copied #6040E0' })).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(1500))
    expect(screen.getByRole('button', { name: 'Copy #6040E0' })).toBeInTheDocument()
  })

  it('makes each color in a text a button of its own', () => {
    render(<ColorText text="0 1px 2px rgb(0 0 0 / .4), 0 0 0 1px #FFFFFF" />)

    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['rgb(0 0 0 / .4)', '#FFFFFF'])
  })

  it('leaves the colors in highlighted and plain code blocks as written', () => {
    const { container, rerender } = render(<CodeBlock language="ts">{"setAttribute('content', '#131316')"}</CodeBlock>)

    expect(container.querySelector('pre')?.textContent).toBe("setAttribute('content', '#131316')")
    expect(screen.queryByRole('button', { name: /#/ })).toBeNull()

    rerender(<CodeBlock>{'background: #18181B'}</CodeBlock>)
    expect(screen.queryByRole('button', { name: /#/ })).toBeNull()
  })

  it('marks colors in inline code and tables of the docs', () => {
    render(<Markdown source={['| Part | Light |', '|---|---|', '| Canvas | `#F1F1F2` |', '', 'Text `#ECECEF` on cards.'].join('\n')} />)

    expect(screen.getByRole('button', { name: 'Copy #F1F1F2' })).toBeInTheDocument()
    // In running text a color keeps the inline code's look: the button sits inside the code, not as a table chip
    expect(screen.getByRole('button', { name: 'Copy #ECECEF' }).parentElement?.tagName).toBe('CODE')
  })
})

describe('Markdown', () => {
  it('reads a code fence indented under a list item as code', () => {
    const { container } = render(<Markdown source={['- A script sets the theme:', '', '  ```html', '  <meta name="theme-color" content="#F1F1F2">', '  ```', '', '- Next'].join('\n')} />)

    const block = container.querySelector('pre')!
    expect(block).toHaveAttribute('data-language', 'html')
    expect(block.textContent).toBe('<meta name="theme-color" content="#F1F1F2">')
    expect(container.querySelectorAll('li')).toHaveLength(2)
  })
})
