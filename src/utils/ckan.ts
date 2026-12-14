/**
 * Shared helpers for modules that read the opendata.swiss CKAN catalogue
 * (opendata, statistics, realestate).
 *
 * The opendata.swiss/api host rejects scripted clients, so every call goes to
 * the ckan.opendata.swiss host.
 */

export const CKAN_BASE = "https://ckan.opendata.swiss/api/3/action";

/** A CKAN field that is either plain text or text keyed by language. */
export type CkanLangText = string | Record<string, string>;

export interface CkanResource {
  name: CkanLangText;
  format: string;
  url: string;
  description?: CkanLangText;
  media_type?: string;
}

export interface CkanPackage {
  id: string;
  name: string;
  title: CkanLangText;
  description?: CkanLangText;
  notes?: CkanLangText;
  keywords?: Record<string, string[]>;
  resources?: CkanResource[];
  issued?: string;
  metadata_modified?: string;
  contact_points?: Array<{ name: string; email: string }>;
  organization?: { title: CkanLangText };
  publisher?: { name: string } | string;
  accrual_periodicity?: string;
  temporals?: Array<{ start_date?: string; end_date?: string }>;
}

/** `package_search` response. */
export interface CkanSearchResult {
  success: boolean;
  result: {
    count: number;
    results: CkanPackage[];
  };
}

/** `package_show` response. */
export interface CkanPackageResult {
  success: boolean;
  result: CkanPackage;
}

/**
 * Pick one language from a CKAN text field: English, then German, French,
 * Italian, then whatever comes first. Plain strings are returned as they are.
 */
export function localizedText(val: CkanLangText | undefined): string {
  if (!val) return "";
  if (typeof val === "string") return val;
  return val.en || val.de || val.fr || val.it || Object.values(val)[0] || "";
}

/** Cut text to at most `maxLen` characters, ending in "..." when cut. */
export function ellipsize(value: string, maxLen: number): string {
  if (value.length <= maxLen) return value;
  return value.slice(0, maxLen - 3) + "...";
}
