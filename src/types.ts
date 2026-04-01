export interface Article {
  id: string;
  title: string;
  titleAr: string;
  content: string;
  contentAr: string;
  image: string;
  category: string;
  categoryAr: string;
  author: string;
  status: 'draft' | 'published';
  createdAt: string;
  updatedAt: string;
  order?: number;
}

export interface Product {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  price: number;
  currency: string;
  image: string;
  gallery: string[];
  category: string;
  categoryAr: string;
  stock: number;
  status: 'active' | 'inactive';
  order?: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: 'admin' | 'editor' | 'viewer';
  createdAt: string;
  lastLogin: string;
}

export interface Project {
  id: string;
  title: string;
  titleAr: string;
  category: string;
  categoryAr: string;
  image: string;
  description: string;
  descriptionAr: string;
  challenge: string;
  challengeAr: string;
  solution: string;
  solutionAr: string;
  colors: string[];
  fonts: string[];
  gallery: string[];
  order?: number;
}

export interface Service {
  id?: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  icon: string;
  priceEgp?: string;
  priceUsd?: string;
  image?: string;
  order?: number;
}

export interface Testimonial {
  id?: string;
  name: string;
  nameAr: string;
  role: string;
  roleAr: string;
  content: string;
  contentAr: string;
  avatar: string;
  order?: number;
}

export interface Partner {
  id: string;
  name: string;
  nameAr: string;
  logo: string;
  order?: number;
}

export interface SocialLink {
  id: string;
  label: string;
  value: string;
  order: number;
}

export interface HeroContent {
  badge: string;
  badgeAr: string;
  title: string;
  titleAr: string;
  subtitle: string;
  subtitleAr: string;
  quote: string;
  quoteAr: string;
  image: string;
}

export interface AboutContent {
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  experienceYears: number;
  image: string;
}

export interface SiteSettings {
  siteName: string;
  logo: string;
  whatsapp: string;
  email: string;
}
