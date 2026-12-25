import { useEffect, useState } from 'react';
import { trainingService, TrainingRegistrationStatus } from '../services/trainingService';
import { mailService } from '../services/mailService';

const REVIEW_NOTICE_STORAGE_KEY = 'training-review-notice-seen';

const getSeenReviewNoticeIds = (userId?: number | string | null): Set<string> => {
  if (userId == null) return new Set();
  try {
    const raw = localStorage.getItem(`${REVIEW_NOTICE_STORAGE_KEY}:${userId}`);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.map(String) : []);
  } catch {
    return new Set();
  }
};

const markReviewNoticeSeen = (userId: number | string, registrationId: number | string) => {
  const seen = getSeenReviewNoticeIds(userId);
  seen.add(String(registrationId));
  localStorage.setItem(`${REVIEW_NOTICE_STORAGE_KEY}:${userId}`, JSON.stringify(Array.from(seen)));
};

export function useUserNotifications(userId?: number) {
  const [reviewNotice, setReviewNotice] = useState<TrainingRegistrationStatus | null>(null);
  const [unreadMailCount, setUnreadMailCount] = useState(0);

  useEffect(() => {
    if (!userId) {
      setReviewNotice(null);
      setUnreadMailCount(0);
      return;
    }

    let cancelled = false;
    const loadReviewNotice = () => {
      trainingService.listMyRegistrations()
        .then((items) => {
          if (cancelled) return;
          const seen = getSeenReviewNoticeIds(userId);
          const pendingNotice = (items || []).find((item) => {
            const reviewedByAdmin = item.reviewAt && (item.reviewStatus === '2' || item.reviewStatus === '-1');
            return Boolean(reviewedByAdmin) && !seen.has(String(item.id));
          });
          setReviewNotice((current) => current || pendingNotice || null);
        })
        .catch(() => {
          /* 审核提示失败不影响页面主流程 */
        });
    };

    const loadUnreadMail = () => {
      mailService.unreadCount()
        .then((result) => {
          if (!cancelled) setUnreadMailCount(result?.unreadCount || 0);
        })
        .catch(() => {
          /* 未读数失败不影响页面主流程 */
        });
    };

    loadReviewNotice();
    loadUnreadMail();
    const onMailChanged = () => loadUnreadMail();
    window.addEventListener('mail:changed', onMailChanged);
    const timer = window.setInterval(() => {
      loadReviewNotice();
      loadUnreadMail();
    }, 30000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener('mail:changed', onMailChanged);
    };
  }, [userId]);

  const closeReviewNotice = () => {
    if (userId && reviewNotice?.id != null) {
      markReviewNoticeSeen(userId, reviewNotice.id);
    }
    setReviewNotice(null);
  };

  return { reviewNotice, closeReviewNotice, unreadMailCount };
}
