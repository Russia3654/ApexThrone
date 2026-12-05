import { render } from '@testing-library/react';
import Ticker from './Ticker';

test('renders nothing without game names', () => {
  const { container } = render(<Ticker names={[]} />);

  expect(container).toBeEmptyDOMElement();
});

test('repeats the names so the strip can loop', () => {
  const { container } = render(<Ticker names={['Valorant', 'Dota 2']} />);

  expect(container).toHaveTextContent('ValorantDota 2ValorantDota 2ValorantDota 2ValorantDota 2');
});
