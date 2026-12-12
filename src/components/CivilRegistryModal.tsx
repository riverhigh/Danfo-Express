import React, { useState } from 'react';
import {
  X,
  FileBadge2,
  ShieldCheck,
  Car,
  Globe2,
  CheckCircle2,
  AlertTriangle,
  Wallet,
  Building2,
} from 'lucide-react';
import {
  CIVIL_REGISTRY_FEES,
  CivilRegistryDocType,
  CivilRegistryState,
  DocumentValidityYears,
} from '../types/game';
import { IMPORT_LICENSE_CONFIG } from '../game/economyData';
import { formatGameDate } from '../hooks/useGameSave';
import { soundEngine } from '../audio/soundEngine';

interface CivilRegistryModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerName: string;
  playerGender: 'MALE' | 'FEMALE';
  dayNumber: number;
  walletNaira: number;
  bankBalanceNaira: number;
  civilRegistry: CivilRegistryState;
  onRegisterDocument: (
    docType: CivilRegistryDocType,
    validityYears: DocumentValidityYears | null,
    feeNaira: number,
    payFrom: 'WALLET' | 'BANK'
  ) => boolean;
  streetHeat?: number;
  onClearRecordAtRegistry?: (payFrom?: 'WALLET' | 'BANK') => { ok: boolean; msg: string };
  hasImportLicense?: boolean;
  onBuyImportLicense?: (payFrom: 'BANK' | 'WALLET') => { ok: boolean; msg: string };
}

export const CivilRegistryModal: React.FC<CivilRegistryModalProps> = ({
  isOpen,
  onClose,
  playerName,
  playerGender,
  dayNumber,
  walletNaira,
  bankBalanceNaira,
  civilRegistry,
  onRegisterDocument,
  streetHeat = 0,
  onClearRecordAtRegistry,
  hasImportLicense = false,
  onBuyImportLicense,
}) => {
  const [payFrom, setPayFrom] = useState<'WALLET' | 'BANK'>(
    walletNaira >= 15000 ? 'WALLET' : bankBalanceNaira >= 15000 ? 'BANK' : 'WALLET'
  );
  const [licenseYears, setLicenseYears] = useState<DocumentValidityYears>(3);
  const [passportYears, setPassportYears] = useState<DocumentValidityYears>(5);
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);

  if (!isOpen) return null;

  const availableFunds = payFrom === 'WALLET' ? walletNaira : bankBalanceNaira;

  const handleAction = (
    docType: CivilRegistryDocType,
    validityYears: DocumentValidityYears | null,
    fee: number,
    label: string
  ) => {
    if (availableFunds < fee) {
      setFeedback({
        text: `Insufficient ${payFrom === 'WALLET' ? 'Wallet Cash' : 'Bank Balance'}! Need ₦${fee.toLocaleString()}.`,
        ok: false,
      });
      return;
    }
    const ok = onRegisterDocument(docType, validityYears, fee, payFrom);
    if (ok) {
      soundEngine.playCoin();
      setFeedback({
        text: `${label} processed and logged!`,
        ok: true,
      });
    } else {
      setFeedback({
        text: 'Payment could not be completed. Check your balance.',
        ok: false,
      });
    }
  };

  const renderExpiryStatus = (expiresDay: number | null) => {
    if (expiresDay === null) {
      return { expired: false, text: 'Permanent • No renewal required' };
    }
    const remaining = expiresDay - dayNumber;
    if (remaining <= 0) {
      return {
        expired: true,
        text: `EXPIRED on ${formatGameDate(expiresDay, 'short')}`,
      };
    }
    return {
      expired: false,
      text: `Valid until ${formatGameDate(expiresDay, 'short')} (${remaining} days left)`,
    };
  };

  const birthDoc = civilRegistry.birthCertificate;
  const ninDoc = civilRegistry.nin;
  const licenseDoc = civilRegistry.driverLicense;
  const passportDoc = civilRegistry.internationalPassport;

  const licenseFee =
    licenseYears === 5
      ? CIVIL_REGISTRY_FEES.DRIVER_LICENSE_5YR
      : CIVIL_REGISTRY_FEES.DRIVER_LICENSE_3YR;
  const passportFee =
    passportYears === 5
      ? CIVIL_REGISTRY_FEES.PASSPORT_5YR
      : CIVIL_REGISTRY_FEES.PASSPORT_3YR;

  const licenseStatus = licenseDoc ? renderExpiryStatus(licenseDoc.expiresDay) : null;
  const passportStatus = passportDoc ? renderExpiryStatus(passportDoc.expiresDay) : null;

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[120] bg-stone-950/94 flex items-center justify-center p-3 sm:p-4 pointer-events-auto"
    >
      <div className="w-full max-w-3xl bg-stone-900 border-2 border-emerald-500/70 rounded-3xl p-4 sm:p-5 shadow-2xl flex flex-col max-h-[92vh] space-y-3.5">
        {/* Institutional Header */}
        <div className="flex items-start justify-between gap-3 border-b border-stone-800 pb-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400/60 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5 text-emerald-300" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider">
                Lagos State Civil Registry · Alausa Secretariat (800m)
              </div>
              <h2 className="text-base sm:text-lg font-black font-['Bungee'] text-white truncate">
                Civic Docs, License &amp; Passport Office
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 hover:text-white cursor-pointer shrink-0"
            aria-label="Close Civil Registry"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Citizen Strip & Payment Method */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-stone-950 border border-stone-800 rounded-2xl px-3.5 py-2.5 shrink-0">
          <div className="text-xs text-stone-300">
            <span className="font-bold text-white">{playerName}</span>{' '}
            <span className="text-stone-400 font-mono">
              ({playerGender}) · Day {dayNumber} ({formatGameDate(dayNumber, 'short')})
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPayFrom('WALLET')}
              className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-mono font-bold flex items-center gap-1.5 cursor-pointer transition ${
                payFrom === 'WALLET'
                  ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                  : 'bg-stone-900 border-stone-700 text-stone-400 hover:text-white'
              }`}
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>Cash: ₦{walletNaira.toLocaleString()}</span>
            </button>
            <button
              type="button"
              onClick={() => setPayFrom('BANK')}
              className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-mono font-bold flex items-center gap-1.5 cursor-pointer transition ${
                payFrom === 'BANK'
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                  : 'bg-stone-900 border-stone-700 text-stone-400 hover:text-white'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Bank: ₦{bankBalanceNaira.toLocaleString()}</span>
            </button>
          </div>
        </div>

        {feedback && (
          <div
            className={`px-3 py-2 rounded-xl border text-xs font-semibold shrink-0 flex items-center gap-2 ${
              feedback.ok
                ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                : 'bg-rose-500/15 border-rose-400/50 text-rose-200'
            }`}
          >
            {feedback.ok ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* 4 Official Registry Services */}
        <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3 pr-0.5">
          {/* 1. Birth Certificate */}
          <div className="bg-stone-950 border border-stone-800 rounded-2xl p-3.5 flex flex-col justify-between space-y-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileBadge2 className="w-4 h-4 text-amber-300 shrink-0" />
                  <h3 className="text-sm font-black text-white">Birth Certificate</h3>
                </div>
                <span className="text-[10px] font-mono font-bold text-amber-300">
                  ₦{CIVIL_REGISTRY_FEES.BIRTH_CERTIFICATE.toLocaleString()}
                </span>
              </div>
              <p className="text-[11px] text-stone-400">
                NPC Official Civil Birth Attestation. Issued once as a permanent lifetime record.
              </p>
            </div>

            {birthDoc ? (
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-xs space-y-0.5">
                <div className="font-mono font-bold text-emerald-300">{birthDoc.idNumber}</div>
                <div className="text-[11px] text-stone-300">
                  Registered {formatGameDate(birthDoc.issuedDay, 'short')} · Permanent Record
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() =>
                  handleAction(
                    'BIRTH_CERTIFICATE',
                    null,
                    CIVIL_REGISTRY_FEES.BIRTH_CERTIFICATE,
                    'Birth Certificate'
                  )
                }
                className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs cursor-pointer transition"
              >
                Register Birth Certificate · ₦{CIVIL_REGISTRY_FEES.BIRTH_CERTIFICATE.toLocaleString()}
              </button>
            )}
          </div>

          {/* 2. NIN (Only NIN does not need renewal) */}
          <div className="bg-stone-950 border border-emerald-500/40 rounded-2xl p-3.5 flex flex-col justify-between space-y-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                  <h3 className="text-sm font-black text-white">NIN (National ID)</h3>
                </div>
                <span className="text-[10px] font-mono font-bold text-emerald-300">
                  ₦{CIVIL_REGISTRY_FEES.NIN.toLocaleString()}
                </span>
              </div>
              <p className="text-[11px] text-emerald-300/90 font-semibold">
                Only NIN does NOT need renewal — lifetime biometric identity card.
              </p>
            </div>

            {ninDoc ? (
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-xs space-y-0.5">
                <div className="font-mono font-bold text-emerald-300">NIN: {ninDoc.idNumber}</div>
                <div className="text-[11px] text-stone-300">
                  Issued {formatGameDate(ninDoc.issuedDay, 'short')} · No Renewal Needed
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() =>
                  handleAction('NIN', null, CIVIL_REGISTRY_FEES.NIN, 'National Identification Number (NIN)')
                }
                className="w-full py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-xs cursor-pointer transition"
              >
                Enroll &amp; Get NIN · ₦{CIVIL_REGISTRY_FEES.NIN.toLocaleString()}
              </button>
            )}
          </div>

          {/* 3. Driver's License (3 Years or 5 Years) */}
          <div className="bg-stone-950 border border-stone-800 rounded-2xl p-3.5 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Car className="w-4 h-4 text-sky-300 shrink-0" />
                  <h3 className="text-sm font-black text-white">Driver&apos;s License (FRSC)</h3>
                </div>
                <span className="text-[10px] font-mono font-bold text-sky-300">
                  ₦{licenseFee.toLocaleString()}
                </span>
              </div>
              <p className="text-[11px] text-stone-400">
                Commercial &amp; Private Driving Permit. Valid for 3 or 5 years; requires renewal upon expiry.
              </p>

              {/* 3-Year / 5-Year Selector */}
              <div className="grid grid-cols-2 gap-1.5">
                {([3, 5] as DocumentValidityYears[]).map((yr) => {
                  const fee =
                    yr === 5
                      ? CIVIL_REGISTRY_FEES.DRIVER_LICENSE_5YR
                      : CIVIL_REGISTRY_FEES.DRIVER_LICENSE_3YR;
                  return (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setLicenseYears(yr)}
                      className={`py-1.5 px-2 rounded-xl border text-[11px] font-bold cursor-pointer transition ${
                        licenseYears === yr
                          ? 'bg-sky-500/20 border-sky-400 text-white'
                          : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-white'
                      }`}
                    >
                      {yr} Years · ₦{fee.toLocaleString()}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              {licenseDoc && licenseStatus && (
                <div
                  className={`p-2 rounded-xl border text-[11px] ${
                    licenseStatus.expired
                      ? 'bg-rose-500/10 border-rose-500/40 text-rose-200'
                      : 'bg-sky-500/10 border-sky-500/40 text-sky-200'
                  }`}
                >
                  <div className="font-mono font-bold">{licenseDoc.idNumber}</div>
                  <div>{licenseStatus.text}</div>
                </div>
              )}
              <button
                type="button"
                onClick={() =>
                  handleAction(
                    'DRIVER_LICENSE',
                    licenseYears,
                    licenseFee,
                    `Driver's License (${licenseYears} Years)`
                  )
                }
                className="w-full py-2.5 rounded-xl bg-sky-400 hover:bg-sky-300 text-stone-950 font-black text-xs cursor-pointer transition"
              >
                {licenseDoc ? `Renew License (${licenseYears} Yrs)` : `Get License (${licenseYears} Yrs)`} · ₦
                {licenseFee.toLocaleString()}
              </button>
            </div>
          </div>

          {/* 4. International Passport (3 Years or 5 Years) */}
          <div className="bg-stone-950 border border-stone-800 rounded-2xl p-3.5 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Globe2 className="w-4 h-4 text-emerald-300 shrink-0" />
                  <h3 className="text-sm font-black text-white">International Passport</h3>
                </div>
                <span className="text-[10px] font-mono font-bold text-emerald-300">
                  ₦{passportFee.toLocaleString()}
                </span>
              </div>
              <p className="text-[11px] text-stone-400">
                ECOWAS / Nigerian e-Passport. Valid for 3 or 5 years; requires renewal upon expiry.
              </p>

              {/* 3-Year / 5-Year Selector */}
              <div className="grid grid-cols-2 gap-1.5">
                {([3, 5] as DocumentValidityYears[]).map((yr) => {
                  const fee =
                    yr === 5
                      ? CIVIL_REGISTRY_FEES.PASSPORT_5YR
                      : CIVIL_REGISTRY_FEES.PASSPORT_3YR;
                  return (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setPassportYears(yr)}
                      className={`py-1.5 px-2 rounded-xl border text-[11px] font-bold cursor-pointer transition ${
                        passportYears === yr
                          ? 'bg-emerald-500/20 border-emerald-400 text-white'
                          : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-white'
                      }`}
                    >
                      {yr} Years · ₦{fee.toLocaleString()}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              {passportDoc && passportStatus && (
                <div
                  className={`p-2 rounded-xl border text-[11px] ${
                    passportStatus.expired
                      ? 'bg-rose-500/10 border-rose-500/40 text-rose-200'
                      : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                  }`}
                >
                  <div className="font-mono font-bold">{passportDoc.idNumber}</div>
                  <div>{passportStatus.text}</div>
                </div>
              )}
              <button
                type="button"
                onClick={() =>
                  handleAction(
                    'INTERNATIONAL_PASSPORT',
                    passportYears,
                    passportFee,
                    `International Passport (${passportYears} Years)`
                  )
                }
                className="w-full py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-stone-950 font-black text-xs cursor-pointer transition"
              >
                {passportDoc ? `Renew Passport (${passportYears} Yrs)` : `Apply for Passport (${passportYears} Yrs)`}{' '}
                · ₦{passportFee.toLocaleString()}
              </button>
            </div>
          </div>

          {/* 5. Lagos Island Commercial Work Pass (1 Year) */}
          {(() => {
            const passDoc = civilRegistry.islandWorkPass;
            const passStatus = passDoc ? renderExpiryStatus(passDoc.expiresDay) : null;
            return (
              <div className="sm:col-span-2 bg-stone-950 border border-amber-500/45 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
                      <h3 className="text-sm font-black text-white">Lagos Island Commercial Work Pass (1 Year)</h3>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-amber-300">
                      ₦{CIVIL_REGISTRY_FEES.ISLAND_WORK_PASS.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-400">
                    Mandatory LASG permit required to pick up passengers at Obalende, CMS Marina, VI, Ikoyi, Lekki, Ajah &amp; Epe bus stops.
                  </p>
                  {passDoc && passStatus && (
                    <div
                      className={`mt-1.5 p-2 rounded-xl border text-[11px] ${
                        passStatus.expired
                          ? 'bg-rose-500/10 border-rose-500/40 text-rose-200'
                          : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                      }`}
                    >
                      <span className="font-mono font-bold">{passDoc.idNumber}</span> · {passStatus.text}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleAction(
                      'ISLAND_WORK_PASS',
                      1,
                      CIVIL_REGISTRY_FEES.ISLAND_WORK_PASS,
                      'Lagos Island Commercial Work Pass (1 Year)'
                    )
                  }
                  className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs cursor-pointer transition shrink-0"
                >
                  {passDoc ? 'Renew Island Pass (1 Yr)' : 'Buy Island Work Pass'} · ₦
                  {CIVIL_REGISTRY_FEES.ISLAND_WORK_PASS.toLocaleString()}
                </button>
              </div>
            );
          })()}

          {/* 6. Official Street Record Clearance */}
          {onClearRecordAtRegistry && (
            <div className="sm:col-span-2 bg-stone-950 border border-rose-500/45 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-rose-300 shrink-0" />
                    <h3 className="text-sm font-black text-white">Official Record &amp; Flag Clearance (-25 Street Heat)</h3>
                  </div>
                  <span className="text-[10px] font-mono font-bold text-rose-300 tabular-nums">
                    Current Heat: {Math.round(streetHeat)}% · ₦20,000
                  </span>
                </div>
                <p className="text-[11px] text-stone-400">
                  File formal road compliance attestation and expunge active roadside patrol alerts from your file.
                </p>
              </div>
              <button
                type="button"
                disabled={streetHeat <= 0 || availableFunds < 20000}
                onClick={() => {
                  const res = onClearRecordAtRegistry(payFrom);
                  if (res.ok) soundEngine.playCoin();
                  setFeedback({ text: res.msg, ok: res.ok });
                }}
                className="px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:opacity-35 disabled:cursor-not-allowed text-white font-black text-xs cursor-pointer transition shrink-0"
              >
                Clear Record (-25 Heat) · ₦20,000
              </button>
            </div>
          )}

          {/* 7. Federal Import Agent License (₦200M) */}
          <div className="sm:col-span-2 bg-stone-950 border border-cyan-500/45 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1 flex-1">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Globe2 className="w-4 h-4 text-cyan-300 shrink-0" />
                  <h3 className="text-sm font-black text-white">{IMPORT_LICENSE_CONFIG.title}</h3>
                </div>
                <span className="text-[10px] font-mono font-bold text-cyan-300 tabular-nums">
                  ₦{IMPORT_LICENSE_CONFIG.costNaira.toLocaleString()}
                </span>
              </div>
              <p className="text-[11px] text-stone-400">
                Lifetime import clearance granting -32% Agent Price on Cars, Goods Containers, Ramazon USD, and Apapa Customs Duty + Freight Ship ownership unlock.
              </p>
            </div>
            {hasImportLicense ? (
              <span className="px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/50 text-emerald-300 font-black text-xs shrink-0">
                Active · -32% Agent Price Unlocked
              </span>
            ) : (
              <button
                type="button"
                disabled={!onBuyImportLicense || availableFunds < IMPORT_LICENSE_CONFIG.costNaira}
                onClick={() => {
                  if (!onBuyImportLicense) return;
                  const res = onBuyImportLicense(payFrom);
                  if (res.ok) soundEngine.playCoin();
                  setFeedback({ text: res.msg, ok: res.ok });
                }}
                className="px-4 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 disabled:opacity-35 disabled:cursor-not-allowed text-stone-950 font-black text-xs cursor-pointer transition shrink-0 tabular-nums"
              >
                Buy Import License · ₦200,000,000
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-800 shrink-0 text-[11px] text-stone-400">
          <span>All issued certificates and IDs sync to your Phone Profile.</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-white font-bold text-xs cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
