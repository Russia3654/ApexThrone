import { render, screen } from '@testing-library/react';
import { ReactNode } from 'react';
import { usePage } from '../../hooks/usePage';
import { PublicPage } from '../../types/api';
import ContentPage from './ContentPage';

// Jest 27 cannot load react-router-dom v7: replace the pieces this page uses.
let mockSlug = 'faq';
jest.mock('react-router-dom', () => {
  const { createElement } = jest.requireActual('react');
  return {
    useParams: () => ({ slug: mockSlug }),
    Link: ({ to, children, className }: { to: string; children: ReactNode; className?: string }) =>
      createElement('a', { href: to, className }, children),
  };
});
jest.mock('../../hooks/usePage');
jest.mock('../../hooks/useUserAuth', () => ({
  useUserAuth: () => ({ state: { status: 'anonymous' } }),
}));

beforeEach(() => {
  mockSlug = 'faq';
});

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

const questions: PublicPage = {
  menu_name: 'Rules & FAQ',
  slug: 'rules',
  subjects: [
    { id: 1, menu_name: 'How do I register a team?', content: 'Create an account first.' },
    { id: 2, menu_name: 'How many players are in a team?', content: 'Five, or four in Fortnite.' },
  ],
  subpages: [],
  parent: null,
};

test('the rules page shows its subjects as a collapsible FAQ, the first one open', () => {
  mockSlug = 'rules';
  show(questions);

  const items = screen.getAllByRole('group');
  expect(items).toHaveLength(2);
  expect(items[0]).toHaveAttribute('open');
  expect(items[1]).not.toHaveAttribute('open');
});

test('another page shows its subjects as plain sections', () => {
  mockSlug = 'about';
  show({ ...questions, slug: 'about', menu_name: 'About' });

  expect(screen.queryByRole('group')).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'How do I register a team?' })).toBeInTheDocument();
});
