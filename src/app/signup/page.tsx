import SignupForm from '@/components/auth/SignupForm';

export default function SignupPage() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12 bg-gray-50">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-brand-700">Habit Tracker</h1>
          <p className="mt-2 text-gray-600">Create an account to get started</p>
        </div>
        <SignupForm />
      </div>
    </main>
  );
}
