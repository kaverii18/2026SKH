import React, { useState } from 'react';
import { RumorFactCheckReport } from '../../utils/truthVerificationEngine';
import { useApp } from '../../context/AppContext';
import { Share2, Check, Copy, ShieldCheck, AlertTriangle, ExternalLink, Sparkles } from 'lucide-react';

interface ShareableTruthCardProps {
  report: RumorFactCheckReport;
  onClose?: () => void;
}

export const ShareableTruthCard: React.FC<ShareableTruthCardProps> = ({ report, onClose }) => {
  const { language } = useApp();
  const [copied, setCopied] = useState(false);
  const [selectedLang, setSelectedLang] = useState<'en' | 'hi' | 'mr'>(language);

  const textToShare = report.debunkedWhatsAppCardText[selectedLang] || report.debunkedWhatsAppCardText.en;

  const handleCopy = () => {
    navigator.clipboard.writeText(textToShare);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleOpenWhatsApp = () => {
    const encoded = encodeURIComponent(textToShare);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, '_blank');
  };

  const isDebunked = report.verdict === 'DEBUNKED_FALSE_RUMOR' || report.verdict === 'COORDINATED_SMEAR_ATTACK';

  return (
    <div className="bg-white rounded-2xl border border-[#E8E6DA] p-4 sm:p-5 shadow-md">
      <div className="flex items-center justify-between border-b border-[#E8E6DA] pb-3 mb-3">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white ${
            isDebunked ? 'bg-[#2D5A27]' : 'bg-[#4A7C44]'
          }`}>
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#7A786E]">
              Official Fact-Check Card
            </h4>
            <p className="text-xs font-semibold text-[#2D3129]">
              SatyaTrace Cryptographic Verification
            </p>
          </div>
        </div>

        {/* Language selector for card */}
        <div className="flex bg-[#F2F1E9] p-0.5 rounded-lg border border-[#E8E6DA] text-[11px] font-semibold">
          <button
            onClick={() => setSelectedLang('en')}
            className={`px-2 py-0.5 rounded-md transition ${selectedLang === 'en' ? 'bg-white shadow-xs text-[#2D5A27]' : 'text-[#7A786E]'}`}
          >
            EN
          </button>
          <button
            onClick={() => setSelectedLang('hi')}
            className={`px-2 py-0.5 rounded-md transition ${selectedLang === 'hi' ? 'bg-white shadow-xs text-[#2D5A27]' : 'text-[#7A786E]'}`}
          >
            हिंदी
          </button>
          <button
            onClick={() => setSelectedLang('mr')}
            className={`px-2 py-0.5 rounded-md transition ${selectedLang === 'mr' ? 'bg-white shadow-xs text-[#2D5A27]' : 'text-[#7A786E]'}`}
          >
            मराठी
          </button>
        </div>
      </div>

      {/* WhatsApp Message Preview Bubble */}
      <div className="bg-[#EBF7EE] border border-[#CDEBD4] rounded-xl p-3.5 text-xs text-[#1E3A1D] whitespace-pre-wrap font-mono relative overflow-hidden shadow-inner">
        <div className="absolute top-2 right-2 flex items-center gap-1 text-[10px] font-bold text-[#059669] bg-white/80 px-2 py-0.5 rounded-full">
          <span>🟢 WhatsApp Ready</span>
        </div>
        {textToShare}
      </div>

      {/* Action buttons */}
      <div className="grid grid-cols-2 gap-2.5 mt-3.5">
        <button
          onClick={handleCopy}
          className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#F2F1E9] hover:bg-[#E8E6DA] text-[#2D3129] font-bold text-xs border border-[#E8E6DA] transition"
        >
          {copied ? <Check className="w-4 h-4 text-[#059669]" /> : <Copy className="w-4 h-4 text-[#7A786E]" />}
          <span>{copied ? 'Copied to Clipboard!' : 'Copy Formatted Text'}</span>
        </button>

        <button
          onClick={handleOpenWhatsApp}
          className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-bold text-xs shadow-sm transition"
        >
          <Share2 className="w-4 h-4" />
          <span>Forward to WhatsApp</span>
        </button>
      </div>

      <div className="mt-2.5 flex items-center justify-between text-[10px] text-[#7A786E] px-1">
        <span>Attestation: {report.attestationHash.substring(0, 16)}...</span>
        <span>Verified by {report.officialEntity.split('/')[0]}</span>
      </div>
    </div>
  );
};
