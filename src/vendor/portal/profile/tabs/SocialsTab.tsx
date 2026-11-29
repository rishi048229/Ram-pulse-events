import React, { useState, useEffect, useMemo } from 'react';
import { Star, MessageSquare, Send } from 'lucide-react';
import api from '../../../../utils/api';

type Review = {
  id: string;
  customerName: string;
  rating: number;
  text: string;
  date: string;
  reply?: string;
};

export const SocialsTab: React.FC = () => {
  const [reviewsList, setReviewsList] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/vendors/me/reviews');
        const mapped = (data.reviews || []).map((r: any) => ({
          id: r.id,
          customerName: r.customer_name || 'Customer',
          rating: r.rating,
          text: r.comment || '',
          date: r.created_at,
          reply: r.vendor_reply || '',
        }));
        setReviewsList(mapped);
      } catch (err) {
        console.error('Failed to load reviews:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const avgRating = useMemo(() => {
    if (reviewsList.length === 0) return 0;
    const sum = reviewsList.reduce((s, r) => s + r.rating, 0);
    return Math.round((sum / reviewsList.length) * 10) / 10;
  }, [reviewsList]);

  const ratingBreakdowns = useMemo(() => {
    const total = reviewsList.length || 1;
    return [5, 4, 3, 2, 1].map((stars) => {
      const count = reviewsList.filter((r) => r.rating === stars).length;
      return {
        stars,
        count,
        percentage: Math.round((count / total) * 100),
      };
    });
  }, [reviewsList]);

  const handleReplySubmit = async (reviewId: string) => {
    if (!replyText.trim()) return;
    try {
      await api.patch(`/vendors/me/reviews/${reviewId}/reply`, { reply: replyText.trim() });
      setReviewsList((prev) =>
        prev.map((rev) =>
          rev.id === reviewId ? { ...rev, reply: replyText.trim() } : rev
        )
      );
      setReplyText('');
      setActiveReplyId(null);
    } catch (err) {
      console.error('Failed to save reply:', err);
    }
  };

  if (loading) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-100 text-center text-sm text-slate-400">
        Loading reviews...
      </div>
    );
  }

  return (
    <div className="space-y-6">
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
          <div className="text-center shrink-0 space-y-1">
            <span className="text-4xl font-extrabold text-slate-800 italic">
              {reviewsList.length ? avgRating : '—'}
            </span>
            <div className="flex items-center gap-0.5 justify-center text-yellow-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={15} className="fill-yellow-400 text-yellow-400" />
              ))}
            </div>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none pt-1">
              {reviewsList.length} customer ratings
            </p>
          </div>

          <div className="flex-1 w-full space-y-2 text-[10px] font-semibold text-slate-500">
            {ratingBreakdowns.map((row) => (
              <div key={row.stars} className="flex items-center gap-3">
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

      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block pb-1 border-b border-slate-100">
          Recent Customer Testimonials ({reviewsList.length})
        </span>

        {reviewsList.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center">No reviews yet. Complete bookings to receive customer feedback.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {reviewsList.map((rev) => (
              <div key={rev.id} className="py-4 space-y-3 text-xs font-semibold text-slate-700">
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <h4 className="text-slate-800 font-bold text-[12px] leading-snug">{rev.customerName}</h4>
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

                <p className="text-slate-500 font-medium leading-relaxed italic text-[11px]">"{rev.text}"</p>

                {rev.reply ? (
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-[10px] space-y-1">
                    <span className="font-black text-[#D85A30] uppercase tracking-wider block">Your Response:</span>
                    <p className="text-slate-600 font-semibold italic leading-relaxed">"{rev.reply}"</p>
                  </div>
                ) : (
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
        )}
      </div>
    </div>
  );
};
