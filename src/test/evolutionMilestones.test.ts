import { describe, it, expect } from 'vitest';

interface LearningRecord {
  id: string;
  subject_code: string;
  notebook_id: string;
  accuracy_percentage: number;
  created_at: string;
}

interface EvolutionState {
  study_start_date: string;
  unlocked_subjects_count: number;
  unlocked_notebooks_per_subject: Record<string, number>;
  last_initial_check?: string;
  last_biweekly_check?: string;
  last_monthly_check?: string;
  notifications: Array<{ id: string; type: string; title: string }>;
}

const catalogSubjects = [
  { code: 'LP', name: 'Língua Portuguesa' },
  { code: 'DA', name: 'Direito Administrativo' },
  { code: 'DC', name: 'Direito Constitucional' },
  { code: 'DP', name: 'Direito Penal' },
  { code: 'RL', name: 'Raciocínio Lógico' },
];

function simulateCheckEvolutionMilestones({
  daysElapsed,
  learningRecords,
  evolutionState,
}: {
  daysElapsed: number;
  learningRecords: LearningRecord[];
  evolutionState: EvolutionState;
}) {
  const startDate = new Date(Date.now() - daysElapsed * 24 * 3600 * 1000);
  const now = new Date();

  const getLatestCumulativeStats = (records: LearningRecord[]) => {
    const latestBySubjectAndNotebook = new Map<string, Map<string, LearningRecord>>();
    const sorted = [...records].sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );

    sorted.forEach((rec) => {
      const sCode = rec.subject_code.toUpperCase();
      if (!latestBySubjectAndNotebook.has(sCode)) {
        latestBySubjectAndNotebook.set(sCode, new Map());
      }
      latestBySubjectAndNotebook.get(sCode)!.set(rec.notebook_id, rec);
    });

    const subjectAverages = new Map<string, number>();
    latestBySubjectAndNotebook.forEach((notebooksMap, sCode) => {
      const latestAccuracies = Array.from(notebooksMap.values()).map((r) => r.accuracy_percentage);
      if (latestAccuracies.length > 0) {
        const avg = latestAccuracies.reduce((sum, acc) => sum + acc, 0) / latestAccuracies.length;
        subjectAverages.set(sCode, avg);
      }
    });

    const allSubAvgs = Array.from(subjectAverages.values());
    const globalAvg =
      allSubAvgs.length > 0 ? allSubAvgs.reduce((sum, a) => sum + a, 0) / allSubAvgs.length : 0;

    return { subjectAverages, globalAvg };
  };

  const effectiveStartDate = startDate;
  let evaluatedInitial = false;
  let evaluatedBiweekly = false;
  let evaluatedMonthly = false;

  let newUnlockedSubs = evolutionState.unlocked_subjects_count || 3;
  const newUnlockedNbs = { ...evolutionState.unlocked_notebooks_per_subject };
  const newNotifications = [...evolutionState.notifications];

  // 1. MARCO INICIAL (7 DIAS)
  const isInitialDue = daysElapsed >= 7 && !evolutionState.last_initial_check;
  if (isInitialDue) {
    const sevenDaysMs = 7.5 * 24 * 3600 * 1000;
    const initialRecords = learningRecords.filter((r) => {
      const recDate = new Date(r.created_at).getTime();
      return recDate - effectiveStartDate.getTime() <= sevenDaysMs;
    });

    if (initialRecords.length > 0) {
      evaluatedInitial = true;
      const stats7d = getLatestCumulativeStats(initialRecords);
      const globalAvg = stats7d.globalAvg;

      if (stats7d.subjectAverages.size > 0) {
        let targetSubs = 3;
        if (globalAvg > 90) targetSubs = 6;
        else if (globalAvg >= 80) targetSubs = 5;
        else if (globalAvg >= 70) targetSubs = 4;
        else targetSubs = 3;

        newUnlockedSubs = Math.max(newUnlockedSubs, targetSubs);

        catalogSubjects.forEach((sub) => {
          const subAvg = stats7d.subjectAverages.get(sub.code.toUpperCase());
          if (subAvg !== undefined) {
            const currentCap = newUnlockedNbs[sub.code] || 5;
            let bonus = 0;
            if (subAvg > 90) bonus = 10;
            else if (subAvg >= 80) bonus = 5;

            if (bonus > 0) {
              newUnlockedNbs[sub.code] = Math.min(30, currentCap + bonus);
            }
          }
        });

        newNotifications.unshift({
          id: `notif-initial-7d-${Date.now()}`,
          type: 'inicial_7d',
          title: 'Marco Inicial (7 Dias) Concluído!',
        });
      }
    }
  }

  // 2. MARCO QUINZENAL (15 DIAS APÓS ÚLTIMA ANÁLISE)
  const lastBiweeklyRef = evolutionState.last_biweekly_check
    ? new Date(evolutionState.last_biweekly_check)
    : evolutionState.last_initial_check
    ? new Date(evolutionState.last_initial_check)
    : null;

  const isBiweeklyDue =
    Boolean(lastBiweeklyRef) &&
    now.getTime() - lastBiweeklyRef!.getTime() >= 14 * 24 * 3600 * 1000;

  if (isBiweeklyDue) {
    const windowStart = lastBiweeklyRef!.getTime();
    const biweeklyRecords = learningRecords.filter(
      (r) => new Date(r.created_at).getTime() >= windowStart
    );

    if (biweeklyRecords.length > 0) {
      evaluatedBiweekly = true;
      const stats15d = getLatestCumulativeStats(biweeklyRecords);

      catalogSubjects.forEach((sub) => {
        const avgAcc = stats15d.subjectAverages.get(sub.code.toUpperCase());
        if (avgAcc !== undefined) {
          const currentNbCap = newUnlockedNbs[sub.code] || 5;
          let addNbs = 0;
          if (avgAcc > 90) addNbs = 10;
          else if (avgAcc >= 80) addNbs = 5;

          if (addNbs > 0 && currentNbCap < 30) {
            newUnlockedNbs[sub.code] = Math.min(30, currentNbCap + addNbs);
            newNotifications.unshift({
              id: `notif-biweekly-${sub.code}-${Date.now()}`,
              type: 'quinzenal_cadernos',
              title: `Avaliação Quinzenal em ${sub.name}`,
            });
          }
        }
      });
    }
  }

  // 3. MARCO MENSAL (30 DIAS)
  const lastMonthlyRef = evolutionState.last_monthly_check
    ? new Date(evolutionState.last_monthly_check)
    : evolutionState.last_biweekly_check
    ? new Date(evolutionState.last_biweekly_check)
    : null;

  const isMonthlyDue =
    daysElapsed >= 30 &&
    (!evolutionState.last_monthly_check ||
      (lastMonthlyRef && now.getTime() - lastMonthlyRef.getTime() >= 28 * 24 * 3600 * 1000));

  if (isMonthlyDue) {
    const monthStart = now.getTime() - 30 * 24 * 3600 * 1000;
    const monthlyRecs = learningRecords.filter(
      (r) => new Date(r.created_at).getTime() >= monthStart
    );

    if (monthlyRecs.length > 0) {
      evaluatedMonthly = true;
      const stats30d = getLatestCumulativeStats(monthlyRecs);
      const globalAvg = stats30d.globalAvg;

      let addedSubs = 0;
      if (globalAvg >= 80 && newUnlockedSubs < 6) {
        addedSubs += 1;
      }

      const hasReached30Limit = Object.values(newUnlockedNbs).some((cap) => cap >= 30);
      if (hasReached30Limit && addedSubs < 2 && newUnlockedSubs + addedSubs < 6) {
        addedSubs += 1;
      }

      if (addedSubs > 0) {
        newUnlockedSubs = Math.min(6, newUnlockedSubs + addedSubs);
        newNotifications.unshift({
          id: `notif-monthly-${Date.now()}`,
          type: 'mensal_materias',
          title: 'Avaliação Mensal: Novas Matérias Desbloqueadas',
        });
      }
    }
  }

  return {
    unlocked_subjects_count: newUnlockedSubs,
    unlocked_notebooks_per_subject: newUnlockedNbs,
    last_initial_check: evaluatedInitial ? now.toISOString() : evolutionState.last_initial_check,
    last_biweekly_check: evaluatedBiweekly ? now.toISOString() : evolutionState.last_biweekly_check,
    last_monthly_check: evaluatedMonthly ? now.toISOString() : evolutionState.last_monthly_check,
    notifications: newNotifications,
  };
}

describe('Continuous Cycle Method - Evolution Milestones (7d, 15d, 30d)', () => {
  it('does NOT consume the 7-day milestone if student has 0 learning records', () => {
    const result = simulateCheckEvolutionMilestones({
      daysElapsed: 8,
      learningRecords: [],
      evolutionState: {
        study_start_date: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString(),
        unlocked_subjects_count: 3,
        unlocked_notebooks_per_subject: { LP: 5, DA: 5, DC: 5 },
        notifications: [],
      },
    });

    expect(result.last_initial_check).toBeUndefined();
    expect(result.unlocked_subjects_count).toBe(3);
    expect(result.unlocked_notebooks_per_subject.LP).toBe(5);
  });

  it('correctly expands to 5 subjects and grants +5 notebooks at 7 days for 85% accuracy', () => {
    const result = simulateCheckEvolutionMilestones({
      daysElapsed: 7,
      learningRecords: [
        {
          id: '1',
          subject_code: 'LP',
          notebook_id: 'nb-1',
          accuracy_percentage: 85,
          created_at: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
        },
        {
          id: '2',
          subject_code: 'DA',
          notebook_id: 'nb-10',
          accuracy_percentage: 85,
          created_at: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
        },
      ],
      evolutionState: {
        study_start_date: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(),
        unlocked_subjects_count: 3,
        unlocked_notebooks_per_subject: { LP: 5, DA: 5, DC: 5 },
        notifications: [],
      },
    });

    expect(result.last_initial_check).toBeDefined();
    expect(result.unlocked_subjects_count).toBe(5);
    expect(result.unlocked_notebooks_per_subject.LP).toBe(10);
    expect(result.unlocked_notebooks_per_subject.DA).toBe(10);
    expect(result.unlocked_notebooks_per_subject.DC).toBe(5);
  });

  it('correctly expands to 6 subjects and grants +10 notebooks at 7 days for >90% accuracy', () => {
    const result = simulateCheckEvolutionMilestones({
      daysElapsed: 7,
      learningRecords: [
        {
          id: '1',
          subject_code: 'LP',
          notebook_id: 'nb-1',
          accuracy_percentage: 95,
          created_at: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
        },
      ],
      evolutionState: {
        study_start_date: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(),
        unlocked_subjects_count: 3,
        unlocked_notebooks_per_subject: { LP: 5, DA: 5, DC: 5 },
        notifications: [],
      },
    });

    expect(result.unlocked_subjects_count).toBe(6);
    expect(result.unlocked_notebooks_per_subject.LP).toBe(15);
  });

  it('adds notebooks only (not subjects) at the 15-day biweekly review', () => {
    const lastInitialCheck = new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString();
    const result = simulateCheckEvolutionMilestones({
      daysElapsed: 22,
      learningRecords: [
        {
          id: 'rec-1',
          subject_code: 'LP',
          notebook_id: 'nb-2',
          accuracy_percentage: 92,
          created_at: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
        },
      ],
      evolutionState: {
        study_start_date: new Date(Date.now() - 22 * 24 * 3600 * 1000).toISOString(),
        unlocked_subjects_count: 5,
        unlocked_notebooks_per_subject: { LP: 10, DA: 10, DC: 5 },
        last_initial_check: lastInitialCheck,
        notifications: [],
      },
    });

    expect(result.last_biweekly_check).toBeDefined();
    expect(result.unlocked_subjects_count).toBe(5); // Subjects count unchanged
    expect(result.unlocked_notebooks_per_subject.LP).toBe(20); // +10 notebooks
  });

  it('adds +1 subject at 30 days if global average >= 80%', () => {
    const result = simulateCheckEvolutionMilestones({
      daysElapsed: 31,
      learningRecords: [
        {
          id: 'rec-1',
          subject_code: 'LP',
          notebook_id: 'nb-3',
          accuracy_percentage: 84,
          created_at: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
        },
      ],
      evolutionState: {
        study_start_date: new Date(Date.now() - 31 * 24 * 3600 * 1000).toISOString(),
        unlocked_subjects_count: 4,
        unlocked_notebooks_per_subject: { LP: 20, DA: 15, DC: 10 },
        last_initial_check: new Date(Date.now() - 24 * 24 * 3600 * 1000).toISOString(),
        last_biweekly_check: new Date(Date.now() - 9 * 24 * 3600 * 1000).toISOString(),
        notifications: [],
      },
    });

    expect(result.last_monthly_check).toBeDefined();
    expect(result.unlocked_subjects_count).toBe(5); // +1 subject
  });
});
