import { architectureSchema, type Architecture } from "@/features/architecture";

import {
  CHAT_NOTIFICATIONS,
  CHAT_NOTIFICATIONS_REFERENCE,
  PAYMENTS,
  PAYMENTS_REFERENCE,
  RIDE_HAILING,
  RIDE_HAILING_REFERENCE,
} from "./starter-designs-consistency";
import {
  PERSONAL_BLOG,
  PERSONAL_BLOG_REFERENCE,
  URL_SHORTENER,
  URL_SHORTENER_REFERENCE,
} from "./starter-designs-fundamentals";
import {
  FLASH_SALE,
  FLASH_SALE_REFERENCE,
  GLOBAL_SERVICE,
  GLOBAL_SERVICE_REFERENCE,
  RATE_LIMITED_API,
  RATE_LIMITED_API_REFERENCE,
} from "./starter-designs-resilience";
import {
  NOTIFICATIONS,
  NOTIFICATIONS_REFERENCE,
  TIMELINE,
  TIMELINE_REFERENCE,
} from "./starter-designs-scale-fanout";
import {
  PHOTO_FEED,
  PHOTO_FEED_REFERENCE,
  VIDEO_STREAMING,
  VIDEO_STREAMING_REFERENCE,
} from "./starter-designs-scale-media";

const STARTERS: Readonly<Record<string, Architecture>> = {
  "personal-blog": PERSONAL_BLOG,
  "url-shortener": URL_SHORTENER,
  "photo-feed": PHOTO_FEED,
  "chat-notifications": CHAT_NOTIFICATIONS,
  "flash-sale": FLASH_SALE,
  "ride-hailing": RIDE_HAILING,
  "video-streaming": VIDEO_STREAMING,
  "timeline-fanout": TIMELINE,
  "rate-limited-api": RATE_LIMITED_API,
  payments: PAYMENTS,
  notifications: NOTIFICATIONS,
  "global-service": GLOBAL_SERVICE,
};

const REFERENCES: Readonly<Record<string, Architecture>> = {
  "personal-blog": PERSONAL_BLOG_REFERENCE,
  "url-shortener": URL_SHORTENER_REFERENCE,
  "photo-feed": PHOTO_FEED_REFERENCE,
  "chat-notifications": CHAT_NOTIFICATIONS_REFERENCE,
  "flash-sale": FLASH_SALE_REFERENCE,
  "ride-hailing": RIDE_HAILING_REFERENCE,
  "video-streaming": VIDEO_STREAMING_REFERENCE,
  "timeline-fanout": TIMELINE_REFERENCE,
  "rate-limited-api": RATE_LIMITED_API_REFERENCE,
  payments: PAYMENTS_REFERENCE,
  notifications: NOTIFICATIONS_REFERENCE,
  "global-service": GLOBAL_SERVICE_REFERENCE,
};

export function starterArchitectureFor(challengeId: string): Architecture {
  return architectureSchema.parse(STARTERS[challengeId] ?? PERSONAL_BLOG);
}

export function referenceArchitectureFor(challengeId: string): Architecture {
  return architectureSchema.parse(REFERENCES[challengeId] ?? PERSONAL_BLOG_REFERENCE);
}
