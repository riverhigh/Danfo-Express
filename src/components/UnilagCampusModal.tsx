import React, { useState } from 'react';
import { GraduationCap, BookOpen, Briefcase, Award, X, CheckCircle2 } from 'lucide-react';
import { UnilagDegreeId, UnilagEnrollmentState } from '../types/game';
import { UNILAG_DEGREES } from '../game/economyData';

interface UnilagCampusModalProps {
  isOpen: boolean;
  onClose: () => void;
  walletNaira: number;
  bankBalanceNaira: number;
  unilagEnrollment: UnilagEnrollmentState;
  onEnrollUnilagDegree: (
    degreeId: UnilagDegreeId,
    payFrom: 'BANK' | 'WALLET'
  ) => { ok: boolean; msg: string };
  onStudyUnilagSession: (payFrom: 'BANK' | 'WALLET') => { ok: boolean; msg: string };
  onWorkUnilagCareerShift: (degreeId: UnilagDegreeId) => { ok: boolean; msg: string };
}

export const UnilagCampusModal: React.FC<UnilagCampusModalProps> = ({
  isOpen,
  onClose,
  walletNaira,
  bankBalanceNaira,
  unilagEnrollment,
  onEnrollUnilagDegree,
  onStudyUnilagSession,
  onWorkUnilagCareerShift,
}) => {
  const [payFrom, setPayFrom] = useState<'BANK' | 'WALLET'>('BANK');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  if (!isOpen) return null;

  const activeDeg = UNILAG_DEGREES.find((d) => d.id === unilagEnrollment.activeDegreeId) || null;
  const activeProgress = activeDeg ? unilagEnrollment.progressByDegree[activeDeg.id] ?? 0 : 0;

  const safeWallet = Number.isFinite(walletNaira) ? walletNaira : 0;
  const safeBank = Number.isFinite(bankBalanceNaira) ? bankBalanceNaira : 0;

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 pointer-events-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-slate-950 border border-emerald-500/30 shadow-2xl overflow-hidden text-white"
      >
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-emerald-950 via-slate-900 to-amber-950 border-b border-white/10 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-emerald-400" />
              <h2 className="text-base font-black tracking-tight">
                University of Lagos (UNILAG) · Akoka Campus
              </h2>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Earn accredited degrees for high-paying legit careers & daily salary retainers.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Account bar */}
        <div className="px-5 py-2.5 bg-slate-900/90 border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Pay Tuition / Lab Fees From:</span>
            <button
              type="button"
              onClick={() => setPayFrom('BANK')}
              className={`px-2.5 py-1 rounded-lg font-bold ${
                payFrom === 'BANK' ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-300'
              }`}
            >
              9jaBank (₦{safeBank.toLocaleString()})
            </button>
            <button
              type="button"
              onClick={() => setPayFrom('WALLET')}
              className={`px-2.5 py-1 rounded-lg font-bold ${
                payFrom === 'WALLET' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300'
              }`}
            >
              Cash (₦{safeWallet.toLocaleString()})
            </button>
          </div>
          <div className="text-amber-300 font-bold flex items-center gap-1">
            <Award className="w-4 h-4" />
            Graduated: {unilagEnrollment.completedDegrees.length}/5
          </div>
        </div>

        {feedback && (
          <div
            className={`mx-5 mt-3 px-3 py-2 rounded-xl text-xs font-bold border ${
              feedback.ok
                ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-200'
                : 'bg-rose-950/70 border-rose-500/40 text-rose-200'
            }`}
          >
            {feedback.msg}
          </div>
        )}

        {/* Active Study Banner */}
        {activeDeg && (
          <div className="mx-5 mt-3 rounded-xl bg-emerald-950/40 border border-emerald-400/30 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-black text-emerald-300 uppercase">
                  Active Enrollment: {activeDeg.icon} {activeDeg.title}
                </div>
                <div className="text-[11px] text-slate-300">
                  Progress: {activeProgress}/{activeDeg.studySessionsRequired} Lecture & Exam Modules
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFeedback(onStudyUnilagSession(payFrom))}
                className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black flex items-center gap-1.5 shrink-0"
              >
                <BookOpen className="w-4 h-4" />
                Attend Module (₦{activeDeg.studyFeePerSessionNaira.toLocaleString()})
              </button>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
              <div
                className="h-full bg-emerald-400 transition-all"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((activeProgress / activeDeg.studySessionsRequired) * 100)
                  )}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Degree Catalog */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {UNILAG_DEGREES.map((deg) => {
            const isCompleted = unilagEnrollment.completedDegrees.includes(deg.id);
            const isEnrolled = unilagEnrollment.activeDegreeId === deg.id;
            const progress = unilagEnrollment.progressByDegree[deg.id] ?? 0;

            return (
              <div
                key={deg.id}
                className={`rounded-xl border p-3.5 space-y-2 ${
                  isCompleted
                    ? 'bg-emerald-950/25 border-emerald-500/40'
                    : isEnrolled
                    ? 'bg-indigo-950/30 border-indigo-400/40'
                    : 'bg-slate-900 border-white/10'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-black text-white flex items-center gap-1.5">
                      <span>{deg.icon}</span>
                      <span>{deg.title}</span>
                      {isCompleted && (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Graduated
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-sky-300 font-semibold">{deg.faculty}</div>
                    <p className="text-xs text-slate-300 mt-1">{deg.description}</p>
                  </div>

                  <div className="text-right shrink-0">
                    {isCompleted ? (
                      <button
                        type="button"
                        onClick={() => setFeedback(onWorkUnilagCareerShift(deg.id))}
                        className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black flex items-center gap-1.5"
                      >
                        <Briefcase className="w-3.5 h-3.5" />
                        Work Shift (+₦{deg.shiftPayoutNaira.toLocaleString()})
                      </button>
                    ) : isEnrolled ? (
                      <span className="px-3 py-1.5 rounded-lg bg-indigo-500/20 text-indigo-200 text-xs font-bold inline-block">
                        Module {progress}/{deg.studySessionsRequired}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setFeedback(onEnrollUnilagDegree(deg.id, payFrom))}
                        className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black"
                      >
                        Enroll (₦{deg.tuitionNaira.toLocaleString()})
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-300 pt-1 border-t border-white/5">
                  <span>Career: <strong className="text-white">{deg.careerTitle}</strong></span>
                  <span>Shift Pay: <strong className="text-emerald-300">₦{deg.shiftPayoutNaira.toLocaleString()}</strong></span>
                  <span>Daily Salary: <strong className="text-amber-300">₦{deg.dailySalaryNaira.toLocaleString()}/day</strong></span>
                  <span>Modules: {deg.studySessionsRequired}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
