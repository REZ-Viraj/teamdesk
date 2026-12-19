import { RegisterForm } from '@/features/auth/components/RegisterForm';

export default function RegisterPage() {
  return (
    <section>
      <div className="mb-6">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
          Create your account
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Get started with your team on TeamDesk.
        </p>
      </div>

      <RegisterForm />
    </section>
  );
}
