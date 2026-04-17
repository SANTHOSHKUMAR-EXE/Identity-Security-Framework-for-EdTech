export const assessLoginRisk = (loginContext) => {
  const { ipAddress, userAgent, location, timeOfDay, deviceFingerprint } = loginContext;
  let riskScore = 0;

  if (!deviceFingerprint || deviceFingerprint.isNew) {
    riskScore += 30;
  }

  if (location && location.isUnusual) {
    riskScore += 25;
  }

  const hour = new Date(timeOfDay).getHours();
  if (hour < 6 || hour > 23) {
    riskScore += 15;
  }

  if (ipAddress && ipAddress.isProxy) {
    riskScore += 20;
  }

  return {
    score: riskScore,
    level: riskScore < 30 ? 'low' : riskScore < 60 ? 'medium' : 'high',
    requiresMFA: riskScore >= 30
  };
};

export const determineAuthFactors = (riskLevel) => {
  switch (riskLevel) {
    case 'high':
      return ['password', 'totp', 'biometric'];
    case 'medium':
      return ['password', 'totp'];
    case 'low':
    default:
      return ['password'];
  }
};
