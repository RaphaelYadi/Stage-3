export default function SplashScreen() {
  return (
    <div
      data-testid="splash-screen"
      className="min-h-screen flex flex-col items-center justify-center bg-brand-600"
    >
      <div className="text-center">
        <div className="text-6xl mb-4">🌱</div>
        <h1 className="text-4xl font-bold text-white tracking-tight">Habit Tracker</h1>
        <p className="mt-3 text-brand-100 text-lg">Build streaks. Build habits. Build you.</p>
        <div className="mt-8 flex justify-center">
          <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    </div>
  );
}
