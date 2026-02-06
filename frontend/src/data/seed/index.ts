export { IMAGES, getRandomAvatar } from './images';
export { niches, pendingNiches } from './niches';
export { users, currentUser, adminUser } from './users';
export { reviews, allReviews } from './reviews';

import { Report, AuditLog, Notification, Comment } from '@/types/api';
import { users } from './users';
import { reviews } from './reviews';

export const reports: Report[] = [
  {
    id: '1',
    targetType: 'review',
    targetId: '5',
    reason: 'Spam or misleading content',
    details: 'This review appears to be promotional content for a competitor.',
    reporterId: '3',
    reporter: users[2],
    status: 'pending',
    createdAt: '2024-02-20T10:00:00Z',
  },
  {
    id: '2',
    targetType: 'comment',
    targetId: 'c1',
    reason: 'Harassment or hate speech',
    details: 'User is being abusive in the comments.',
    reporterId: '2',
    reporter: users[1],
    status: 'pending',
    createdAt: '2024-02-19T15:30:00Z',
  },
  {
    id: '3',
    targetType: 'user',
    targetId: '10',
    reason: 'Fake account',
    details: 'This account appears to be a bot posting fake reviews.',
    reporterId: '4',
    reporter: users[3],
    status: 'resolved',
    createdAt: '2024-02-18T09:00:00Z',
    resolvedAt: '2024-02-18T14:00:00Z',
    resolvedBy: '8',
    action: 'ban',
  },
];

export const auditLogs: AuditLog[] = [
  {
    id: '1',
    action: 'user.banned',
    targetType: 'user',
    targetId: '10',
    userId: '8',
    user: users[7],
    details: { reason: 'Spam account', reportId: '3' },
    createdAt: '2024-02-18T14:00:00Z',
  },
  {
    id: '2',
    action: 'niche.approved',
    targetType: 'niche',
    targetId: '20',
    userId: '8',
    user: users[7],
    details: { nicheName: 'Desk Setups' },
    createdAt: '2024-02-17T11:00:00Z',
  },
  {
    id: '3',
    action: 'review.hidden',
    targetType: 'review',
    targetId: '15',
    userId: '4',
    user: users[3],
    details: { reason: 'Violates community guidelines' },
    createdAt: '2024-02-16T16:30:00Z',
  },
];

export const notifications: Notification[] = [
  {
    id: '1',
    type: 'like',
    title: 'New like on your review',
    message: 'Sarah Miller liked your review "The GMMK Pro Changed My Typing Experience Forever"',
    read: false,
    createdAt: '2024-02-20T12:00:00Z',
    link: '/reviews/1',
  },
  {
    id: '2',
    type: 'comment',
    title: 'New comment',
    message: 'Marcus Johnson commented on your review',
    read: false,
    createdAt: '2024-02-20T10:30:00Z',
    link: '/reviews/1',
  },
  {
    id: '3',
    type: 'follow',
    title: 'New follower',
    message: 'Emma Wilson started following you',
    read: true,
    createdAt: '2024-02-19T18:00:00Z',
    link: '/profile/emma-wilson',
  },
  {
    id: '4',
    type: 'system',
    title: 'Review approved',
    message: 'Your review has been verified by our team',
    read: true,
    createdAt: '2024-02-18T09:00:00Z',
    link: '/reviews/1',
  },
];

export const comments: Comment[] = [
  {
    id: 'c1',
    body: 'Great review! I\'ve been considering the GMMK Pro for a while now. What switches would you recommend for a quieter typing experience?',
    authorId: '3',
    author: users[2],
    reviewId: '1',
    createdAt: '2024-02-15T14:00:00Z',
    likeCount: 12,
  },
  {
    id: 'c2',
    body: 'I have the same keyboard and completely agree. The build quality is outstanding for the price.',
    authorId: '2',
    author: users[1],
    reviewId: '1',
    createdAt: '2024-02-15T16:30:00Z',
    likeCount: 8,
  },
  {
    id: 'c3',
    body: 'Have you tried the Boba U4T switches? They\'re amazing on this board!',
    authorId: '5',
    author: users[4],
    reviewId: '1',
    createdAt: '2024-02-16T09:00:00Z',
    likeCount: 5,
  },
];
