import { render, screen } from '@testing-library/react';
import { ReactNode } from 'react';
import { usePage } from '../../hooks/usePage';
import { PublicPage } from '../../types/api';
import ContentPage from './ContentPage';

// Jest 27 cannot load react-router-dom v7: replace the pieces this page uses.
jest.mock('react-router-dom', () => {
  const { createElement } = jest.requireActual('react');
  return {
    useParams: () => ({ slug: 'faq' }),
    Link: ({ to, children, className }: { to: string; children: ReactNode; className?: string }) =>
      createElement('a', { href: to, className }, children),
  };
});
jest.mock('../../hooks/usePage');
jest.mock('../../hooks/useUserAuth', () => ({
  useUserAuth: () => ({ state: { status: 'anonymous' } }),
}));

const pageMock = usePage as jest.MockedFunction<typeof usePage>;

function show(page: PublicPage) {
  pageMock.mockReturnValue({ status: 'ready', page });
  render(<ContentPage />);
}

const subpage: PublicPage = {
  menu_name: 'Frequently asked questions',
  slug: 'faq',
  subjects: [],
  subpages: [],
  parent: { menu_name: 'Rules & FAQ', slug: 'rules' },
};

test('a subpage has a link back to its parent page', () => {
  show(subpage);

  expect(screen.getByRole('link', { name: 'Back to Rules & FAQ' })).toHaveAttribute(
    'href',
    '/rules',
  );
});

test('a core page has no back link', () => {
  show({ ...subpage, parent: null });

  expect(screen.queryByRole('link', { name: /^Back to/ })).not.toBeInTheDocument();
});
