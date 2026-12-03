import { useEffect } from 'react';
import { TopDemoBar } from './components/layout/TopDemoBar';
import { DesktopShell } from './components/layout/DesktopShell';
import { MobileFrame } from './components/layout/MobileFrame';
import { useDemo } from './context/DemoContext';
import { NAV, type ViewKey } from './lib/roles';
import type { Role } from './types';
import { ExecutiveDashboard } from './views/executive/ExecutiveDashboard';
import { ClientsContractsView } from './views/operations/ClientsContractsView';
import { MonthlyPlannerView } from './views/operations/MonthlyPlannerView';
import { OpsControlPanel } from './views/operations/OpsControlPanel';
import { SupervisorDashboard } from './views/supervisor/SupervisorDashboard';
import { AttendanceSummary } from './views/supervisor/AttendanceSummary';
import { AuxiliarMobileApp } from './views/mobile-aux/AuxiliarMobileApp';
import { ClientPortalApp } from './views/client-portal/ClientPortalApp';
import { TicketsDeskView } from './views/tickets/TicketsDeskView';
import { CrmPipelineView } from './views/crm/CrmPipelineView';
import { CrmDirectoryView } from './views/crm/CrmDirectoryView';
import { CrmProformasView } from './views/crm/CrmProformasView';
import { CrmDashboardView } from './views/crm/CrmDashboardView';
import { AutomationTimeline } from './views/crm/AutomationTimeline';
import { HrPayrollView } from './views/p2-modules/HrPayrollView';
import { InventoryProcurementView } from './views/p2-modules/InventoryProcurementView';
import { FinanceBillingView } from './views/p2-modules/FinanceBillingView';

const DEFAULT_VIEW: Record<Exclude<Role, 'auxiliar' | 'cliente'>, ViewKey> = {
  gerencia: 'dashboard',
  operaciones: 'ops',
  supervisor: 'supervisor',
  comercial: 'directory',
  p2: 'hr',
};

export default function App() {
  const { role, resetToken, view, setView } = useDemo();

  useEffect(() => {
    if (resetToken > 0) setView('dashboard');
  }, [resetToken, setView]);

  useEffect(() => {
    if (role === 'auxiliar' || role === 'cliente') return;
    const allowed = NAV[role].map((item) => item.key);
    if (!allowed.includes(view)) setView(DEFAULT_VIEW[role]);
  }, [role, view, setView]);

  const renderView = () => {
    switch (view) {
      case 'dashboard': return <ExecutiveDashboard />;
      case 'clients': return <ClientsContractsView />;
      case 'planner': return <MonthlyPlannerView />;
      case 'ops': return <OpsControlPanel />;
      case 'supervisor': return <SupervisorDashboard />;
      case 'attendance': return <AttendanceSummary />;
      case 'tickets': return <TicketsDeskView />;
      case 'directory': return <CrmDirectoryView />;
      case 'crm': return <CrmPipelineView />;
      case 'proformas': return <CrmProformasView />;
      case 'crm-dashboard': return <CrmDashboardView />;
      case 'automation': return <AutomationTimeline />;
      case 'hr': return <HrPayrollView />;
      case 'inventory': return <InventoryProcurementView />;
      case 'finance': return <FinanceBillingView />;
      default: return <ExecutiveDashboard />;
    }
  };

  return (
    <div className="min-h-screen">
      <TopDemoBar />
      {role === 'auxiliar' ? (
        <MobileFrame role="auxiliar"><AuxiliarMobileApp /></MobileFrame>
      ) : role === 'cliente' ? (
        <MobileFrame role="cliente"><ClientPortalApp /></MobileFrame>
      ) : (
        <DesktopShell role={role} view={view} onNavigate={setView}>{renderView()}</DesktopShell>
      )}
    </div>
  );
}
