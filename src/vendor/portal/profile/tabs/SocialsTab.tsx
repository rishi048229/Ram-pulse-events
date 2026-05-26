import React, { useState } from 'react';
import { Star, MessageSquare, Send } from 'lucide-react';
import { MOCK_REVIEWS } from '../profileMockData';

export const SocialsTab: React.FC = () => {
  const [reviewsList, setReviewsList] = useState(MOCK_REVIEWS);
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  // Rating breakdowns
  const totalReviewsCount = reviewsList.length;
  const ratingBreakdowns = [
    { stars: 5, percentage: 66, count: 2 },
    { stars: 4, percentage: 34, count: 1 },
    { stars: 3, percentage: 0, count: 0 },
    { stars: 2, percentage: 0, count: 0 },
    { stars: 1, percentage: 0, count: 0 },
  ];

  const handleReplySubmit = (reviewId: string) => {
    if (!replyText.trim()) return;

    // Update reviews local array state
    setReviewsList(prev => prev.map(rev => {
      if (rev.id === reviewId) {
        return {
          ...rev,
          reply: replyText.trim()
        };
      }
      return rev;
    }));

    setReplyText('');
    setActiveReplyId(null);
  };

  return (
    <div className="space-y-6">

      {/* 1. AVERAGE RATING BAR CHART BREAKDOWN */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-5">
        <div className="pb-3 border-b border-slate-50">
          <h3 className="font-extrabold text-slate-800 text-sm tracking-tight italic">
            Reviews & Ratings
          </h3>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed mt-0.5">
            Analyze and reply to customer testimonials.
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-8 p-4 bg-slate-50/50 rounded-xl border border-slate-100">
          
          {/* Big Rating Summary */}
          <div className="text-center shrink-0 space-y-1">
            <span className="text-4xl font-extrabold text-slate-800 italic">4.8</span>
            <div className="flex items-center gap-0.5 justify-center text-yellow-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={15} className="fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none pt-1">
              {totalReviewsCount} customer ratings
            </p>
          </div>

          {/* Bar Chart Breakdown list */}
          <div className="flex-1 w-full space-y-2 text-[10px] font-semibold text-slate-500">
            {ratingBreakdowns.map((row, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="w-6 text-right shrink-0">{row.stars} ★</span>
                <div className="flex-1 h-2 bg-slate-200/60 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-yellow-400 rounded-full transition-all duration-500"
                    style={{ width: `${row.percentage}%` }}
                  />
                </div>
                <span className="w-10 text-slate-400 text-[9px] font-bold uppercase tracking-wider text-right">
                  {row.count} ({row.percentage}%)
                </span>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* 2. REVIEWS DIRECT LIST & INLINE REPLIES */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block pb-1 border-b border-slate-100">
          Recent Customer Testimonials ({reviewsList.length})
        </span>

        <div className="divide-y divide-slate-100">
          {reviewsList.map(rev => (
            <div key={rev.id} className="py-4 space-y-3 text-xs font-semibold text-slate-700">
              
              {/* Header: Customer and Stars */}
              <div className="flex justify-between items-start gap-3">
                <div>
                  <h4 className="text-slate-800 font-bold text-[12px] leading-snug">
                    {rev.customerName}
                  </h4>
                  <span className="text-[9px] text-slate-400 font-semibold block mt-0.5">
                    Reviewed on {new Date(rev.date).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
                
                <div className="flex items-center gap-0.5 text-yellow-400 shrink-0">
                  {Array.from({ length: 5 }).map((_, starI) => (
                    <Star 
                      key={starI} 
                      size={12} 
                      className={starI < rev.rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-200'} 
                    />
                  ))}
                </div>
              </div>

              {/* Review Text */}
              <p className="text-slate-500 font-medium leading-relaxed italic text-[11px]">
                "{rev.text}"
              </p>

              {/* Vendor Reply Bubble if exists */}
              {rev.reply ? (
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-[10px] space-y-1">
                  <span className="font-black text-[#D85A30] uppercase tracking-wider block">
                    Your Response:
                  </span>
                  <p className="text-slate-600 font-semibold italic leading-relaxed">
                    "{rev.reply}"
                  </p>
                </div>
              ) : (
                /* Inline Reply Form trigger */
                <div className="pt-1">
                  {activeReplyId === rev.id ? (
                    <div className="space-y-2">
                      <textarea
                        rows={2}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[11px] font-semibold placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all resize-none leading-relaxed"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder={`Write your professional response to ${rev.customerName}...`}
                      />
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => { setActiveReplyId(null); setReplyText(''); }}
                          className="px-3 py-1.5 hover:bg-slate-100 rounded-lg text-[9px] font-black uppercase tracking-wider"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleReplySubmit(rev.id)}
                          className="px-3 py-1.5 bg-[#D85A30] hover:bg-[#c24e28] text-white rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-1 shadow-sm"
                        >
                          <Send size={10} />
                          <span>Submit Reply</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setActiveReplyId(rev.id)}
                      className="px-3 py-1.5 bg-slate-50 hover:bg-orange-50/60 border border-slate-200/50 hover:border-orange-200 text-slate-500 hover:text-[#D85A30] rounded-lg text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-1 shadow-sm"
                    >
                      <MessageSquare size={11} />
                      <span>Reply Inline</span>
                    </button>
                  )}
                </div>
              )}

            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
