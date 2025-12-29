
import { RoutineSlot } from '../types';

/**
 * 11-Stage Interval System (Days)
 * Based on research for optimal retention.
 */
export const SRS_INTERVALS = [1, 3, 7, 14, 21, 30, 45, 60, 90, 120, 180];

/**
 * Calculates the next review date based on user rating.
 * 
 * Logic:
 * - EASY: Jump 2 stages forward (150% boost approx)
 * - MEDIUM: Jump 1 stage forward
 * - HARD: Drop 1 stage backward (50% reduction approx)
 */
export const calculateNextReviewDate = (currentInterval: number, rating: 'EASY' | 'MEDIUM' | 'HARD'): { nextDate: string, newInterval: number } => {
    let currentIndex = SRS_INTERVALS.indexOf(currentInterval);
    
    // If exact interval not found (e.g. legacy data), find closest
    if (currentIndex === -1) {
        currentIndex = SRS_INTERVALS.findIndex(i => i >= currentInterval);
        if (currentIndex === -1) currentIndex = 0;
    }

    let nextIndex = currentIndex;

    if (rating === 'EASY') {
        nextIndex = Math.min(currentIndex + 2, SRS_INTERVALS.length - 1);
    } else if (rating === 'MEDIUM') {
        nextIndex = Math.min(currentIndex + 1, SRS_INTERVALS.length - 1);
    } else {
        // HARD: Regression
        nextIndex = Math.max(currentIndex - 1, 0);
    }

    const newInterval = SRS_INTERVALS[nextIndex];
    
    const today = new Date();
    const nextDateObj = new Date(today);
    nextDateObj.setDate(today.getDate() + newInterval);
    
    return {
        nextDate: nextDateObj.toISOString().split('T')[0],
        newInterval
    };
};

/**
 * Checks if a slot is due for SRS review today.
 */
export const isSRSDue = (slot: RoutineSlot, todayStr: string): boolean => {
    if (!slot.linkedTopicDate) return false;
    // Basic check: In real app, we'd check if today >= nextReviewDate
    // Here we rely on the generator to pull from srsQueue
    return false; 
};
