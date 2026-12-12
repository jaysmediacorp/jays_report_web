import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { KpiCard } from './kpi-card';

describe('KpiCard', () => {
    it('shows primary metric and details in given order', () => {
        render(<KpiCard title="名單廣告" metrics={{ spend: 152957, ctr: 0.0114, fb_leads: 70, fb_cpl: 2185.1 }} primary="spend" details={['fb_leads', 'fb_cpl']} />);

        expect(screen.getByText('名單廣告')).toBeInTheDocument();
        expect(screen.getByTestId('kpi-primary')).toHaveTextContent('$152,957');
        const labels = screen.getAllByRole('term').map((el) => el.textContent);
        expect(labels).toEqual(['FB 名單', 'FB CPL']);
        expect(screen.getByText('$2,185')).toBeInTheDocument();
    });

    it('shows dash for null ratio', () => {
        render(<KpiCard title="觸及廣告" metrics={{ spend: 100, fb_cpl: null }} primary="spend" details={['fb_cpl']} />);

        expect(screen.getByText('—')).toBeInTheDocument();
    });
});
