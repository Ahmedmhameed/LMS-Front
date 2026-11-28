import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import brand from '../../src/config/brand.json';
import { HomeHeader } from '../../src/components/home/HomeHeader';
import { ThemeContext } from '../../src/context/ThemeContextCore';

it('renders the configured brand name and localized logo in the header', () => {
  render(
    <MemoryRouter>
      <ThemeContext.Provider value={{ theme: 'light', resolvedTheme: 'light', setTheme: vi.fn() }}>
        <HomeHeader />
      </ThemeContext.Provider>
    </MemoryRouter>,
  );

  const header = within(screen.getByRole('banner'));
  const logo = header.getByRole('img', { name: brand.logoAlt.en });
  expect(logo).toHaveAttribute('src', brand.logo);
  const name = logo.parentElement?.nextElementSibling?.textContent;
  expect(name?.replace(/\s+/g, ' ').trim()).toBe(brand.name);
});
