
import React from 'react';
import { User, RoutineSlot } from '../types';
import { BarChart, PieChart, TrendingUp, AlertTriangle } from 'lucide-react';

interface Props {
    user: User;
    slots: RoutineSlot[];
}

export const V26Analytics: React.FC<Props> = ({ user, slots }) => {
    // Basic Calculations
    const totalSlots = slots.length || 1;
    const completed = slots.filter(s => s.isCompleted).length;
    const progress = Math.round((completed / totalSlots) * 100);
    
    // Weak Topics Mock (In real app, analyze difficultyRating history)
    const weakTopics = [
        { name: 'Calculus', score: 30 },
        { name: 'Organic Chem', score: 45 },
        { name: 'History Dates', score: 50 }
    ];

    return (
        <div className="space-y-6 pb-12">
            {/* DAILY GOAL */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-black text-slate-800 flex items-center gap-2">
                        <TrendingUp size={20} className="text-green-600" /> Daily Goal
                    </h3>
                    <span className="font-bold text-slate-600">{progress}%</span>
                </div>
                <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-green-400 to-emerald-600 transition-all duration-1000" style={{ width: `${progress}%` }}></div>
                </div>
                <p className="text-xs text-slate-400 mt-2 text-center"> Keep pushing! {totalSlots - completed} tasks left.</p>
            </div>

            {/* SYLLABUS PROGRESS (Mock) */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="font-black text-slate-800 mb-4 flex items-center gap-2">
                    <PieChart size={20} className="text-blue-600" /> Syllabus Status
                </h3>
                <div className="space-y-3">
                    {['Math', 'Science', 'SST', 'English'].map(sub => (
                        <div key={sub} className="flex items-center gap-3">
                            <span className="w-16 text-xs font-bold text-slate-600">{sub}</span>
                            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-blue-500" style={{ width: `${Math.random() * 60 + 20}%` }}></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* WEAK TOPICS */}
            <div className="bg-red-50 p-5 rounded-2xl border border-red-100">
                <h3 className="font-black text-red-900 mb-4 flex items-center gap-2">
                    <AlertTriangle size={20} /> Weak Topics (Focus Here)
                </h3>
                <div className="space-y-2">
                    {weakTopics.map((topic, i) => (
                        <div key={i} className="flex justify-between items-center bg-white p-3 rounded-xl border border-red-100">
                            <span className="text-sm font-bold text-slate-700">{topic.name}</span>
                            <span className="text-xs font-bold text-red-500">{topic.score}%</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};
