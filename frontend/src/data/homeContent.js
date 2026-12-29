import {
  Activity,
  BellRing,
  CalendarCheck,
  ListOrdered,
  QrCode,
  Search,
  ShieldCheck,
  TimerReset,
  UserPlus,
  UserRound,
} from 'lucide-react';

// FEATURES
export const FEATURES = [
  {
    id: 'availability',
    title: 'Real-time Availability',
    text: 'See which seats and computers are free or busy right now, and until when busy ones are booked.',
    Icon: Activity,
    status: 'live',
  },
  {
    id: 'reservation',
    title: 'Advance Reservation',
    text: 'Reserve a preferred seat or computer for a chosen date and time. Double bookings are prevented automatically.',
    Icon: CalendarCheck,
    status: 'live',
  },
  {
    id: 'accounts',
    title: 'Student Accounts & History',
    text: 'Register, log in securely and review all of your bookings, including cancellations.',
    Icon: UserRound,
    status: 'live',
  },
  {
    id: 'qr',
    title: 'QR Check-in & Check-out',
    text: 'Scan a QR code when you arrive and leave, so real usage times are recorded and availability updates itself.',
    Icon: QrCode,
    status: 'live',
  },
  {
    id: 'auto-cancel',
    title: 'Grace Period & Auto-cancel',
    text: 'If you do not check in within the grace period, the booking is cancelled and the seat is freed for others.',
    Icon: TimerReset,
    status: 'soon',
  },
  {
    id: 'waiting-list',
    title: 'Waiting List',
    text: 'When everything is taken, join the waiting list and get notified as soon as a seat or computer is free.',
    Icon: ListOrdered,
    status: 'soon',
  },
  {
    id: 'notifications',
    title: 'Smart Notifications',
    text: 'Booking confirmations, reminders, cancellations and "your session is about to end" alerts.',
    Icon: BellRing,
    status: 'soon',
  },
  {
    id: 'admin',
    title: 'Admin Dashboard & Reports',
    text: 'Administrators manage students, resources, bookings and maintenance, and generate usage reports.',
    Icon: ShieldCheck,
    status: 'soon',
  },
];

// HOW IT WORKS - FOUR SIMPLE STEPS
export const HOW_IT_WORKS = [
  {
    title: 'Register & Log in',
    text: 'Create your student account once and sign in securely.',
    Icon: UserPlus,
    to: '/register',
  },
  {
    title: 'Check Availability',
    text: 'Look at available seats and computers from anywhere before visiting the IT Centre.',
    Icon: Search,
    to: '/pcs',
  },
  {
    title: 'Reserve Your Spot',
    text: 'Choose a date, time (up to 3 hours), and your preferred seat or computer.',
    Icon: CalendarCheck,
    to: '/book',
  },
  {
    title: 'Arrive & Study',
    text: 'Visit the IT Centre on time and scan the QR code to check in to your reservation.',
    Icon: QrCode,
    to: '/my-bookings',
  },
];

// GALLERY
export const GALLERY = [
  { src: '/images/gallery-1.jpg', caption: 'Computer Lab' },
  { src: '/images/gallery-2.jpg', caption: 'Quiet Study Area' },
  { src: '/images/gallery-3.jpg', caption: 'Dual-monitor Docks' },
  { src: '/images/gallery-4.jpg', caption: 'GPU Workstations' },
  { src: '/images/gallery-5.jpg', caption: 'Help Desk' },
  { src: '/images/gallery-6.jpg', caption: 'IT Center Entrance' },
];

// CONTACT
export const CONTACT = {
  location: 'University of Vavuniya, IT Centre',
  email: 'itcenter@university.edu',
  phone: 'Monday – Saturday',
};

// ABOUT SECTION
export const ABOUT = {
  eyebrow: 'About Us',
  title: 'The Vavuniya IT Centre: modern computing for every student',
  paragraphs: [
    'The University of Vavuniya IT Centre provides modern computer facilities, quiet study seats and dual-monitor docks for students of every faculty. Until now, students often walked to the centre only to find every seat already taken.',
    'Our Smart Management System solves this. Students check what is free from their phone, reserve a seat or computer for a time that suits them, and arrive knowing their place is waiting. IT staff see live usage, so the centre is used fairly and efficiently.',
  ],
  highlights: [
    'Modern computers and software for study and projects',
    'Quiet study seats and dual-monitor docks',
    'Reserve online for up to 3 hours at a time',
    'Fair, transparent use of limited seats and computers',
  ],
  facts: [
    { value: '07:30 – 20:30', label: 'Booking hours' },
    { value: 'Up to 3 hrs', label: 'Per session' },
    { value: 'Seats + PCs', label: 'Reserve both' },
  ],
};

// SOCIAL MEDIA
export const SOCIAL = [
  { label: 'Facebook', href: 'https://www.facebook.com/' },
  { label: 'YouTube', href: 'https://www.youtube.com/' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
  { label: 'Email', href: 'mailto:itcenter@university.edu' },
];