export const PLUGIN_API_SCOPES = ['entries:read', 'entries:write', 'tags:read', 'ui:navigate', 'ui:print', 'files:read', 'ui:download', 'ui:open_url'] as const;

export type PluginApiScope = (typeof PLUGIN_API_SCOPES)[number];

export const PLUGIN_LIMITS = {
  /** UTF-8 bytes of code and style together. */
  contentBytes: 10 * 1024 * 1024,
  /** UTF-8 bytes of the manifest as JSON. */
  manifestBytes: 16 * 1024,
  apiScopes: 16,
  externalImageHosts: 32,
  appSchemes: 8,
} as const;

const reservedSchemes = new Set([
  'http', 'https', 'mailto', 'tel',
  'javascript', 'data', 'blob', 'file', 'filesystem', 'about', 'view-source', 'vbscript',
  'chrome', 'edge', 'brave', 'opera', 'resource', 'jar',
  'search-ms', 'search', 'shell', 'res', 'hcp', 'mk', 'disk', 'disks', 'applescript', 'ie.http', 'vnd.ms.radio',
  'intent', 'android-app',
  'ws', 'wss', 'ftp', 'smb', 'cifs', 'afp', 'nfs', 'ldap', 'ldaps', 'ssh', 'telnet', 'rdp', 'nntp',
]);

export function isAppScheme(scheme: string): boolean {
  return /^[a-z][a-z0-9+.-]{1,31}$/.test(scheme)
    && !reservedSchemes.has(scheme) && !scheme.endsWith('-extension')
    && !scheme.startsWith('ms-') && !scheme.startsWith('x-apple') && !scheme.startsWith('itms');
}

export interface PluginPermissions {
  readonly api?: readonly PluginApiScope[];
  /** HTTPS image hosts, such as images.example.com, *.example.com, or * alone. */
  readonly external_images?: readonly string[];
  /** Lowercase schemes without a colon. A nonempty list requires ui:open_url. */
  readonly app_schemes?: readonly string[];
}

export interface PluginViewContribution {
  readonly name: string;
  readonly icon?: string | null;
  readonly has_settings?: boolean;
}

export interface PluginManifest {
  readonly manifest_version: 1;
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly description?: string | null;
  readonly author?: string | null;
  readonly sdk: string;
  readonly view?: PluginViewContribution | null;
  readonly permissions: PluginPermissions;
}

/** The contents of a .miloaplugin file. */
export interface PluginPackage {
  readonly format: 1;
  readonly manifest: PluginManifest;
  readonly code: string;
  readonly style?: string | null;
}
