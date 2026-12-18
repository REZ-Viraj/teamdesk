
import PageHeader from '@/components/layout/PageHeader';

export default function UsersPage() {
  return (
    <div>
      <PageHeader
        title="Members"
        description="View and manage your organization members."
      />

      <p className="text-sm text-gray-500">
        Your organization members will appear here.
      </p>
    </div>
  );
}
