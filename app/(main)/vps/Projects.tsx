import Link from 'next/link'

import { ProjectCard } from '~/app/(main)/vps/ProjectCard'
import { type VpsSection } from '~/app/(main)/vps/vps-metadata'
import { cn } from '~/lib/utils'

export function Projects({ sections }: { sections: VpsSection[] }) {
  if (sections.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-zinc-300 px-5 py-8 text-sm text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
        <p>暂时无法加载机房清单，或后台尚未收录项目。</p>
        <Link
          href="/about#server-selection"
          className="mt-3 inline-flex min-h-11 touch-manipulation items-center gap-1 font-medium text-emerald-700 underline decoration-emerald-700/40 underline-offset-4 transition-colors hover:text-emerald-800 sm:min-h-8 dark:text-emerald-400 dark:decoration-emerald-400/40 dark:hover:text-emerald-300"
        >
          前往关于页查看本站服务器配置
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-12 sm:space-y-16">
      {sections.map((section, sectionIndex) => {
        const headingId = `${section.id}-heading`
        const indexLabel = String(sectionIndex + 1).padStart(2, '0')
        const useTwoColumns =
          section.kind === 'active' || section.items.length <= 2

        return (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={headingId}
            className="scroll-mt-24 sm:scroll-mt-28"
          >
            <header className="mb-5 border-b border-zinc-200/80 pb-3.5 dark:border-zinc-800">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <div className="flex items-baseline gap-2.5">
                  <span
                    aria-hidden="true"
                    className="font-mono text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400"
                  >
                    {indexLabel}
                  </span>
                  <h2
                    id={headingId}
                    className="text-lg font-bold tracking-tight text-balance text-zinc-900 sm:text-xl dark:text-zinc-100"
                  >
                    {section.title}
                  </h2>
                </div>
                <span className="font-mono text-xs tabular-nums text-zinc-600 dark:text-zinc-400">
                  {section.items.length} 项
                </span>
              </div>
              {section.subtitle ? (
                <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-pretty text-zinc-600 dark:text-zinc-400">
                  {section.subtitle}
                </p>
              ) : null}
            </header>

            <ul
              role="list"
              className={cn(
                'grid grid-cols-1 gap-5',
                useTwoColumns ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'
              )}
            >
              {section.items.map((item) => (
                <ProjectCard key={item.project._id} item={item} />
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
