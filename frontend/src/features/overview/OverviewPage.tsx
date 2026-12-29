import { ArrowUpRight, FolderKanban, Lightbulb, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { ideaStatuses, useIdeas } from '@/features/ideas/api'
import { projectStatuses, useProjects } from '@/features/projects/api'
import { Button } from '@/shared/ui/button'
import { CollectionList, CollectionRow } from '@/shared/ui/collection'

type SummaryCardProps = {
  title: string
  to: string
  icon: LucideIcon
  total: number
  totalLabel: string
  metrics: { label: string; value: number }[]
  loading: boolean
  failed: boolean
  retry: () => void
  featured?: boolean
}

function SummaryCard({
  title,
  to,
  icon: Icon,
  total,
  totalLabel,
  metrics,
  loading,
  failed,
  retry,
  featured,
}: SummaryCardProps) {
  return (
    <section
      className={`grid min-w-0 content-start gap-5 rounded-xl border p-5 sm:p-6 ${featured ? 'border-primary-border bg-selected' : 'bg-card'}`}
      aria-label={title}
    >
      <header className='flex min-w-0 items-center justify-between gap-2'>
        <h2 className='flex items-center gap-2.5 font-heading text-base font-semibold'>
          <span
            className={`grid size-8 place-items-center rounded-md border bg-background ${featured ? 'border-primary-border text-primary' : 'text-muted-foreground'}`}
          >
            <Icon aria-hidden='true' size={16} />
          </span>
          {title}
        </h2>
        <Button
          asChild
          variant='ghost'
          className='-mr-2 min-h-11 px-2 text-muted-foreground hover:text-primary'
        >
          <Link to={to} aria-label={`Ver ${title.toLowerCase()}`}>
            <ArrowUpRight aria-hidden='true' size={17} />
          </Link>
        </Button>
      </header>
      {loading ? (
        <p role='status' className='text-sm text-muted-foreground'>
          Carregando…
        </p>
      ) : failed ? (
        <div role='alert' className='grid justify-items-start gap-2'>
          <p className='text-sm'>Não foi possível carregar {title.toLowerCase()}.</p>
          <Button type='button' variant='outline' onClick={retry}>
            Tentar novamente
          </Button>
        </div>
      ) : (
        <>
          <p className='grid gap-1 text-sm text-muted-foreground'>
            <span className='font-heading text-4xl leading-none font-semibold tracking-tight tabular-nums text-foreground'>
              {total}
            </span>
            {totalLabel}
          </p>
          <dl className='grid grid-cols-2 gap-3 border-t pt-4 text-sm'>
            {metrics.map(({ label, value }) => (
              <div key={label} className='grid gap-1'>
                <dt className='text-muted-foreground'>{label}</dt>
                <dd className='font-medium tabular-nums'>{value}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </section>
  )
}

function RecentGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className='grid min-w-0 content-start gap-2'>
      <h3 className='text-sm font-medium text-muted-foreground'>{title}</h3>
      {children}
    </section>
  )
}

export function OverviewPage() {
  const ideas = useIdeas()
  const projects = useProjects()
  const ideaCount = ideas.data?.length ?? 0
  const projectCount = projects.data?.length ?? 0
  const converted = ideas.data?.filter((idea) => idea.status === 'converted').length ?? 0
  const active =
    projects.data?.filter(({ status }) =>
      ['planning', 'specification', 'development'].includes(status),
    ).length ?? 0
  const completed = projects.data?.filter(({ status }) => status === 'completed').length ?? 0

  return (
    <div className='grid gap-5'>
      <h1 className='font-heading text-3xl font-semibold tracking-tight'>Visão geral</h1>
      <div className='grid gap-4 lg:grid-cols-2'>
        <SummaryCard
          title='Ideias'
          to='/ideas'
          icon={Lightbulb}
          total={ideaCount}
          totalLabel='Ideias não arquivadas'
          metrics={[
            { label: 'Em aberto', value: ideaCount - converted },
            { label: 'Convertidas', value: converted },
          ]}
          loading={ideas.isPending}
          failed={ideas.isError}
          retry={() => {
            void ideas.refetch()
          }}
          featured
        />
        <SummaryCard
          title='Projetos'
          to='/projects'
          icon={FolderKanban}
          total={projectCount}
          totalLabel='Projetos não arquivados'
          metrics={[
            { label: 'Ativos', value: active },
            { label: 'Concluídos', value: completed },
          ]}
          loading={projects.isPending}
          failed={projects.isError}
          retry={() => {
            void projects.refetch()
          }}
        />
      </div>
      <section
        className='grid gap-4 rounded-xl border bg-card p-5 sm:p-6'
        aria-labelledby='recent-heading'
      >
        <h2 id='recent-heading' className='font-heading text-lg font-semibold tracking-tight'>
          Atualizados recentemente
        </h2>
        <div className='grid gap-5 xl:grid-cols-2'>
          <RecentGroup title='Ideias'>
            {ideas.data?.length ? (
              <CollectionList>
                {ideas.data.slice(0, 3).map((idea) => (
                  <CollectionRow
                    key={idea.id}
                    icon={Lightbulb}
                    to={`/ideas/${idea.id}`}
                    title={idea.title}
                    status={ideaStatuses[idea.status]}
                  />
                ))}
              </CollectionList>
            ) : (
              <p className='text-sm text-muted-foreground'>
                {ideas.isPending
                  ? 'Carregando…'
                  : ideas.isError
                    ? 'Indisponíveis.'
                    : 'Nenhuma ideia recente.'}
              </p>
            )}
          </RecentGroup>
          <RecentGroup title='Projetos'>
            {projects.data?.length ? (
              <CollectionList>
                {projects.data.slice(0, 3).map((project) => (
                  <CollectionRow
                    key={project.slug}
                    icon={FolderKanban}
                    to={`/projects/${project.slug}/overview`}
                    title={project.name}
                    status={projectStatuses[project.status]}
                  />
                ))}
              </CollectionList>
            ) : (
              <p className='text-sm text-muted-foreground'>
                {projects.isPending
                  ? 'Carregando…'
                  : projects.isError
                    ? 'Indisponíveis.'
                    : 'Nenhum projeto recente.'}
              </p>
            )}
          </RecentGroup>
        </div>
      </section>
    </div>
  )
}
