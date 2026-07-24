import { createBrowserRouter } from 'react-router-dom';
import { Shell } from '@/components/layout/Shell';
import { AuthGuard } from '@/components/shared/AuthGuard';
import { Login } from '@/features/auth/Login';
import { PosLayout } from '@/features/pos/PosLayout';
import { InventoryLayout } from '@/features/inventory/InventoryLayout';
import { PurchasingLayout } from '@/features/purchasing/PurchasingLayout';
import { CustomersLayout } from '@/features/customers/CustomersLayout';
import { DashboardLayout } from '@/features/dashboard/DashboardLayout';
import { ReportsLayout } from '@/features/reports/ReportsLayout';
import { SettingsLayout } from '@/features/settings/SettingsLayout';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />
  },
  {
    path: '/',
    element: (
      <AuthGuard>
        <Shell />
      </AuthGuard>
    ),
    children: [
      {
        index: true,
        element: <DashboardLayout />
      },
      {
        path: 'pos',
        element: <PosLayout />
      },
      {
        path: 'inventory',
        element: <InventoryLayout />
      },
      {
        path: 'purchasing',
        element: <PurchasingLayout />
      },
      {
        path: 'customers',
        element: <CustomersLayout />
      },
      {
        path: 'reports',
        element: <ReportsLayout />
      },
      {
        path: 'settings',
        element: <SettingsLayout />
      }
    ]
  }
]);
