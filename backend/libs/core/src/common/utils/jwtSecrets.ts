const getFirstConfiguredSecret = (
  ...candidates: Array<string | undefined>
): string | undefined => {
  return candidates.find(
    (candidate) => typeof candidate === 'string' && candidate.length > 0,
  );
};

const requireJwtSecret = (
  secret: string | undefined,
  envVarNames: string[],
  secretType: 'access' | 'refresh',
): string => {
  if (secret) {
    return secret;
  }

  throw new Error(
    `Missing JWT ${secretType} secret. Configure one of: ${envVarNames.join(', ')}`,
  );
};

export const getJwtAccessSecret = (): string => {
  const secret = getFirstConfiguredSecret(
    process.env.JWT_ACCESS_SECRET,
    process.env.JWT_ACCESS_TOKEN_SECRET,
    process.env.ACCESS_TOKEN_SECRET,
    process.env.JWT_SECRET,
  );

  return requireJwtSecret(
    secret,
    ['JWT_ACCESS_SECRET', 'JWT_ACCESS_TOKEN_SECRET', 'ACCESS_TOKEN_SECRET', 'JWT_SECRET'],
    'access',
  );
};

export const getJwtRefreshSecret = (): string => {
  const secret = getFirstConfiguredSecret(
    process.env.JWT_REFRESH_SECRET,
    process.env.JWT_REFRESH_TOKEN_SECRET,
    process.env.REFRESH_TOKEN_SECRET,
    process.env.JWT_SECRET,
  );

  return requireJwtSecret(
    secret,
    ['JWT_REFRESH_SECRET', 'JWT_REFRESH_TOKEN_SECRET', 'REFRESH_TOKEN_SECRET', 'JWT_SECRET'],
    'refresh',
  );
};
