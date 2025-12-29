
import React from 'react';
import { RoutineSlot } from '../types';
import { CheckCircle, Play, RotateCcw, Clock, Zap } from 'lucide-react';

interface Props {
    slot: RoutineSlot;
    onComplete: (id: string, isQuick?: boolean) => void;
    onUndone: (id: string) => void;
    onStartTimer: (id: string, mins: number) => void;
    timerActive: boolean;
    timeLeft: number;
    getSubjectName: (id: string) => string;
}

export const V26SlotCard: React.FC<Props> = ({ 
    slot, onComplete, onUndone, onStartTimer, timerActive, timeLeft, getSubjectName 
}) => {
    return (
        <div className={`relative pl-4 pb-4 group`}>
            {/* Timeline Line */}
            <div className="absolute left-[27px] top-8 bottom-[-8px] w-0.5 bg-slate-200 group-last:hidden"></div>
            
            <div className={`relative bg-white rounded-2xl p-4 border transition-all ${
                slot.isCompleted ? 'border-green-200 bg-green-50/40 opacity-80' : 
                timerActive ? 'border-orange-400 shadow-lg ring-1 ring-orange-100 scale-[1.02]' : 
                'border-slate-200 shadow-sm hover:border-slate-300'
            }`}>
                {/* SRS/Hybrid Badge */}
                {slot.isHybridReview && (
                    <div className="absolute top-0 right-0 bg-purple-600 text-white text-[9px] font-black px-2 py-1 rounded-bl-xl rounded-tr-xl uppercase tracking-wider shadow-sm">
                        HYBRID REVIEW
                    </div>
                )}

                <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                        <span className="bg-slate-100 text-slate-600 font-mono text-xs font-bold px-2 py-1 rounded">
                            {slot.startTime}
                        </span>
                        <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                            slot.activityType === 'REVISION' ? 'bg-purple-100 text-purple-700' :
                            slot.activityType === 'TEST' ? 'bg-red-100 text-red-700' :
                            slot.activityType === 'PRACTICE' ? 'bg-blue-100 text-blue-700' :
                            'bg-amber-100 text-amber-700'
                        }`}>
                            {slot.activityType}
                        </span>
                    </div>
                    {slot.isCompleted && (
                        <button onClick={() => onUndone(slot.id)} className="text-green-600 hover:text-red-500 transition-colors" title="Mark Undone">
                            <CheckCircle size={20} fill="currentColor" className="bg-white rounded-full" />
                        </button>
                    )}
                </div>
                
                <h4 className="font-bold text-slate-800 text-base mb-1">{getSubjectName(slot.subjectId)}</h4>
                <p className="text-xs text-slate-500 mb-4 line-clamp-2">{slot.topic}</p>

                {!slot.isCompleted && (
                    <div className="flex gap-2">
                        {/* FOCUS TIMER BUTTON */}
                        <button 
                            onClick={() => onStartTimer(slot.id, slot.durationMinutes)}
                            className={`flex-1 py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-sm active:scale-95 ${
                                timerActive ? 'bg-orange-500 text-white shadow-orange-200' : 'bg-slate-900 text-white hover:bg-slate-800'
                            }`}
                        >
                            {timerActive ? (
                                <><RotateCcw size={14} /> STOP ({Math.floor(timeLeft/60)}:{String(timeLeft%60).padStart(2,'0')})</>
                            ) : (
                                <><Play size={14} /> FOCUS ({slot.durationMinutes}m)</>
                            )}
                        </button>
                        
                        {/* QUICK SAVE BUTTON (1-Click Log) */}
                        <button 
                            onClick={() => onComplete(slot.id, true)}
                            className="px-4 bg-green-50 border border-green-200 text-green-700 rounded-xl hover:bg-green-100 transition-colors flex items-center justify-center shadow-sm"
                            title="Quick Save"
                        >
                            <Zap size={20} fill="currentColor" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
