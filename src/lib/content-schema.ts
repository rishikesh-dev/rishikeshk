type Validator<T> = (value: unknown, path: string) => T;

function invalid(path: string, message: string): never {
  throw new Error(`Portfolio content: ${path}: ${message}.`);
}

function text(value: unknown, path: string): string {
  if (typeof value !== 'string' || !value.trim()) return invalid(path, 'expected a non-empty string');
  return value;
}

function boolean(value: unknown, path: string): boolean {
  if (typeof value !== 'boolean') return invalid(path, 'expected a boolean');
  return value;
}

function matching(pattern: RegExp, description: string): Validator<string> {
  return (value, path) => {
    const string = text(value, path);
    if (!pattern.test(string)) return invalid(path, `expected ${description}`);
    return string;
  };
}

function webURL(value: unknown, path: string): string {
  const string = text(value, path);
  try {
    const url = new URL(string);
    if (url.protocol === 'https:' || url.protocol === 'http:') return string;
  } catch {
    // Report the content field instead of the URL constructor error.
  }
  return invalid(path, 'expected an absolute HTTP or HTTPS URL');
}

function asset(value: unknown, path: string): string {
  const string = text(value, path);
  return /^\/(?![\/\\])/.test(string) ? string : webURL(string, path);
}

function optional<T>(validator: Validator<T>): Validator<T | undefined> {
  return (value, path) => value === undefined ? undefined : validator(value, path);
}

function array<T>(validator: Validator<T>, minimum = 0): Validator<T[]> {
  return (value, path) => {
    if (!Array.isArray(value) || value.length < minimum) {
      return invalid(path, minimum ? `expected an array with at least ${minimum} entries` : 'expected an array');
    }
    return value.map((entry, index) => validator(entry, `${path}[${index}]`));
  };
}

function object<T>(fields: { [K in keyof T]: Validator<T[K]> }): Validator<T> {
  return (value, path) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return invalid(path, 'expected an object');
    const source = value as Record<string, unknown>;
    const result = {} as T;
    for (const key of Object.keys(fields) as (keyof T & string)[]) {
      result[key] = fields[key](source[key], `${path}.${key}`);
    }
    return result;
  };
}

const headline = { text, accent: text };
const profile = object({
  name: text,
  shortName: text,
  role: text,
  location: text,
  timezoneLabel: text,
  email: matching(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'an email address'),
  availabilityText: text,
  headlines: object({
    hero: object({ ...headline, description: text }),
    about: object({ ...headline, description: text }),
    contact: object(headline),
  }),
  links: object({ github: webURL, linkedin: webURL, playStore: webURL, resume: asset }),
  receiptLines: array(text, 1),
  receipt: object({ name: text, location: text, total: text, stamp: text, printing: text, printingDetail: text }),
  boardingPassFields: array(object({ label: text, value: text, status: optional(boolean) }), 1),
  contactEmailSubject: text,
  skillsCopy: object({ headline: text, description: text }),
  meta: object({ title: text, description: text, url: webURL, ogImage: asset }),
});

const project = object({
  slug: matching(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'a lowercase, hyphenated slug'),
  title: text,
  tagline: optional(text),
  description: (value, path) => value === null ? null : text(value, path),
  featured: optional(boolean),
  accentColor: optional(matching(/^#[a-f0-9]{6}$/i, 'a six-digit hex color')),
  repo: optional(matching(/^[a-z0-9-]+\/[a-z0-9_.-]+$/i, 'a GitHub repository in owner/name format')),
  playStoreUrl: optional(webURL),
  pubDevUrl: optional(webURL),
  liveUrl: optional(webURL),
  downloads: optional(text),
  screenshots: optional(array(object({
    src: asset, alt: text, backgroundSize: optional(text), backgroundPosition: optional(text),
  }))),
  tags: optional(array(text)),
  hidden: optional(boolean),
});

// Explicit null reserves a draft slot. Missing keys and empty strings are errors.
function projects(value: unknown, path: string) {
  return array((entry, key) => {
    const data = entry as Record<string, unknown> | null;
    const label = typeof data?.slug === 'string' ? data.slug : data?.title;
    const location = typeof label === 'string' ? key + ' (' + label + ')' : key;
    const validated = project(entry, location);
    if (validated.description === null) {
      console.warn(location + '.description is pending. Skipping draft card.');
      return [];
    }
    return [{ ...validated, description: validated.description }];
  }, 1)(value, path).flat();
}

const skills = array(object({
  name: matching(/^[a-z][a-z0-9_]*$/, 'a Dart package name'),
  comment: text,
  tooltip: optional(text),
}), 1);

function parse(source: string, file: string): unknown {
  try {
    return JSON.parse(source);
  } catch (error) {
    return invalid(file, `invalid JSON (${(error as Error).message})`);
  }
}

export type Content = {
  profile: ReturnType<typeof profile>;
  projects: Array<ReturnType<typeof projects>[number] & { hasReadme?: boolean; studySummary?: string; highlights?: string[]; discovered?: boolean }>;
  skills: ReturnType<typeof skills>;
};

export const contentFiles = ['profile.json', 'projects.json', 'skills.json'] as const;
export type ContentFile = typeof contentFiles[number];

export function validateContent(sources: Record<ContentFile, string>, directory = 'src/content'): Content {
  const read = <T>(file: ContentFile, validator: Validator<T>) => {
    const path = `${directory}/${file}`;
    return validator(parse(sources[file], path), path);
  };

  return {
    profile: read('profile.json', profile),
    projects: read('projects.json', projects),
    skills: read('skills.json', skills),
  };
}
