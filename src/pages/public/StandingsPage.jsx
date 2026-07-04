import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Share2 } from 'lucide-react'
import StandingsTable from '../../components/common/StandingsTable'
import LoadingState from '../../components/common/LoadingState'
import ErrorState from '../../components/common/ErrorState'
import EmptyState from '../../components/common/EmptyState'
import { useTeamsQuery, useMatchesQuery } from '../../hooks/useQueries'
import { calculateStandings } from '../../utils/standings'
import { useTranslation } from '../../hooks/useTranslation'
import { haptic } from '../../hooks/useHaptics'

const GROUPS = ['A', 'B', 'C']

export default function StandingsPage() {
  const { t, lang } = useTranslation()
  const [activeGroup, setActiveGroup] = useState('A')
  const { data: teams = [], isLoading: teamsLoading, isError: teamsError, refetch: refetchTeams } = useTeamsQuery()
  const { data: matches = [], isLoading: matchesLoading, isError: matchesError, refetch: refetchMatches } = useMatchesQuery()

  const standings = useMemo(
    () => calculateStandings(teams, matches, activeGroup),
    [teams, matches, activeGroup]
  )

  const isLoading = teamsLoading || matchesLoading
  const isError = teamsError || matchesError

  if (isLoading) return <LoadingState message={t.standings.loading} />
  if (isError) {
    return (
      <div className="px-4 py-6">
        <ErrorState
          message={t.standings.error}
          onRetry={() => {
            refetchTeams()
            refetchMatches()
          }}
        />
      </div>
    )
  }

  const isAr = lang === 'ar'
  const indicatorStyle = isAr
    ? { right: `calc(${GROUPS.indexOf(activeGroup) * 33.333}% + 0.25rem)`, left: 'auto' }
    : { left: `calc(${GROUPS.indexOf(activeGroup) * 33.333}% + 0.25rem)`, right: 'auto' }

  return (
    <div className="px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{t.standings.title}</h1>
        <motion.button
          onClick={async () => {
            haptic.light()
            try {
              await navigator.share({
                title: document.title,
                text: isAr ? 'ترتيب بطولة نخبة النجوم' : 'Nkhbat Alnujoom Standings',
                url: window.location.href,
              })
            } catch {
              try {
                await navigator.clipboard.writeText(window.location.href)
              } catch {}
            }
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.92 }}
          className="px-3 py-2 bg-zinc-800 border border-zinc-700 rounded-xl text-xs font-medium text-zinc-300 hover:bg-zinc-700 transition-all flex items-center gap-1.5 shrink-0"
        >
          <Share2 size={14} />
          {lang === 'ar' ? 'مشاركة' : 'Share'}
        </motion.button>
      </div>

      <div className="flex bg-bg-surface rounded-xl p-1 mb-6 relative z-0">
        {GROUPS.map((group) => (
          <button
            key={group}
            type="button"
            onClick={() => {
              haptic.light()
              setActiveGroup(group)
            }}
            className={`flex-1 py-2 text-sm font-medium z-10 transition-colors ${activeGroup === group ? 'text-black' : 'text-text-secondary hover:text-text-primary'}`}
          >
            {lang === 'ar' ? `المجموعة ${group === 'A' ? 'أ' : group === 'B' ? 'ب' : group === 'C' ? 'ج' : group}` : `Group ${group}`}
          </button>
        ))}
        <div
          className="absolute top-1 bottom-1 bg-accent rounded-lg transition-all duration-300 -z-10"
          style={{
            width: `calc(33.333% - 0.5rem)`,
            ...indicatorStyle,
          }}
        />
      </div>

      {standings.length === 0 ? (
        <EmptyState
          title={t.standings.emptyTitle}
          message={t.standings.emptyMessage}
        />
      ) : (
        <>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            key={activeGroup}
            transition={{ duration: 0.3 }}
          >
            <StandingsTable standings={standings} />
          </motion.div>

          <div className="flex gap-4 text-[10px] text-text-secondary justify-center px-4 mt-4">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-success" />
              {t.standings.directQualify}
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-warning" />
              {t.standings.bestThird}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
