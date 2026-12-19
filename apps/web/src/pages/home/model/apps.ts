// Mock data until apps exist in the backend.

export type AppStatus = 'live' | 'draft' | 'building';

export interface MockApp {
  id: string;
  name: string;
  description: string;
  status: AppStatus;
  updatedAt: Date;
  visitors: number;
}

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000);

export const mockApps: MockApp[] = [
  {
    id: '1',
    name: 'Habit Tracker',
    description: 'Daily habits with streaks and reminders',
    status: 'live',
    updatedAt: hoursAgo(2),
    visitors: 1284,
  },
  {
    id: '2',
    name: 'Team Lunch Poll',
    description: 'Vote on where the team eats this Friday',
    status: 'building',
    updatedAt: hoursAgo(5),
    visitors: 0,
  },
  {
    id: '3',
    name: 'Recipe Box',
    description: 'Save recipes and generate a shopping list',
    status: 'draft',
    updatedAt: hoursAgo(26),
    visitors: 0,
  },
  {
    id: '4',
    name: 'Client Portal',
    description: 'Invoices and project updates for clients',
    status: 'live',
    updatedAt: hoursAgo(72),
    visitors: 342,
  },
];

export const mockStats = [
  { label: 'Apps', value: '4' },
  { label: 'Published', value: '2' },
  { label: 'Visitors this week', value: '1,626' },
];
