
import PageHeader from '@/components/layout/PageHeader';

export default function DashboardPage() {
  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Welcome to your TeamDesk workspace."
      />

      <p className="text-sm text-gray-500">
        Your dashboard overview will appear here.
      </p>
    </div>
  );
}
