import { CheckCircle2, MessageSquare, Video, FileText, LayoutList } from 'lucide-react';

export function HomeShowcase() {
  return (
    <section className="py-24 bg-[var(--surface-0)] border-t border-[var(--border-subtle)] overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-32">
        
        {/* Showcase 1: Course Experience */}
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="w-12 h-12 rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--signal-teal)] mb-6">
              <LayoutList size={24} />
            </div>
            <h3 className="text-3xl font-display font-bold text-[var(--graphite-900)] mb-4 tracking-tight">
              Structured Course Experience
            </h3>
            <p className="text-[var(--graphite-600)] dark:text-[var(--graphite-400)] mb-8 text-lg leading-relaxed text-balance">
              Navigate through modules and lessons with a clear hierarchy. Track your progress automatically as you complete readings, videos, and assignments.
            </p>
            <ul className="space-y-4">
              {[
                'Clear progression paths',
                'Integrated rich media and video',
                'Instant access to related assignments'
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-sm text-[var(--graphite-700)] dark:text-[var(--graphite-300)]">
                  <CheckCircle2 size={18} className="text-[var(--signal-teal)]" />
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>
          </div>
          
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-[var(--surface-1)] to-transparent rounded-3xl transform translate-x-4 translate-y-4 -z-10" />
            <div className="bg-[var(--surface-0)] border border-[var(--border-subtle)] rounded-2xl shadow-xl overflow-hidden">
              <div className="p-4 border-b border-[var(--border-subtle)] bg-[var(--surface-1)]">
                <span className="text-xs font-bold text-[var(--graphite-500)] uppercase tracking-wider">Module 3: React Fundamentals</span>
              </div>
              <div className="p-2 space-y-1 bg-[var(--surface-0)]">
                <div className="p-3 flex items-center justify-between hover:bg-[var(--surface-1)] rounded-lg transition-colors cursor-pointer">
                  <div className="flex items-center gap-3">
                    <Video size={18} className="text-[var(--graphite-400)]" />
                    <span className="text-sm font-medium text-[var(--graphite-900)]">Introduction to Hooks</span>
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--signal-teal)] bg-[var(--signal-teal)]/10 px-2 py-1 rounded">Done</span>
                </div>
                <div className="p-3 flex items-center justify-between bg-[var(--surface-1)] rounded-lg cursor-pointer border border-[var(--border-subtle)]">
                  <div className="flex items-center gap-3">
                    <FileText size={18} className="text-[var(--primary-main)]" />
                    <span className="text-sm font-medium text-[var(--graphite-900)]">State Management Reading</span>
                  </div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--primary-main)] bg-[var(--primary-main)]/10 px-2 py-1 rounded">Active</span>
                </div>
                <div className="p-3 flex items-center justify-between opacity-50 rounded-lg cursor-pointer">
                  <div className="flex items-center gap-3">
                    <FileText size={18} className="text-[var(--graphite-400)]" />
                    <span className="text-sm font-medium text-[var(--graphite-900)]">Hooks Assignment</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Showcase 2: Communication (Reversed) */}
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div className="order-2 lg:order-1 relative">
            <div className="absolute inset-0 bg-gradient-to-tl from-[var(--surface-1)] to-transparent rounded-3xl transform -translate-x-4 translate-y-4 -z-10" />
            <div className="bg-[var(--surface-0)] border border-[var(--border-subtle)] rounded-2xl shadow-xl overflow-hidden">
              <div className="p-4 border-b border-[var(--border-subtle)] bg-[var(--surface-1)] flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[var(--primary-main)] flex items-center justify-center text-white font-bold text-xs">JS</div>
                <div>
                  <div className="text-sm font-bold text-[var(--graphite-900)]">Prof. Smith</div>
                  <div className="text-xs text-[var(--graphite-500)]">Web Development</div>
                </div>
              </div>
              <div className="bg-[var(--surface-0)] p-6 space-y-6">
                <div className="flex gap-3">
                  <div className="bg-[var(--surface-1)] border border-[var(--border-subtle)] p-3 rounded-2xl rounded-tl-none text-sm text-[var(--graphite-800)] dark:text-[var(--graphite-200)] shadow-xs">
                    Please review the updated rubric for the final project. It includes the new AI guidelines we discussed.
                  </div>
                </div>
                <div className="flex gap-3 flex-row-reverse">
                  <div className="bg-[var(--primary-main)] text-white p-3 rounded-2xl rounded-tr-none text-sm shadow-xs">
                    Got it, thanks! Will we still be using the standard submission portal for the prototype?
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <div className="w-12 h-12 rounded-2xl bg-[var(--surface-1)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--primary-main)] mb-6">
              <MessageSquare size={24} />
            </div>
            <h3 className="text-3xl font-display font-bold text-[var(--graphite-900)] mb-4 tracking-tight">
              Integrated Communication
            </h3>
            <p className="text-[var(--graphite-600)] dark:text-[var(--graphite-400)] mb-8 text-lg leading-relaxed text-balance">
              Never miss an update. Communicate directly with instructors and peers without leaving the learning environment.
            </p>
            <ul className="space-y-4">
              {[
                'Direct messaging system',
                'Course-wide announcements',
                'Interactive discussion forums'
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-sm text-[var(--graphite-700)] dark:text-[var(--graphite-300)]">
                  <CheckCircle2 size={18} className="text-[var(--primary-main)]" />
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

      </div>
    </section>
  );
}
