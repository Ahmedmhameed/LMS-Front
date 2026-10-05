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

  it('allows iframes only when explicitly requested', () => {
    const embed = '<iframe src="https://example.com"></iframe>'
    const { container, rerender } = render(<SafeHtml html={embed} allowIframe={false} />)
    
    // iframe stripped by default
    expect(container.innerHTML).not.toContain('iframe')
    
    rerender(<SafeHtml html={embed} allowIframe={true} />)
    
    // iframe allowed when explicitly enabled
    expect(container.innerHTML).toContain('iframe')
  })
})
