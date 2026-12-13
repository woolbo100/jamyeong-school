import type { Metadata } from "next";

export const SITE_URL = "https://www.jmschool.kr";
export const SITE_NAME = "자명스쿨";
export const DEFAULT_OG_IMAGE = "/images/main/jamyeong-philosophy.webp";

export const NOINDEX_METADATA: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};
