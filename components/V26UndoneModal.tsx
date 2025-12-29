
import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';

interface Props {
    onConfirm: (reason: string) => void;
    onCancel: () => void;
}

export const V26UndoneModal: React.FC<Props> = ({ onConfirm, onCancel }) => {
    const [reason, setReason] = useState('');

    return (
        <div className="fixed inset-0 z-[60] bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
            <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-2xl">
                <div className="flex items-center gap-3 mb-4 text-red-600">
                    <AlertCircle size={32} />
                    <h3 className="font-black text-xl">Wait!</h3>
                </div>
                <p className="text-slate-600 font-medium mb-4">
                    Marking a done task as 'Undone' breaks your accountability. 
                    Please state the reason.
                </p>
                
                <textarea 
                    value={reason} 
                    onChange={e => setReason(e.target.value)}
                    placeholder="e.g., I mistakenly clicked it..."
                    className="w-full p-3 bg-red-50 border border-red-200 rounded-xl text-sm min-h-[80px] mb-4 text-red-900 placeholder-red-300"
                />

                <div className="flex gap-3">
                    <button onClick={onCancel} className="flex-1 py-3 text-slate-500 font-bold hover:bg-slate-100 rounded-xl">Cancel</button>
                    <button 
                        onClick={() => {
                            if (!reason.trim()) { alert("Please provide a reason."); return; }
                            onConfirm(reason);
                        }} 
                        className="flex-1 py-3 bg-red-600 text-white font-bold rounded-xl shadow-lg hover:bg-red-700"
                    >
                        Confirm Undone
                    </button>
                </div>
            </div>
        </div>
    );
};
