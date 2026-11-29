import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { SafeHtml } from '../../src/components/ui/SafeHtml'

describe('SafeHtml (Security)', () => {
  it('renders safe HTML', () => {
    const { container } = render(<SafeHtml html="<p>Hello <b>World</b></p>" />)
    expect(container.innerHTML).toContain('<p>Hello <b>World</b></p>')
  })

  it('strips dangerous scripts', () => {
    const { container } = render(<SafeHtml html="<p>Hello</p><script>alert(1)</script>" />)
    expect(container.innerHTML).toContain('<p>Hello</p>')
    expect(container.innerHTML).not.toContain('script')
  })

  it('strips inline event handlers', () => {
    const { container } = render(<SafeHtml html="<button onclick='alert(1)'>Click me</button>" />)
    // The button should remain but without the onclick handler
    expect(container.innerHTML).toContain('<button>Click me</button>')
    expect(container.innerHTML).not.toContain('onclick')
  })

  it('removes iframes even when the source is an approved video provider', () => {
    const html = '<p>Lesson notes</p><iframe src="https://player.vimeo.com/video/1234"></iframe>'
    const { container } = render(<SafeHtml html={html} />)

    expect(container.querySelector('iframe')).toBeNull()
    expect(container).toHaveTextContent('Lesson notes')
  })
})
