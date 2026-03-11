export interface Page {
  id: string;
  title: string;
  slug: string;
  content: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  ogImage: string;
  canonicalUrl: string;
  status: "draft" | "published";
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Blog {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  featuredImage: string;
  categoryId: string;
  tags: string[];
  status: "draft" | "published";
  publishedAt: Date | null;
  createdAt: Date;
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
}

export interface NavigationItem {
  id: string;
  label: string;
  url: string;
  parentId: string | null;
  position: "header" | "footer";
  order: number;
  target: "_blank" | "_self";
}

export interface Project {
  id: string;
  title: string;
  description: string;
  images: string[];
  category: string;
  order: number;
  createdAt: Date;
}

export interface PortfolioCategory {
  id: string;
  name: string;
  slug: string;
}

export interface BusinessSettings {
  name: string;
  address: string;
  phone: string;
  email: string;
  hours: Record<string, { open: string; close: string; closed?: boolean }>;
  logo: string;
  favicon: string;
  mapEmbed: string;
  geoCoordinates: { lat: number; lng: number };
}

export interface SocialLink {
  id: string;
  platform: string;
  url: string;
  icon: string;
  order: number;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  type: "contact" | "class" | "membership";
  status: "new" | "read" | "replied" | "archived";
  starred: boolean;
  createdAt: Date;
  repliedAt: Date | null;
}

export type FormFieldType = "text" | "email" | "phone" | "number" | "textarea" | "select" | "checkbox";

export interface FormField {
  id: string;
  label: string;
  type: FormFieldType;
  placeholder: string;
  required: boolean;
  options: string[]; // for select fields
  width: "full" | "half";
}

export interface FormDefinition {
  id: string;
  name: string;
  description: string;
  fields: FormField[];
  submitButtonText: string;
  successMessage: string;
  status: "active" | "inactive";
  createdAt: Date;
}

export interface FormSubmission {
  id: string;
  formId: string;
  formName: string;
  data: Record<string, any>;
  status: "new" | "read" | "archived";
  starred: boolean;
  createdAt: Date;
}

export interface SEOSettings {
  siteTitle: string;
  titleTemplate: string;
  defaultDescription: string;
  defaultOgImage: string;
  robotsTxt: string;
  analyticsId: string;
  tagManagerId: string;
  schemaOrgData: Record<string, unknown>;
}

export interface Redirect {
  id: string;
  fromPath: string;
  toPath: string;
  type: 301 | 302;
}

export interface UserRole {
  id: string;
  userId: string;
  role: "admin";
}

export interface HomepageContent {
  hero: {
    badgeText: string;
    headlineLine1: string;
    headlineLine2: string;
    subheadline: string;
    backgroundImage: string;
    primaryButtonText: string;
    primaryButtonLink: string;
    secondaryButtonText: string;
    secondaryButtonLink: string;
  };
  stats: { value: string; label: string }[];
  cta: {
    headline: string;
    highlightWord: string;
    description: string;
    buttonText: string;
    buttonLink: string;
  };
  blogSection: {
    enabled: boolean;
    count: number;
    heading: string;
    subheading: string;
  };
  classesSection: {
    enabled: boolean;
    count: number;
    heading: string;
    subheading: string;
  };
}

export interface FileRecord {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
  folder: string;
  uploadedAt: Date;
}
