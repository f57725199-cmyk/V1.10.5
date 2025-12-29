
import { ClassLevel, Subject, Chapter } from '../types';
import { getSubjectsList, fetchChapters } from '../constants'; // Re-use existing constant logic
// We might need to mock fetchChapters if it's async or complex, but let's try to use a simple deterministic generator first.

// SIMULATED SYLLABUS DATA
// Since we don't have a real database of 1000s of chapters, we generate them procedurally based on Class/Subject.

export const ACADEMIC_START_MONTH = 3; // April (0-indexed = 3)

export interface MonthlyTarget {
    monthName: string;
    subjects: {
        subjectId: string;
        subjectName: string;
        chapters: string[]; // Chapter Titles
    }[];
}

export const getMonthName = (monthIndex: number) => {
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    return months[monthIndex];
};

export const getAcademicMonthIndex = (): number => {
    const now = new Date();
    let currentMonth = now.getMonth(); // 0-11
    // Adjust so April is Month 1
    // April (3) -> 0
    // May (4) -> 1
    // ...
    // March (2) -> 11
    let academicIndex = currentMonth - ACADEMIC_START_MONTH;
    if (academicIndex < 0) academicIndex += 12;
    return academicIndex;
};

// Generates the target syllabus for the *current* month
export const getMonthlySyllabus = (classLevel: ClassLevel, stream: string | null): MonthlyTarget => {
    const academicMonth = getAcademicMonthIndex();
    const subjects = getSubjectsList(classLevel, stream as any);
    
    const targetSubjects = subjects.map(sub => {
        // Procedurally generate "Chapters for this month"
        // E.g. Month 0 (April) = Ch 1, 2
        // Month 1 (May) = Ch 3, 4
        const startCh = (academicMonth * 2) + 1;
        const endCh = startCh + 1;
        
        return {
            subjectId: sub.id,
            subjectName: sub.name,
            chapters: [
                `Chapter ${startCh}: Introduction to ${sub.name}`, 
                `Chapter ${endCh}: Advanced ${sub.name} Concepts`
            ]
        };
    });

    return {
        monthName: getMonthName(new Date().getMonth()),
        subjects: targetSubjects
    };
};

export const getFullYearSyllabus = (classLevel: ClassLevel, stream: string | null) => {
    const syllabus = [];
    const subjects = getSubjectsList(classLevel, stream as any);

    for (let i = 0; i < 12; i++) {
        // Map 0 -> April, 1 -> May...
        const realMonthIndex = (ACADEMIC_START_MONTH + i) % 12;
        const monthName = getMonthName(realMonthIndex);
        
        const monthSubjects = subjects.map(sub => {
            const startCh = (i * 2) + 1;
            const endCh = startCh + 1;
            return {
                name: sub.name,
                chapters: [`Ch ${startCh}`, `Ch ${endCh}`]
            };
        });
        
        syllabus.push({ month: monthName, data: monthSubjects });
    }
    return syllabus;
};
