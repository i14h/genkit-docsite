import semver from 'semver';

export type Lifecycle = {
  added?: string;
  deprecated?: string;
  removed?: string;
};

export type VersionControl = {
  js?: Lifecycle;
  go?: Lifecycle;
  dart?: Lifecycle;
  python?: Lifecycle;
};

export type BuildContext = {
  sdk: 'js' | 'go' | 'dart' | 'python' | 'latest';
  version: string; // e.g., '1.2' or 'latest'
};

/**
 * Evaluates whether content should render based on the current build context.
 */
export function evaluateVersion(
  context: BuildContext,
  control: VersionControl | undefined,
  langSpecificControl?: Lifecycle
): { render: boolean; status: 'active' | 'deprecated' } {
  // If building the unified "latest" site, always render, but check if it's globally deprecated.
  if (context.sdk === 'latest') {
    // Check if any SDK has deprecated it in all active versions (optional, default active)
    return { render: true, status: 'active' };
  }

  const lifecycle = langSpecificControl || (control ? control[context.sdk as keyof VersionControl] : undefined);
  if (!lifecycle) return { render: true, status: 'active' };

  if (context.version === 'latest') {
    // If the feature has been removed, it should not show in the latest documentation view.
    if (lifecycle.removed) {
      return { render: false, status: 'active' };
    }
    // If the feature is deprecated, render it with the warning banner active.
    if (lifecycle.deprecated) {
      return { render: true, status: 'deprecated' };
    }
    return { render: true, status: 'active' };
  }

  const current = semver.coerce(context.version);
  if (!current) return { render: true, status: 'active' };

  if (lifecycle.added) {
    const addedCoerced = semver.coerce(lifecycle.added);
    if (addedCoerced && semver.lt(current, addedCoerced)) {
      return { render: false, status: 'active' };
    }
  }

  if (lifecycle.removed) {
    const removedCoerced = semver.coerce(lifecycle.removed);
    if (removedCoerced && semver.gte(current, removedCoerced)) {
      return { render: false, status: 'active' };
    }
  }

  if (lifecycle.deprecated) {
    const deprecatedCoerced = semver.coerce(lifecycle.deprecated);
    if (deprecatedCoerced && semver.gte(current, deprecatedCoerced)) {
      return { render: true, status: 'deprecated' };
    }
  }

  return { render: true, status: 'active' };
}
