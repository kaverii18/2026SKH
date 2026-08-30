import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  ShieldAlert,
  ShieldCheck,
  Search,
  CheckCircle2,
  AlertTriangle,
  FileCheck2,
  ExternalLink,
  MessageSquare,
  Share2,
  Sparkles,
  Users,
  Building2,
  Fingerprint,
  RefreshCw,
  Info,
  Shield,
  HelpCircle
} from 'lucide-react';
import {
  TruthVerificationEngine,
  VERIFIED_RUMOR_DATABASE,
  RumorFactCheckReport,
  FakeIncidentForensicsResult
} from '../../utils/truthVerificationEngine';
import { ShareableTruthCard } from '../truth/ShareableTruthCard';

export const TruthVerificationScreen: React.FC = () => {
  const { batches, storageUnits, t, language } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeReport, setActiveReport] = useState<RumorFactCheckReport>(VERIFIED_RUMOR_DATABASE[0]);
  const [showShareCard, setShowShareCard] = useState(false);
  const [forensicsResult, setForensicsResult] = useState<FakeIncidentForensicsResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeTab, setActiveTab] = useState<'rumors' | 'forensics' | 'submit'>('rumors');

  // Submit claim form state
  const [userClaimTitle, setUserClaimTitle] = useState('');
  const [userClaimDetails, setUserClaimDetails] = useState('');
  const [claimSubmitted, setClaimSubmitted] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsAnalyzing(true);
    setTimeout(() => {
      const result = TruthVerificationEngine.analyzeClaim(searchQuery, batches, storageUnits);
      setActiveReport(result);
      setIsAnalyzing(false);
    }, 400);
  };

  const handleRunSmearForensics = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      // Simulate incoming suspicious review burst targeting Sahyadri Farmers FPO
      const simulatedBurst = [
        { id: 'sub_1', reporterIp: '103.21.24.12', batchCode: 'FD1024', farmerOrFpo: 'Sahyadri Farmers Co-op', ratingOrComplaint: 'Rotten grapes and poison smell', timestamp: Date.now() - 300000, hasQrScanSignature: false, hasPhotoEvidence: false },
        { id: 'sub_2', reporterIp: '103.21.24.13', batchCode: 'FD1024', farmerOrFpo: 'Sahyadri Farmers Co-op', ratingOrComplaint: 'Fake organic certificate', timestamp: Date.now() - 240000, hasQrScanSignature: false, hasPhotoEvidence: false },
        { id: 'sub_3', reporterIp: '103.21.24.14', batchCode: 'FD1024', farmerOrFpo: 'Sahyadri Farmers Co-op', ratingOrComplaint: 'Chemical toxicity reported', timestamp: Date.now() - 120000, hasQrScanSignature: false, hasPhotoEvidence: false },
        { id: 'sub_4', reporterIp: '103.21.24.15', batchCode: 'FD1024', farmerOrFpo: 'Sahyadri Farmers Co-op', ratingOrComplaint: 'Beware bad quality avoid', timestamp: Date.now() - 60000, hasQrScanSignature: false, hasPhotoEvidence: false }
      ];

      const res = TruthVerificationEngine.detectCoordinatedSmearAttack(simulatedBurst);
      setForensicsResult(res);
      setIsAnalyzing(false);
    }, 600);
  };

  const handleUserSubmitClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userClaimTitle.trim()) return;
    setClaimSubmitted(true);
    setTimeout(() => {
      const created = TruthVerificationEngine.analyzeClaim(userClaimTitle + ' ' + userClaimDetails, batches, storageUnits);
      setActiveReport(created);
      setActiveTab('rumors');
      setClaimSubmitted(false);
      setUserClaimTitle('');
      setUserClaimDetails('');
    }, 1200);
  };

  const getVerdictBadge = (verdict: RumorFactCheckReport['verdict']) => {
    switch (verdict) {
      case 'DEBUNKED_FALSE_RUMOR':
        return {
          label: 'FALSE / DEBUNKED RUMOR',
          bg: 'bg-[#ECFDF5] text-[#2D5A27] border-[#A7F3D0]',
          icon: ShieldCheck
        };
      case 'VERIFIED_TRUE':
        return {
          label: 'OFFICIALLY VERIFIED TRUE',
          bg: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
          icon: CheckCircle2
        };
      case 'COORDINATED_SMEAR_ATTACK':
        return {
          label: 'COORDINATED FAKE SMEAR ATTACK',
          bg: 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]',
          icon: AlertTriangle
        };
      default:
        return {
          label: 'UNDER MULTI-PARTY INVESTIGATION',
          bg: 'bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]',
          icon: Info
        };
    }
  };

  const verdictInfo = getVerdictBadge(activeReport.verdict);
  const VerdictIcon = verdictInfo.icon;

  return (
    <div className="space-y-4 sm:space-y-6 pb-20">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-[#2D5A27] to-[#1E3A1D] text-white rounded-3xl p-5 sm:p-7 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-2xl -mr-20 -mt-20 pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white/90 text-xs font-bold mb-2.5 backdrop-blur-xs">
              <Shield className="w-3.5 h-3.5 text-[#A7F3D0]" />
              <span>SatyaTrace Multi-Party Truth Engine</span>
            </div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight">
              {t('truthGuardTitle')}
            </h1>
            <p className="text-xs sm:text-sm text-white/80 max-w-2xl mt-1 leading-relaxed">
              {t('truthGuardSubtitle')}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('forensics')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'forensics'
                  ? 'bg-white text-[#2D5A27] shadow-md'
                  : 'bg-white/15 hover:bg-white/25 text-white'
              }`}
            >
              <Fingerprint className="w-4 h-4" />
              <span>Smear Forensics</span>
            </button>

            <button
              onClick={() => setActiveTab('submit')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'submit'
                  ? 'bg-white text-[#2D5A27] shadow-md'
                  : 'bg-white/15 hover:bg-white/25 text-white'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Report Rumor</span>
            </button>
          </div>
        </div>

        {/* Search & Verification Input Bar */}
        <form onSubmit={handleSearch} className="mt-5 relative">
          <div className="relative flex items-center">
            <Search className="w-5 h-5 text-[#7A786E] absolute left-4 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('searchRumorPlaceholder')}
              className="w-full bg-white text-[#2D3129] pl-12 pr-28 sm:pr-36 py-3.5 rounded-2xl text-xs sm:text-sm shadow-md focus:outline-none focus:ring-2 focus:ring-[#A7F3D0] placeholder:text-[#9E9C91]"
            />
            <button
              type="submit"
              disabled={isAnalyzing}
              className="absolute right-2 top-2 bottom-2 px-3.5 sm:px-5 bg-[#4A7C44] hover:bg-[#2D5A27] text-white font-bold text-xs sm:text-sm rounded-xl transition flex items-center gap-1.5 shadow-sm disabled:opacity-50"
            >
              {isAnalyzing ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <span>{t('verifyClaimBtn')}</span>
              )}
            </button>
          </div>
        </form>

        {/* Quick Suggestion Chips */}
        <div className="mt-3 flex flex-wrap gap-2 text-xs">
          <span className="text-white/70 self-center text-[11px]">Trending claims:</span>
          {VERIFIED_RUMOR_DATABASE.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveReport(item);
                setActiveTab('rumors');
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition truncate max-w-[200px] sm:max-w-none ${
                activeReport.id === item.id
                  ? 'bg-white text-[#2D5A27] font-bold shadow-xs'
                  : 'bg-white/10 hover:bg-white/20 text-white/90'
              }`}
            >
              {item.category === 'GOVERNMENT_SCHEME' ? '🏛️ ' : item.category === 'BATCH_CONTAMINATION' ? '🍇 ' : '🍅 '}
              {item.claimTitle.split(' ')[0]} {item.claimTitle.split(' ')[1]}...
            </button>
          ))}
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex border-b border-[#E8E6DA] gap-4 text-xs sm:text-sm font-bold">
        <button
          onClick={() => setActiveTab('rumors')}
          className={`pb-2.5 transition border-b-2 flex items-center gap-1.5 ${
            activeTab === 'rumors'
              ? 'border-[#2D5A27] text-[#2D5A27]'
              : 'border-transparent text-[#7A786E] hover:text-[#2D3129]'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Active Fact-Check & Telemetry Proof</span>
        </button>

        <button
          onClick={() => setActiveTab('forensics')}
          className={`pb-2.5 transition border-b-2 flex items-center gap-1.5 ${
            activeTab === 'forensics'
              ? 'border-[#2D5A27] text-[#2D5A27]'
              : 'border-transparent text-[#7A786E] hover:text-[#2D3129]'
          }`}
        >
          <Fingerprint className="w-4 h-4" />
          <span>Astroturfing & Smear Attack Forensics</span>
        </button>

        <button
          onClick={() => setActiveTab('submit')}
          className={`pb-2.5 transition border-b-2 flex items-center gap-1.5 ${
            activeTab === 'submit'
              ? 'border-[#2D5A27] text-[#2D5A27]'
              : 'border-transparent text-[#7A786E] hover:text-[#2D3129]'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Submit Claim for Verification</span>
        </button>
      </div>

      {/* TAB 1: RUMOR FACT CHECK & EVIDENCE AUDIT */}
      {activeTab === 'rumors' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Left 2 Cols: Main Truth Report */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-3xl border border-[#E8E6DA] p-5 sm:p-6 shadow-xs space-y-4">
              {/* Verdict Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-[#E8E6DA] pb-4">
                <div className="flex items-center gap-2.5">
                  <div className={`px-3 py-1.5 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 ${verdictInfo.bg}`}>
                    <VerdictIcon className="w-4 h-4" />
                    <span>{verdictInfo.label}</span>
                  </div>
                  <span className="text-[11px] font-bold text-[#7A786E]">
                    Confidence: {activeReport.confidenceScore}%
                  </span>
                </div>

                <button
                  onClick={() => setShowShareCard(!showShareCard)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#25D366]/10 text-[#059669] hover:bg-[#25D366]/20 font-bold text-xs border border-[#25D366]/30 transition"
                >
                  <Share2 className="w-3.5 h-3.5 text-[#25D366]" />
                  <span>{t('whatsappShareCard')}</span>
                </button>
              </div>

              {/* Shareable Card Dropdown */}
              {showShareCard && (
                <div className="my-3 animate-fadeIn">
                  <ShareableTruthCard report={activeReport} />
                </div>
              )}

              {/* Title & Viral Claim Box */}
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-[#2D3129] leading-snug">
                  {activeReport.claimTitle}
                </h2>
                
                <div className="mt-2.5 bg-[#FFF9F0] border border-[#F5E6D3] rounded-2xl p-3.5 text-xs text-[#7A786E]">
                  <div className="flex items-center gap-1.5 text-[#B07A2A] font-bold text-[11px] uppercase tracking-wider mb-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Circulating Viral Claim / WhatsApp Forward:</span>
                  </div>
                  <p className="italic text-[#2D3129] font-medium leading-relaxed">
                    "{activeReport.rawClaimText}"
                  </p>
                </div>
              </div>

              {/* Official Truth Summary */}
              <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-2xl p-4 text-xs sm:text-sm">
                <div className="flex items-center gap-1.5 text-[#2D5A27] font-bold text-xs uppercase tracking-wider mb-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#2D5A27]" />
                  <span>Official Verified Truth:</span>
                </div>
                <p className="text-[#1E3A1D] font-medium leading-relaxed">
                  {activeReport.summary}
                </p>
              </div>

              {/* Detailed Technical Analysis */}
              <div className="space-y-1.5 text-xs text-[#7A786E] leading-relaxed">
                <h4 className="font-bold text-[#2D3129] uppercase tracking-wider text-[11px]">
                  Corroborated Telemetry & Forensic Findings:
                </h4>
                <p className="text-[#2D3129]/90 bg-[#FDFCF8] p-3 rounded-xl border border-[#E8E6DA]">
                  {activeReport.detailedAnalysis}
                </p>
              </div>

              {/* Cryptographic Evidence Items */}
              <div className="space-y-2.5 pt-2">
                <h4 className="font-bold text-[#2D3129] text-xs uppercase tracking-wider flex items-center justify-between">
                  <span>Cryptographic Proof Documents & Telemetry Links</span>
                  <span className="text-[11px] text-[#7A786E] font-normal">
                    {activeReport.evidenceItems.length} verified attestations
                  </span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeReport.evidenceItems.map((ev, i) => (
                    <div key={i} className="bg-[#FDFCF8] border border-[#E8E6DA] rounded-2xl p-3 text-xs space-y-1 hover:border-[#4A7C44] transition">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#2D3129]">{ev.title}</span>
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]">
                          PASSED
                        </span>
                      </div>
                      <p className="text-[11px] text-[#7A786E]">Source: {ev.source}</p>
                      <p className="text-[11px] text-[#2D3129]">{ev.details}</p>
                      <div className="pt-1 flex items-center justify-between text-[10px] text-[#7A786E] font-mono">
                        <span>Ref: {ev.documentNumberOrHash}</span>
                        <span>{ev.verifiedAt}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Official Attestation Footer */}
              <div className="border-t border-[#E8E6DA] pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#7A786E]">
                <div className="flex items-center gap-1.5 font-mono">
                  <Fingerprint className="w-3.5 h-3.5 text-[#4A7C44]" />
                  <span>Attestation Hash: {activeReport.attestationHash}</span>
                </div>
                {activeReport.officialRefUrl && (
                  <a
                    href={activeReport.officialRefUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#2D5A27] font-bold hover:underline"
                  >
                    <span>Official Portal</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right 1 Col: Known Database & Fast Fact-Check List */}
          <div className="space-y-4">
            <div className="bg-white rounded-3xl border border-[#E8E6DA] p-4 sm:p-5 shadow-xs space-y-3">
              <h3 className="font-bold text-sm text-[#2D3129] flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-[#4A7C44]" />
                <span>Verified Claims Registry</span>
              </h3>
              <p className="text-xs text-[#7A786E]">
                Curated library of debunked rumors and official ministry attestations.
              </p>

              <div className="space-y-2.5">
                {VERIFIED_RUMOR_DATABASE.map((item) => {
                  const isSelected = activeReport.id === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveReport(item);
                        setShowShareCard(false);
                      }}
                      className={`w-full text-left p-3 rounded-2xl border transition text-xs space-y-1.5 ${
                        isSelected
                          ? 'bg-[#ECFDF5] border-[#2D5A27] shadow-xs'
                          : 'bg-[#FDFCF8] border-[#E8E6DA] hover:bg-[#F2F1E9]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          item.category === 'GOVERNMENT_SCHEME'
                            ? 'bg-[#FAF5FF] text-[#6B21A8]'
                            : 'bg-[#ECFDF5] text-[#2D5A27]'
                        }`}>
                          {item.category.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] text-[#7A786E]">
                          {item.reportedByCount} reports
                        </span>
                      </div>
                      <p className="font-bold text-[#2D3129] line-clamp-2">
                        {item.claimTitle}
                      </p>
                      <p className="text-[11px] text-[#7A786E] line-clamp-1">
                        {item.summary}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* FPO Truth Shield Tip */}
            <div className="bg-[#FFF9F0] border border-[#F5E6D3] rounded-3xl p-4 text-xs text-[#7A786E] space-y-2">
              <div className="flex items-center gap-2 text-[#B07A2A] font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>Farmer & FPO Protection</span>
              </div>
              <p className="leading-relaxed">
                If a false WhatsApp rumor is hurting your produce sales, generate a <strong>SatyaTrace Fact Card</strong> and forward it directly into regional mandi groups to restore buyer trust instantly.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ASTROTURFING & SMEAR ATTACK FORENSICS */}
      {activeTab === 'forensics' && (
        <div className="bg-white rounded-3xl border border-[#E8E6DA] p-5 sm:p-7 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8E6DA] pb-4">
            <div>
              <h2 className="text-lg font-bold text-[#2D3129] flex items-center gap-2">
                <Fingerprint className="w-5 h-5 text-[#2D5A27]" />
                <span>{t('forensicsSmearTitle')}</span>
              </h2>
              <p className="text-xs text-[#7A786E] mt-0.5">
                AI & Cryptographic defense against coordinated fake complaints, malicious reviews, and competitor astroturfing.
              </p>
            </div>

            <button
              onClick={handleRunSmearForensics}
              disabled={isAnalyzing}
              className="px-4 py-2.5 rounded-xl bg-[#2D5A27] hover:bg-[#1E3A1D] text-white font-bold text-xs shadow-sm transition flex items-center gap-2 disabled:opacity-50"
            >
              {isAnalyzing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Fingerprint className="w-4 h-4" />}
              <span>{t('runSmearAuditBtn')}</span>
            </button>
          </div>

          {/* Forensics Results or Empty Banner */}
          {forensicsResult ? (
            <div className="space-y-4 animate-fadeIn">
              <div className={`p-4 sm:p-5 rounded-2xl border ${
                forensicsResult.isAstroturfedOrFake
                  ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                  : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]'
              }`}>
                <div className="flex items-center gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-[#DC2626]" />
                  <h3 className="font-extrabold text-sm sm:text-base">
                    THREAT LEVEL: {forensicsResult.threatLevel.replace('_', ' ')}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm font-semibold mt-1.5 leading-relaxed">
                  {forensicsResult.detectedPattern}
                </p>
              </div>

              {/* Evidence Points */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {forensicsResult.evidencePoints.map((pt, idx) => (
                  <div key={idx} className="bg-[#FDFCF8] border border-[#E8E6DA] rounded-xl p-3 text-xs space-y-1">
                    <div className="flex items-center gap-1.5 text-[#2D5A27] font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Forensic Audit #{idx + 1}</span>
                    </div>
                    <p className="text-[#2D3129]">{pt}</p>
                  </div>
                ))}
              </div>

              {/* Automated Defense Quarantine Action */}
              <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-2xl p-4 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#2D5A27] uppercase tracking-wider text-[11px]">
                    Automated Defense Shield Applied:
                  </span>
                  <span className="px-2 py-0.5 bg-[#2D5A27] text-white text-[10px] font-bold rounded-full">
                    QUARANTINE ACTIVE
                  </span>
                </div>
                <p className="text-[#1E3A1D] leading-relaxed">
                  {forensicsResult.recommendedDefenseAction}
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-10 bg-[#FDFCF8] rounded-2xl border border-dashed border-[#E8E6DA] space-y-3">
              <Fingerprint className="w-12 h-12 text-[#9E9C91] mx-auto opacity-50" />
              <div>
                <h4 className="font-bold text-sm text-[#2D3129]">No Active Smear Pattern Detected</h4>
                <p className="text-xs text-[#7A786E] max-w-md mx-auto mt-1">
                  Click <strong>"{t('runSmearAuditBtn')}"</strong> to scan incoming complaints, reviews, and sensor reports for burst anomalies and signature forgery.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SUBMIT SUSPICIOUS FORWARD FOR VERIFICATION */}
      {activeTab === 'submit' && (
        <div className="bg-white rounded-3xl border border-[#E8E6DA] p-5 sm:p-7 shadow-xs max-w-2xl mx-auto space-y-4">
          <div>
            <h2 className="text-lg font-bold text-[#2D3129]">Report a Suspicious Forward or Claim</h2>
            <p className="text-xs text-[#7A786E] mt-0.5">
              Paste viral messages from WhatsApp groups or social media to trigger immediate multi-party telemetry verification.
            </p>
          </div>

          <form onSubmit={handleUserSubmitClaim} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-[#2D3129] mb-1">
                Claim Headline / Topic *
              </label>
              <input
                type="text"
                required
                value={userClaimTitle}
                onChange={(e) => setUserClaimTitle(e.target.value)}
                placeholder="e.g. Warning about tomato blight in Pune or fake subsidy scheme"
                className="w-full bg-[#FDFCF8] border border-[#E8E6DA] rounded-xl px-3.5 py-2.5 text-xs text-[#2D3129] focus:outline-none focus:ring-2 focus:ring-[#4A7C44]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2D3129] mb-1">
                Full Forward Text / Audio Transcript *
              </label>
              <textarea
                required
                rows={4}
                value={userClaimDetails}
                onChange={(e) => setUserClaimDetails(e.target.value)}
                placeholder="Paste full WhatsApp message text or describe the claim..."
                className="w-full bg-[#FDFCF8] border border-[#E8E6DA] rounded-xl p-3 text-xs text-[#2D3129] focus:outline-none focus:ring-2 focus:ring-[#4A7C44]"
              />
            </div>

            <button
              type="submit"
              disabled={claimSubmitted}
              className="w-full py-3 rounded-xl bg-[#4A7C44] hover:bg-[#2D5A27] text-white font-bold text-xs shadow-sm transition flex items-center justify-center gap-2"
            >
              {claimSubmitted ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Corroborating Telemetry & NABL Databases...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Submit Claim for Instant Cryptographic Fact Check</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
