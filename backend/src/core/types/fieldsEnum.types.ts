export enum AssignmentStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}
export enum WorkedHourStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
}

export enum FileTypeEnum {
  PNG = 'png',
  JPG = 'jpg',
  JPEG = 'jpeg',
  PDF = 'pdf',
  DOC = 'doc',
  DOCX = 'docx',
}

export enum InsuranceProviderEnum {
  HMO = 'HMO',
  PPO = 'PPO',
  EPO = 'EPO',
  POS = 'POS',
}

export enum Status {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
}

export enum RoleEnum {
  SUPERADMIN = 'superadmin',
  STATEADMIN = 'stateadmin',
  CITYADMIN = 'cityadmin',
  USER = 'user',
}

export enum ContactStatus {
  SEEN = 'seen',
  UNSEEN = 'unseen',
}
export enum MailStatus {
  PENDING = 'pending',
  SENT = 'sent',
  FAILED = 'failed',
}

export enum NoticeStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ARCHIVED = 'archived',
}

export enum MessageStatus {
  PENDING = 'PENDING',
  SENT = 'SENT',
  FAILED = 'FAILED',
}

export enum isFeatured {
  YES = 'yes',
  NO = 'no',
}

export enum ProjectsStatus {
  PLANNED = 'planned',
  ONGOING = 'ongoing',
  COMPLETED = 'completed',
}

export enum ActivityType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  READ = 'read',
  LOGIN = 'login',
  LOGOUT = 'logout',
  CUSTOM = 'custom',
}

export enum Action {
  MANAGE = 'manage',
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  RESTORE = 'restore',
}

export enum Paginate {
  true = 'true',
  false = 'false',
}

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  OTHERS = 'others',
}

export enum PaymentMethod {
  CASH = 'cash',
  ONLINE = 'online',
  CHEQUE = 'cheque',
}

export enum TransactionType {
  INCOME = 'income',
  EXPENSES = 'expenses',
}

export enum BulkMessageType {
  EMAIL = 'email',
  SMS = 'sms',
  BOTH = 'both',
}

export enum ParticularCategory {
  INCOME = 'income',
  EXPENSE = 'expense',
  FEE = 'fee',
  DONATION = 'donation',
  GENERAL = 'general',
  OTHER = 'other',
}

export enum ParticularStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  ARCHIVED = 'archived',
}

export enum JobType {
  FULL_TIME = 'full_time',
  PART_TIME = 'part_time',
  INTERNSHIP = 'internship',
}

export enum JobWorkPlace {
  HYBRID = 'hybrid',
  REMOTE = 'remote',
  ONSITE = 'onsite',
}

export enum EventStatus {
  UPCOMING = 'upcoming',
  ONGOING = 'ongoing',
  POSTPONED = 'postponed',
  COMPLETED = 'completed',
}

export enum FormInputType {
  NUMBER = 'number',
  TEXT = 'text',
  TEXTAREA = 'textarea',
  SELECT = 'select',
  RADIO = 'radio',
  CHECKBOX = 'checkbox',
}

export enum MediaType {
  IMAGE = 'image',
  VIDEO = 'video',
}

export enum HttpRequestMethods {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  PATCH = 'PATCH',
  DELETE = 'DELETE',
  OPTIONS = 'OPTIONS',
  HEAD = 'HEAD',
  CONNECT = 'CONNECT',
  TRACE = 'TRACE',
}

export enum VisitStatus {
  SCHEDULED = 'scheduled',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum ApprovalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export enum NotificationType {
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
  SUCCESS = 'success',
}

export enum NotificationPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}
