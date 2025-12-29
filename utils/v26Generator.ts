
import { RoutineSlot, User, StudyRoutine } from '../types';
import { getMonthlySyllabus } from './syllabusGenerator';
import { SRS_INTERVALS } from './v26SRS';

const CORE_HOURS_START = 9; // 9 AM
const CORE_HOURS_END = 14; // 2 PM

/**
 * GENERATE DAILY ROUTINE (V26 ULTRA HYBRID)
 */
export const generateV26DailyRoutine = (user: User): RoutineSlot[] => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const dayIndex = today.getDay(); // 0 = Sun

    // 1. Sunday Catch-Up Rule
    if (dayIndex === 0) {
        const missed = user.studyRoutine?.missedSlots || [];
        // Only return non-completed missed slots
        return missed.map(s => ({ 
            ...s, 
            id: `catchup-${s.id}-${Date.now()}`, 
            activityType: 'CATCH_UP',
            startTime: '08:00' // Default start for Sunday
        }));
    }

    // 2. Fetch Syllabus for Today
    const currentMonthSyllabus = getMonthlySyllabus(user.classLevel || '10', user.stream || null);
    
    // Core Subjects
    const mathSub = currentMonthSyllabus.subjects.find(s => s.subjectName.toLowerCase().includes('math')) || currentMonthSyllabus.subjects[0];
    const sciSub = currentMonthSyllabus.subjects.find(s => s.subjectName.toLowerCase().includes('science')) || currentMonthSyllabus.subjects[1];
    
    // Hybrid Logic: T-2 Day Lookback
    const twoDaysAgo = new Date(today);
    twoDaysAgo.setDate(today.getDate() - 2);
    // In a real DB app, we would fetch what was studied on 'twoDaysAgoStr'.
    // Here we simulate it by picking the 'previous' chapter or a random revision topic.
    // For MVP: We just label it as "Revision of T-2 Topic".

    // V26 Structure
    // Slot 1: Study New (Math)
    // Slot 2: Study New (Science)
    // Slot 3: MCQ & Analysis (Hybrid Review of T-2)
    // Slot 4: SRS Revision (From Queue)

    const baseSlots: RoutineSlot[] = [
        { 
            id: `slot-1-${todayStr}`, 
            startTime: '06:00', 
            durationMinutes: 60, 
            subjectId: mathSub?.subjectId || 'math', 
            topic: `New Topic: ${mathSub?.chapters[0]}`, 
            activityType: 'LEARN', 
            isCompleted: false 
        },
        { 
            id: `slot-2-${todayStr}`, 
            startTime: '16:00', 
            durationMinutes: 60, 
            subjectId: sciSub?.subjectId || 'science', 
            topic: `New Topic: ${sciSub?.chapters[0]}`, 
            activityType: 'LEARN', 
            isCompleted: false 
        },
        { 
            id: `slot-3-${todayStr}`, 
            startTime: '19:00', 
            durationMinutes: 45, 
            subjectId: 'hybrid_review', 
            topic: 'Hybrid Review (Topic from 2 Days Ago)', 
            activityType: 'PRACTICE', 
            isCompleted: false,
            isHybridReview: true,
            linkedTopicDate: twoDaysAgo.toISOString().split('T')[0]
        },
        { 
            id: `slot-4-${todayStr}`, 
            startTime: '21:00', 
            durationMinutes: 30, 
            subjectId: 'srs_revision', 
            topic: 'SRS Queue Check', 
            activityType: 'REVISION', 
            isCompleted: false 
        }
    ];

    return baseSlots;
};

/**
 * ZERO DAY SHIFT CHECK
 * Checks if yesterday's Core Slots were missed.
 * If so, we should arguably 'replace' today's routine with yesterday's, 
 * but for simplicity in this function, we detect it and return a flag or modified slots.
 */
export const checkZeroDayShift = (user: User): { shifted: boolean, shiftedSlots?: RoutineSlot[] } => {
    if (!user.studyRoutine) return { shifted: false };

    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    // Check LocalStorage for yesterday's actual performance
    // Note: In a real backend app, this would be in 'dailyStats' or history.
    // We rely on 'nst_v26_routine_{id}_{yesterdayStr}'
    const yKey = `nst_v26_routine_${user.id}_${yesterdayStr}`;
    const yData = localStorage.getItem(yKey);

    if (yData) {
        const ySlots: RoutineSlot[] = JSON.parse(yData);
        // Core Time: 9 AM to 2 PM (Hours 9 to 14)
        // Find slots scheduled in this window
        const coreSlots = ySlots.filter(s => {
            const hour = parseInt(s.startTime.split(':')[0]);
            return hour >= CORE_HOURS_START && hour < CORE_HOURS_END;
        });

        if (coreSlots.length > 0) {
            const completedCore = coreSlots.filter(s => s.isCompleted);
            if (completedCore.length === 0) {
                // ZERO DAY DETECTED!
                // None of the core slots were done.
                // Shift yesterday's pending slots to today.
                const shifted = ySlots.filter(s => !s.isCompleted).map(s => ({
                    ...s,
                    id: `shifted-${s.id}-${Date.now()}`,
                    isMissed: false // Reset missed status for today attempt
                }));
                return { shifted: true, shiftedSlots: shifted };
            }
        }
    }

    return { shifted: false };
};
