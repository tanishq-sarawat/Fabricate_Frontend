import React, { useState, useEffect } from 'react';
import {
  Mail,
  RefreshCw,
  Search,
  Clock,
  Building2,
  X,
  Inbox,
  ExternalLink,
} from 'lucide-react';
import { getMyInquiries } from '../../services/marketplaceService';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';

const formatTimestamp = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getSenderLabel = (inquiry) =>
  inquiry.brandName ||
  inquiry.brand?.companyName ||
  inquiry.brand?.name ||
  inquiry.brandEmail ||
  inquiry.brand?.email ||
  inquiry.senderEmail ||
  'Verified Brand Partner';

const getSenderEmail = (inquiry) =>
  inquiry.brandEmail || inquiry.brand?.email || inquiry.senderEmail || null;

export const Inquiries = () => {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInquiry, setSelectedInquiry] = useState(null);

  const fetchInquiries = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getMyInquiries();
      setInquiries(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          'Failed to load incoming inquiries'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  const filteredInquiries = inquiries.filter((inq) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const subject = (inq.subject || '').toLowerCase();
    const message = (inq.message || '').toLowerCase();
    const sender = getSenderLabel(inq).toLowerCase();
    return subject.includes(q) || message.includes(q) || sender.includes(q);
  });

  return (
    <div className="space-y-6 font-sans max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-light text-[#111111] tracking-tight">
              Brand Inquiries
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-[#f8f8f7] border border-[#e8e8e5] text-xs font-medium text-[#111111]">
              {inquiries.length} {inquiries.length === 1 ? 'Inquiry' : 'Inquiries'}
            </span>
          </div>
          <p className="text-[#888880] text-xs sm:text-sm font-normal">
            Direct procurement messages and technical inquiries sent by brands to your facility.
          </p>
        </div>

        <button
          onClick={fetchInquiries}
          disabled={loading}
          className="btn-keychain-secondary text-xs py-2 px-4 cursor-pointer gap-2 self-start md:self-auto disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
          <X size={15} className="text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Search Bar */}
      <div className="keychain-card p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#888880]">
            <Search size={15} />
          </span>
          <input
            type="text"
            placeholder="Filter by subject, message, or brand..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full glass-input pl-10 pr-4 py-2 text-xs font-normal"
          />
        </div>
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="btn-keychain-secondary text-xs py-2 px-3 cursor-pointer"
          >
            Clear
          </button>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="py-16 flex flex-col justify-center items-center text-[#888880] text-sm space-y-2">
          <RefreshCw size={24} className="animate-spin text-[#f5cb39]" />
          <span>Loading incoming inquiries...</span>
        </div>
      ) : filteredInquiries.length === 0 ? (
        <div className="keychain-card p-12 text-center text-[#888880] space-y-3">
          <Inbox size={38} className="mx-auto text-stone-300 mb-2" />
          <h3 className="font-light text-base text-[#111111]">
            {inquiries.length === 0
              ? 'No brand inquiries yet.'
              : 'No inquiries match your filter.'}
          </h3>
          <p className="text-xs text-[#888880] font-normal max-w-sm mx-auto">
            {inquiries.length === 0
              ? 'When brands contact your facility from the Supplier Marketplace, their messages will appear here.'
              : 'Try clearing or adjusting your search query.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredInquiries.map((inquiry, idx) => {
            const sender = getSenderLabel(inquiry);
            const senderEmail = getSenderEmail(inquiry);
            const timestamp = formatTimestamp(
              inquiry.createdAt || inquiry.timestamp || inquiry.sentAt
            );

            return (
              <div
                key={inquiry.id ?? idx}
                onClick={() => setSelectedInquiry(inquiry)}
                className="keychain-card keychain-card-hover p-5 flex flex-col justify-between space-y-4 cursor-pointer group"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-[#fef9c3] border border-[#fef08a] flex items-center justify-center text-[#854d0e] shrink-0">
                        <Mail size={16} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-medium text-[#111111] truncate group-hover:text-black">
                          {inquiry.subject || 'Untitled Inquiry'}
                        </h3>
                        <div className="flex items-center gap-1.5 text-xs text-[#888880]">
                          <Building2 size={12} className="shrink-0" />
                          <span className="truncate">{sender}</span>
                        </div>
                      </div>
                    </div>

                    {inquiry.id && (
                      <span className="text-[11px] font-mono text-[#888880] bg-[#f8f8f7] border border-[#e8e8e5] px-2 py-0.5 rounded-md shrink-0">
                        #INQ-{inquiry.id}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-[#555550] font-normal leading-relaxed line-clamp-3">
                    {inquiry.message}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#e8e8e5] flex items-center justify-between text-[11px] text-[#888880]">
                  <span className="inline-flex items-center gap-1">
                    <Clock size={12} />
                    <span>{timestamp || 'Received'}</span>
                  </span>
                  <span className="font-medium text-[#111111] group-hover:underline">
                    {senderEmail ? 'View & Reply' : 'View Details'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Inquiry Detail Modal */}
      {selectedInquiry && (
        <Modal
          isOpen={!!selectedInquiry}
          onClose={() => setSelectedInquiry(null)}
          title={selectedInquiry.subject || 'Brand Inquiry'}
        >
          <div className="space-y-4 font-sans">
            <div className="p-4 rounded-xl bg-[#f8f8f7] border border-[#e8e8e5] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-[#888880] uppercase">
                  From
                </span>
                <span className="text-xs font-medium text-[#111111]">
                  {getSenderLabel(selectedInquiry)}
                </span>
              </div>
              {getSenderEmail(selectedInquiry) && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-[#888880] uppercase">
                    Contact Email
                  </span>
                  <span className="text-xs font-normal text-[#111111]">
                    {getSenderEmail(selectedInquiry)}
                  </span>
                </div>
              )}
              {(selectedInquiry.createdAt ||
                selectedInquiry.timestamp ||
                selectedInquiry.sentAt) && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-medium text-[#888880] uppercase">
                    Received
                  </span>
                  <span className="text-xs font-normal text-[#111111]">
                    {formatTimestamp(
                      selectedInquiry.createdAt ||
                        selectedInquiry.timestamp ||
                        selectedInquiry.sentAt
                    )}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <h4 className="text-[11px] font-medium text-[#888880] uppercase tracking-wider">
                Message & Requirements
              </h4>
              <div className="p-4 rounded-xl bg-white border border-[#e8e8e5] text-xs text-[#111111] leading-relaxed whitespace-pre-wrap">
                {selectedInquiry.message}
              </div>
            </div>

            <div className="pt-3 border-t border-[#e8e8e5] flex justify-end gap-3">
              <Button
                variant="secondary"
                size="md"
                onClick={() => setSelectedInquiry(null)}
              >
                Close
              </Button>
              {getSenderEmail(selectedInquiry) && (
                <a
                  href={`mailto:${getSenderEmail(selectedInquiry)}?subject=${encodeURIComponent(
                    `Re: ${selectedInquiry.subject || 'Fabricate Inquiry'}`
                  )}`}
                  className="btn-keychain-primary text-xs py-2 px-4 inline-flex items-center gap-1.5"
                >
                  <ExternalLink size={14} />
                  <span>Reply via Email</span>
                </a>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default Inquiries;
