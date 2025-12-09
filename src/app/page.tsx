export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-6xl">
          WOD + Nutrition Tracker
        </h1>
        <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-300">
          Track your CrossFit workouts, nutrition, and recovery in one place.
        </p>
        <div className="mt-10 flex items-center justify-center gap-x-6">
          <a
            href="/workouts"
            className="rounded-md bg-brand-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          >
            Log Workout
          </a>
          <a
            href="/nutrition"
            className="text-sm font-semibold leading-6 text-gray-900 dark:text-white"
          >
            Track Nutrition <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </main>
  )
}
