export type AppLanguage = "en" | "ar";

export type CategoryId =
  | "events"
  | "competitions"
  | "training"
  | "courses"
  | "volunteering"
  | "scholarships";

export interface Category {
  id: CategoryId;
  name: string;
  description: string;
  icon: string;
  color: string;
}

export interface Opportunity {
  id: string;
  title: string;
  organizer: string;
  category: CategoryId;
  categoryLabel: string;
  location: string;
  isOnline: boolean;
  deadline: string; // ISO date
  date?: string; // ISO date when event starts
  price: "Free" | "Paid";
  priceAmount?: string;
  cover: string;
  featured?: boolean;
  sponsored?: boolean;
  description: string;
  longDescription: string;
  eligibility: string[];
  benefits: string[];
  certification?: string;
  prepTips?: string[];
  registrationSteps: string[];
  related?: string[];
}

export type SchoolGroup = "iats" | "american" | "national";

export interface School {
  id: string;
  name: string;
  type:
    | "International Applied Tech"
    | "American Diploma"
    | "Applied Technology"
    | "Technical"
    | "Specialized";
  group: SchoolGroup;
  partner?: string;
  tuition?: string;
  location: string;
  image: string;
  programs: string[];
  admissionRequirements: string[];
  requiredGrade?: string;
  deadline: string;
  documents: string[];
  steps: string[];
  officialLink: string;
  certifications: string[];
  training: string[];
}

export type FacultyDomain =
  | "Engineering"
  | "Computers & AI"
  | "Medicine & Health"
  | "Business & Economics"
  | "Sciences & Arts";

export interface University {
  id: string;
  name: string;
  type: "Government" | "Private" | "National" | "International";
  location: string;
  image: string;
  faculties: string[];
  facultyDomains: FacultyDomain[];
  majors: string[];
  admissionRequirements: string[];
  tuitionFees: string;
  scholarships: string[];
  careerPaths: string[];
  deadline: string;
}

export interface NotificationItem {
  id: string;
  type: "new-opportunity" | "deadline" | "application" | "general";
  title: string;
  message: string;
  date: string;
  read: boolean;
  link?: string;
}

export interface Application {
  id: string;
  opportunityId: string;
  opportunityTitle: string;
  status: "Pending" | "Accepted" | "Rejected";
  appliedDate: string;
  category: CategoryId;
}

export type EducationLevel =
  | "Preparatory School"
  | "High School"
  | "University Student"
  | "Graduate"
  | "Other";

export type UserRole = "student" | "admin";

export type UserStatus = "active" | "suspended";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  location: string;
  fieldOfInterest: string;
  educationLevel: EducationLevel;
  bio: string;
  avatarColor: string;
  role?: UserRole;
  status?: UserStatus;
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ActivityCategory =
  | "auth"
  | "application"
  | "opportunity"
  | "school"
  | "university"
  | "user"
  | "notification"
  | "system";

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  category: ActivityCategory;
  action: string;
  targetId?: string;
  targetTitle?: string;
  details?: string;
}

export interface AuthSession {
  token: string;
  userId: string;
  expiresAt: string;
  rememberMe: boolean;
}

export type AuthField =
  | "fullName"
  | "email"
  | "password"
  | "confirmPassword"
  | "currentPassword"
  | "resetCode"
  | "general";

export type AuthResult<T = UserProfile> =
  | { ok: true; data: T }
  | { ok: false; error: string; field?: AuthField };

export interface ToastItem {
  id: string;
  type: "success" | "error" | "info";
  message: string;
}

export type PrepGuideKind = "scholarships" | "universities" | "competitions" | "schools";

export interface PrepSubject {
  name: string;
  level: string;
  why: string;
}

export interface PrepResource {
  title: string;
  type: "youtube" | "course";
  provider: string;
  durationOrFormat: string;
  description: string;
  url: string;
}

export interface PrepGuide {
  id: string;
  kind: PrepGuideKind;
  title: string;
  subtitle: string;
  overview: string;
  acceptanceSteps: string[];
  requiredSubjects: PrepSubject[];
  resources: PrepResource[];
}

export interface OpportunityTranslation {
  title: string;
  organizer: string;
  categoryLabel: string;
  location: string;
  priceAmount?: string;
  description: string;
  longDescription: string;
  eligibility: string[];
  benefits: string[];
  certification?: string;
  prepTips?: string[];
  registrationSteps: string[];
}
