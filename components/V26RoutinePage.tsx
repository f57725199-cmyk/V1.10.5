
import React, { useState, useEffect } from 'react';
import { User, RoutineSlot } from '../types';
import { getSubjectsList } from '../constants';
import { getFullYearSyllabus } from '../utils/syllabusGenerator';
import { generateV26DailyRoutine, checkZeroDayShift } from '../utils/v26Generator';
import { calculateNextReviewDate } from '../utils/v26SRS';
import { V26SlotCard } from './V26SlotCard';
import { V26SRSModal } from './V26SRSModal';
import { V26UndoneModal } from './V26UndoneModal';
import { V26Analytics } from './V26Analytics';
import { Clock, Plus, Flame, Download, Save, ArrowRight } from 'lucide-react';
import { saveUserToLive } from '../firebase';

interface Props {
    user: User;
    onUpdateUser: (user: User) => void;
}

export const V26RoutinePage: React.FC<Props> = ({ user, onUpdateUser }) => {
    const [slots, setSlots] = useState<RoutineSlot[]>([]);
    const [activeTab, setActiveTab] = useState<'ROUTINE' | 'SYLLABUS_MAP' | 'ANALYSIS'>('ROUTINE');
    
    // Timer State
    const [timerActive, setTimerActive] = useState<string | null>(null);
    const [timeLeft, setTimeLeft] = useState(0);

    // Modals
    const [srsSlot, setSrsSlot] = useState<RoutineSlot | null>(null);
    const [undoneSlotId, setUndoneSlotId] = useState<string | null>(null);
    const [showAddModal, setShowAddModal] = useState(false); // Simplified Add Modal for MVP

    useEffect(() => {
        initializeRoutine();
    }, [user.id, user.classLevel]);

    const initializeRoutine = () => {
        const todayStr = new Date().toISOString().split('T')[0];
        const storedKey = `nst_v26_routine_${user.id}_${todayStr}`;
        const stored = localStorage.getItem(storedKey);

        if (stored) {
            setSlots(JSON.parse(stored));
        } else {
            // 1. Check Zero Day Shift
            const { shifted, shiftedSlots } = checkZeroDayShift(user);
            
            if (shifted && shiftedSlots) {
                setSlots(shiftedSlots);
                localStorage.setItem(storedKey, JSON.stringify(shiftedSlots));
                // Optional: Notify user about shift
                // alert("Zero Day Detected! Routine shifted from yesterday.");
            } else {
                // 2. Generate New Routine
                const newSlots = generateV26DailyRoutine(user);
                setSlots(newSlots);
                localStorage.setItem(storedKey, JSON.stringify(newSlots));
            }
        }
    };

    // --- ACTIONS ---
    
    const handleStartTimer = (id: string, minutes: number) => {
        if (timerActive === id) setTimerActive(null);
        else {
            setTimerActive(id);
            setTimeLeft(minutes * 60);
        }
    };

    // Timer Effect
    useEffect(() => {
        let interval: any;
        if (timerActive && timeLeft > 0) {
            interval = setInterval(() => setTimeLeft(p => p - 1), 1000);
        } else if (timeLeft === 0 && timerActive) {
            clearInterval(interval);
            alert("⏰ Time's Up!");
            setTimerActive(null);
        }
        return () => clearInterval(interval);
    }, [timerActive, timeLeft]);

    const handleComplete = (id: string, isQuick: boolean = false) => {
        const slot = slots.find(s => s.id === id);
        if (!slot) return;

        // If it's a Core Learning Slot or Revision, trigger SRS Modal
        if (slot.activityType === 'LEARN' || slot.activityType === 'REVISION') {
            setSrsSlot(slot);
        } else {
            // Just mark complete
            updateSlot(id, { isCompleted: true, completedAt: new Date().toISOString() });
        }
    };

    const handleSRSSave = (rating: 'EASY' | 'MEDIUM' | 'HARD', notes: string) => {
        if (!srsSlot) return;
        
        // Calculate Next Interval
        const currentInterval = srsSlot.srsInterval || 1;
        const { nextDate, newInterval } = calculateNextReviewDate(currentInterval, rating);
        
        // Update Slot
        updateSlot(srsSlot.id, { 
            isCompleted: true, 
            completedAt: new Date().toISOString(),
            srsInterval: newInterval,
            difficultyRating: rating,
            revisionNotes: notes
        });

        // Store SRS Data for Next Generation (In a real app, this goes to DB)
        // Here we simulated it. Ideally we append to a 'srsQueue' in user profile.
        
        setSrsSlot(null);
    };

    const handleUndoneRequest = (id: string) => {
        setUndoneSlotId(id);
    };

    const confirmUndone = (reason: string) => {
        if (!undoneSlotId) return;
        // Log reason (for analytics/shame log)
        console.log(`Undone Reason for ${undoneSlotId}: ${reason}`);
        
        updateSlot(undoneSlotId, { isCompleted: false, completedAt: undefined });
        setUndoneSlotId(null);
    };

    const updateSlot = (id: string, updates: Partial<RoutineSlot>) => {
        const updatedSlots = slots.map(s => s.id === id ? { ...s, ...updates } : s);
        setSlots(updatedSlots);
        const todayStr = new Date().toISOString().split('T')[0];
        localStorage.setItem(`nst_v26_routine_${user.id}_${todayStr}`, JSON.stringify(updatedSlots));
    };

    const getSubjectName = (id: string) => {
        if (id === 'hybrid_review') return 'Hybrid Review (T-2)';
        if (id === 'srs_revision') return 'SRS Revision';
        const sub = getSubjectsList(user.classLevel || '10', null).find(s => s.id === id);
        return sub ? sub.name : id.toUpperCase();
    };

    const fullYearSyllabus = getFullYearSyllabus(user.classLevel || '10', user.stream || null);

    return (
        <div className="bg-slate-50 min-h-screen pb-24 animate-in fade-in">
            {/* V26 HEADER */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-6 rounded-b-3xl shadow-xl text-white relative overflow-hidden">
                {/* Background Effects */}
                <div className="absolute top-0 right-0 p-20 bg-purple-500/10 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 left-0 p-16 bg-blue-500/10 rounded-full blur-3xl"></div>

                <div className="relative z-10">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <span className="bg-yellow-400 text-slate-900 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider shadow-lg shadow-yellow-400/20">V26 ULTRA</span>
                                {user.studyRoutine?.strikeShield && (
                                    <span className="bg-blue-500/20 border border-blue-400/30 text-blue-200 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                                        <Shield size={10} /> Shield Active
                                    </span>
                                )}
                            </div>
                            <h2 className="text-3xl font-black tracking-tight">{new Date().toLocaleDateString('en-US', { weekday: 'long' })}</h2>
                            <p className="text-sm text-slate-400 font-medium">Core Routine • Hybrid Learning</p>
                        </div>
                        
                        <div className="text-right">
                             <div className="inline-flex flex-col items-center bg-slate-800/80 p-2 rounded-xl border border-slate-700 backdrop-blur-sm">
                                <span className="text-3xl font-black text-orange-500 flex items-center gap-1 filter drop-shadow-lg">
                                    {user.studyRoutine?.streak || 0} <Flame size={24} fill="currentColor" />
                                </span>
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Day Streak</span>
                            </div>
                        </div>
                    </div>

                    {/* TABS */}
                    <div className="flex gap-1 mt-4 bg-slate-800/50 p-1 rounded-xl border border-slate-700 backdrop-blur-md">
                        <button onClick={() => setActiveTab('ROUTINE')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === 'ROUTINE' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}>Timeline</button>
                        <button onClick={() => setActiveTab('SYLLABUS_MAP')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === 'SYLLABUS_MAP' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}>1-Year Map</button>
                        <button onClick={() => setActiveTab('ANALYSIS')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === 'ANALYSIS' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}>Ultra Stats</button>
                    </div>
                </div>
            </div>

            {/* MAIN CONTENT */}
            <div className="p-4 space-y-4">
                
                {/* ROUTINE VIEW */}
                {activeTab === 'ROUTINE' && (
                    <>
                        {slots.length === 0 ? (
                            <div className="text-center py-10 bg-white rounded-2xl border border-slate-200 shadow-sm">
                                <h3 className="font-bold text-slate-800">No Routine Today</h3>
                                <button onClick={initializeRoutine} className="mt-2 text-blue-600 font-bold text-xs">Reload / Generate</button>
                            </div>
                        ) : (
                            slots.map(slot => (
                                <V26SlotCard 
                                    key={slot.id}
                                    slot={slot}
                                    onComplete={handleComplete}
                                    onUndone={handleUndoneRequest}
                                    onStartTimer={handleStartTimer}
                                    timerActive={timerActive === slot.id}
                                    timeLeft={timeLeft}
                                    getSubjectName={getSubjectName}
                                />
                            ))
                        )}
                        
                        <div className="h-12"></div>
                    </>
                )}

                {/* ANALYTICS VIEW */}
                {activeTab === 'ANALYSIS' && (
                    <V26Analytics user={user} slots={slots} />
                )}

                {/* SYLLABUS MAP (Existing) */}
                {activeTab === 'SYLLABUS_MAP' && (
                    <div className="space-y-4">
                        {fullYearSyllabus.map((monthData, i) => (
                            <div key={i} className={`rounded-2xl border p-4 bg-white border-slate-200`}>
                                <h4 className="font-black uppercase tracking-wider text-slate-400 mb-2">{monthData.month}</h4>
                                <div className="space-y-1">
                                    {monthData.data.slice(0, 3).map((sub, j) => (
                                        <div key={j} className="flex gap-2 text-xs">
                                            <span className="font-bold text-slate-700 w-16">{sub.name}</span>
                                            <span className="text-slate-500">{sub.chapters.join(', ')}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* MODALS */}
            {srsSlot && (
                <V26SRSModal 
                    slot={srsSlot} 
                    onSave={handleSRSSave} 
                    onClose={() => setSrsSlot(null)} 
                />
            )}

            {undoneSlotId && (
                <V26UndoneModal 
                    onConfirm={confirmUndone} 
                    onCancel={() => setUndoneSlotId(null)} 
                />
            )}
        </div>
    );
};
