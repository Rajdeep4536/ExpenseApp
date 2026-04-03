/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

jest.mock('../src/navigation/RootNavigator', () => {
  const MockReact = require('react');
  const { Text } = require('react-native');

  return {
    RootNavigator: () => MockReact.createElement(Text, null, 'ExpenseApp'),
  };
});

import App from '../App';

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
