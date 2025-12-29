
import React, { useState } from 'react';
import { RoutineSlot } from '../types';
import { Brain, Star, AlertTriangle } from 'lucide-react';

interface Props {
    slot: RoutineSlot;
    onSave: (rating: 'EASY' | 'MEDIUM' | 'HARD', notes: string) => void;
    onClose: () => void;
}

export const V26SRSModal: React.FC<Props> = ({ slot, onSave, onClose }) => {
    const [notes, setNotes] = useState('');
    const [selectedRating, setSelectedRating] = useState<'EASY' | 'MEDIUM' | 'HARD' | null>(null);

    const handleSubmit = () => {
        if (!selectedRating) {
            alert("Please select a difficulty rating.");
            return;
        }
        onSave(selectedRating, notes);
    };

    return (
        <div className="fixed inset-0 z-[60] bg-slate-900/90 backdrop-blur-sm flex items-end justify-center sm:items-center p-4 animate-in fade-in">
            <div className="bg-white w-full max-w-sm rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl animate-in slide-in-from-bottom-10 sm:zoom-in">
                <div className="w-12 h-1 bg-slate-200 rounded-full mx-auto mb-6"></div>
                
                <div className="flex items-center gap-3 mb-4">
                    <div className="bg-purple-100 p-3 rounded-full text-purple-600">
                        <Brain size={24} />
                    </div>
                    <div>
                        <h3 className="font-black text-xl text-slate-800">Memory Check</h3>
                        <p className="text-xs text-slate-500">How difficult was this topic?</p>
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-6">
                    <button 
                        onClick={() => setSelectedRating('EASY')}
                        className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${selectedRating === 'EASY' ? 'border-green-500 bg-green-50 text-green-700' : 'border-slate-100 bg-white text-slate-400 hover:border-green-200'}`}
                    >
                        <span className="text-2xl">😎</span>
                        <span className="text-xs font-bold">Easy</span>
                    </button>
                    <button 
                        onClick={() => setSelectedRating('MEDIUM')}
                        className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${selectedRating === 'MEDIUM' ? 'border-yellow-500 bg-yellow-50 text-yellow-700' : 'border-slate-100 bg-white text-slate-400 hover:border-yellow-200'}`}
                    >
                        <span className="text-2xl">🤔</span>
                        <span className="text-xs font-bold">Medium</span>
                    </button>
                    <button 
                        onClick={() => setSelectedRating('HARD')}
                        className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${selectedRating === 'HARD' ? 'border-red-500 bg-red-50 text-red-700' : 'border-slate-100 bg-white text-slate-400 hover:border-red-200'}`}
                    >
                        <span className="text-2xl">🥵</span>
                        <span className="text-xs font-bold">Hard</span>
                    </button>
                </div>

                <div className="mb-6">
                    <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Revision Notes (Optional)</label>
                    <textarea 
                        value={notes} 
                        onChange={e => setNotes(e.target.value)}
                        placeholder="Write key points to remember next time..."
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm min-h-[80px]"
                    />
                </div>

                <button 
                    onClick={handleSubmit} 
                    className="w-full py-4 bg-slate-900 text-white font-bold rounded-xl shadow-lg hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={!selectedRating}
                >
                    Save & Schedule Next Review
                </button>
            </div>
        </div>
    );
};
