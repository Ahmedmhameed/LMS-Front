const steps = [
  {
    number: '01',
    title: 'Join or create',
    description: 'Students discover or join courses while teachers easily create and manage their learning spaces.',
  },
  {
    number: '02',
    title: 'Learn & participate',
    description: 'Access structured lessons, complete assignments, take quizzes, and communicate with peers.',
  },
  {
    number: '03',
    title: 'Track progress',
    description: 'Use comprehensive grades, analytics, and activity information to understand learning outcomes.',
  }
];

export function HomeHowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-[var(--surface-0)] border-t border-[var(--border-subtle)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-2xl mx-auto mb-20">
          <h2 className="text-sm font-bold tracking-widest text-[var(--signal-teal)] uppercase mb-3">How it works</h2>
          <h3 className="text-3xl font-display font-bold text-[var(--graphite-900)] tracking-tight">
            Simple steps to better outcomes
          </h3>
        </div>

        <div className="grid md:grid-cols-3 gap-12 lg:gap-24">
          {steps.map((step, index) => (
            <div key={index} className="flex flex-col items-start border-t-2 border-[var(--graphite-200)] dark:border-[var(--graphite-800)] pt-6 hover:border-[var(--signal-teal)] transition-colors">
              <span className="font-mono font-bold text-sm text-[var(--graphite-400)] mb-4">{step.number}</span>
              <h4 className="text-xl font-bold text-[var(--graphite-900)] mb-3">{step.title}</h4>
              <p className="text-[var(--graphite-600)] dark:text-[var(--graphite-400)] text-sm leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
