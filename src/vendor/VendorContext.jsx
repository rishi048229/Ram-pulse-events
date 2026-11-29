import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { apiError, apiErrorCode } from '../utils/api';
import { mapBookingsFromApi } from './utils/bookingMapper';
import { mapConversationFromApi } from './utils/messageMapper';

const VendorContext = createContext(null);

function normalizeVendor(data) {
  if (!data) return null;
  const social = data.social_links || {};
  return {
    ...data,
    userId: data.userId || data.user_id || (data.role === 'vendor' ? undefined : data.id),
    vendorProfileId: data.vendorProfileId || data.vendor_id || (data.business_name ? data.id : undefined),
    created_at: data.created_at || data.account_created_at || null,
    onboarding_completed: data.onboarding_completed === true || data.onboarding_completed === 'true',
    service_areas: data.service_areas || [],
    event_types_covered: data.event_types_covered || [],
    social_links: social,
    instagramUrl: social.instagram || data.instagramUrl || '',
    facebookUrl: social.facebook || data.facebookUrl || '',
    youtubeUrl: social.youtube || data.youtubeUrl || '',
    websiteUrl: social.website || data.websiteUrl || '',
  };
}

export function VendorProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem('token'));

  const [vendor, setVendor] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? normalizeVendor(JSON.parse(savedUser)) : null;
  });

  const [bookings, setBookings] = useState([]);
  const [messages, setMessages] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [analyticsOverview, setAnalyticsOverview] = useState(null);
  const [leaderboard, setLeaderboard] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(() => !!localStorage.getItem('token'));
  const [loadingBookings, setLoadingBookings] = useState(false);

  const logout = useCallback(() => {
    setIsLoggedIn(false);
    setVendor(null);
    setBookings([]);
    setMessages([]);
    setMonthlyData([]);
    setAnalyticsOverview(null);
    setLeaderboard(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }, []);

  const refreshBookings = useCallback(async () => {
    if (!localStorage.getItem('token')) return;
    setLoadingBookings(true);
    try {
      const { data } = await api.get('/bookings/my');
      setBookings(mapBookingsFromApi(data.bookings || []));
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  const refreshMessages = useCallback(async (vendorUserId) => {
    if (!localStorage.getItem('token')) return;
    try {
      const { data } = await api.get('/messages/conversations');
      const mapped = (data.conversations || []).map((c) =>
        mapConversationFromApi(c, vendorUserId)
      );
      setMessages(mapped);
    } catch (err) {
      console.error('Failed to fetch messages:', err);
    }
  }, []);

  const loadMessageThread = useCallback(async (partnerId, vendorUserId) => {
    try {
      const { data } = await api.get(`/messages/thread/${partnerId}`);
      const threadMessages = (data.messages || []).map((m) => ({
        id: m.id,
        sender: m.sender_id === vendorUserId ? 'vendor' : 'customer',
        text: m.message_text,
        time: new Date(m.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sentAt: m.sent_at,
      }));
      setMessages((prev) =>
        prev.map((c) =>
          c.id === partnerId || c.partnerUserId === partnerId
            ? { ...c, messages: threadMessages, unread: 0 }
            : c
        )
      );
      return threadMessages;
    } catch (err) {
      console.error('Failed to load message thread:', err);
      return [];
    }
  }, []);

  const refreshDashboardStats = useCallback(async () => {
    if (!localStorage.getItem('token')) return;
    try {
      const [statsRes, revenueRes, overviewRes, leaderboardRes] = await Promise.all([
        api.get('/bookings/stats'),
        api.get('/analytics/revenue', { params: { period: '1Y' } }),
        api.get('/analytics/overview', { params: { period: '30D' } }),
        api.get('/analytics/leaderboard'),
      ]);

      const revenue = Number(statsRes.data.totalRevenue) || 0;
      const chartMonths = (revenueRes.data.currentYear || []).map((d) => ({
        month: d.month,
        bookings: 0,
        revenue: Number(d.revenue) || 0,
        views: 0,
      }));

      setMonthlyData(chartMonths.length > 0 ? chartMonths : []);
      setAnalyticsOverview(overviewRes.data);
      setLeaderboard(leaderboardRes.data);
      setVendor((prev) =>
        prev
          ? normalizeVendor({
              ...prev,
              totalEarnings: revenue,
              rating: prev.rating ?? statsRes.data.rating,
            })
          : prev
      );
    } catch (err) {
      console.error('Failed to fetch dashboard stats:', err);
    }
  }, []);

  useEffect(() => {
    const fetchAll = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      setLoadingProfile(true);
      try {
        const { data } = await api.get('/auth/me');
        const merged = normalizeVendor({
          ...data.user,
          ...(data.vendor || {}),
          userId: data.user.id,
          vendorProfileId: data.vendor?.id,
          created_at: data.user.created_at || data.vendor?.created_at,
        });
        setVendor(merged);
        localStorage.setItem('user', JSON.stringify(merged));

        await Promise.all([
          refreshBookings(),
          refreshMessages(data.user.id),
          refreshDashboardStats(),
        ]);
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
        } else {
          console.error('Failed to fetch user profile:', err);
        }
      } finally {
        setLoadingProfile(false);
      }
    };

    if (isLoggedIn) {
      fetchAll();
    }
  }, [isLoggedIn, logout, refreshBookings, refreshMessages, refreshDashboardStats]);

  const login = (userData) => {
    setIsLoggedIn(true);
    const data = normalizeVendor({
      ...userData,
      userId: userData?.userId || userData?.user_id,
      vendorProfileId: userData?.vendorProfileId || userData?.vendor_id,
      created_at: userData?.created_at || userData?.account_created_at,
    });
    setVendor(data);
    localStorage.setItem('user', JSON.stringify(data));
  };

  /**
   * Change a booking's status. Resolves to { ok, error, code } so screens can explain a
   * refusal (date already full, lead quota used up, event not happened yet...).
   */
  const changeBookingStatus = async (bookingId, newStatus) => {
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status: newStatus });
      // Accepting one request can waitlist others for the same date, so reload the list.
      await refreshBookings();
      return { ok: true };
    } catch (err) {
      console.error('Failed to update booking status:', err);
      return { ok: false, error: apiError(err, 'Failed to update booking status.'), code: apiErrorCode(err) };
    }
  };

  const updateBookingStatus = async (bookingId, newStatus) =>
    (await changeBookingStatus(bookingId, newStatus)).ok;

  const updateVendorProfile = (newData) => {
    setVendor((prev) => {
      const updated = normalizeVendor({ ...prev, ...newData });
      localStorage.setItem('user', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <VendorContext.Provider
      value={{
        isLoggedIn,
        vendor,
        bookings,
        messages,
        monthlyData,
        analyticsOverview,
        leaderboard,
        loadingProfile,
        loadingBookings,
        login,
        logout,
        updateBookingStatus,
        changeBookingStatus,
        setVendor,
        updateVendorProfile,
        setMessages,
        setBookings,
        refreshBookings,
        refreshMessages,
        loadMessageThread,
        refreshDashboardStats,
      }}
    >
      {children}
    </VendorContext.Provider>
  );
}

export function useVendor() {
  const ctx = useContext(VendorContext);
  if (!ctx) throw new Error('useVendor must be used within VendorProvider');
  return ctx;
}
