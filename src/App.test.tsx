import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

// Mock motion/react to prevent animation timing delays in JSDOM tests
vi.mock('motion/react', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

// Mock Recharts since JSDOM does not handle layout sizes for SVG rendering
vi.mock('recharts', () => {
  const DummyChart = ({ children }: any) => <div>{children}</div>;
  return {
    ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
    BarChart: DummyChart,
    Bar: () => <div data-testid="bar-mock" />,
    XAxis: () => null,
    YAxis: () => null,
    CartesianGrid: () => null,
    Tooltip: () => null,
    Legend: () => null,
    PieChart: DummyChart,
    Pie: () => <div data-testid="pie-mock" />,
    Cell: () => null,
  };
});

describe('App Component', () => {
  it('renders application brand logo and title', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /EcoPrint/i })).toBeInTheDocument();
  });

  it('renders primary navigation tabs and allows switching tabs', async () => {
    render(<App />);

    // Get the desktop nav tab list buttons
    const calculatorTabBtn = screen.getByRole('tab', { name: /Emissions Calculator/i });
    expect(calculatorTabBtn).toBeInTheDocument();

    // Click to switch tab to the calculator
    fireEvent.click(calculatorTabBtn);

    // Verify calculator segment has loaded
    expect(screen.getByRole('tab', { name: /Transport/i })).toBeInTheDocument();
  });

  it('renders the overview statistics by default', () => {
    render(<App />);
    
    // Overview statistics should be present (target span selectors strictly to avoid partial matches)
    expect(screen.getByText('Total Carbon Footprint', { selector: 'span' })).toBeInTheDocument();
    expect(screen.getByText('Sustainable Habits', { selector: 'span' })).toBeInTheDocument();
    expect(screen.getByText('Pledged Reductions', { selector: 'span' })).toBeInTheDocument();
  });
});
