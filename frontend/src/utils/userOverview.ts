import { MyTeam } from '../types/teams';
import { MyRegistration, TournamentSummary } from '../types/tournaments';

export type OnboardingStep = { label: string; done: boolean };

// The "Getting started" checklist. The account exists if you can see it.
export function onboardingSteps(
  teams: MyTeam[],
  registrations: MyRegistration[],
): OnboardingStep[] {
  return [
    { label: 'Account created', done: true },
    { label: 'Team created', done: teams.length > 0 },
    { label: 'Team approved', done: teams.some((team) => team.status === 'approved') },
    { label: 'Registered for a tournament', done: registrations.length > 0 },
  ];
}

export function progressPercent(steps: OnboardingStep[]): number {
  return Math.round((steps.filter((step) => step.done).length / steps.length) * 100);
}

// "YYYY-MM-DD" of today in local time, to compare with start dates as plain text.
function today(now: Date): string {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

// The registration that starts soonest, today included; null when none is ahead.
export function nextRegistration(
  registrations: MyRegistration[],
  now: Date = new Date(),
): MyRegistration | null {
  const limit = today(now);
  const ahead = registrations
    .filter((row) => row.start_date >= limit)
    .sort((a, b) => a.start_date.localeCompare(b.start_date));
  return ahead[0] ?? null;
}

export type OpenTournament = { tournament: TournamentSummary; teams: MyTeam[] };

// Upcoming tournaments one of my teams could still enter: I am the captain of an approved team
// of the same game, the team is not registered yet, and the tournament has a free place.
export function openForMyTeams(
  tournaments: TournamentSummary[],
  teams: MyTeam[],
  registrations: MyRegistration[],
): OpenTournament[] {
  const result: OpenTournament[] = [];
  for (const tournament of tournaments) {
    if (tournament.registered_count >= tournament.max_teams) continue;
    const candidates = teams.filter(
      (team) =>
        team.role === 'captain' &&
        team.status === 'approved' &&
        team.game_name === tournament.game_name &&
        !registrations.some(
          (row) => row.tournament_id === tournament.id && row.team_id === team.id,
        ),
    );
    if (candidates.length > 0) result.push({ tournament, teams: candidates });
  }
  return result;
}
