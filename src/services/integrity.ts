import { createHash } from 'crypto';

/**
 * Contract Integrity Service
 * Ensures the document has not been tampered with after signing
 */
export const integrityService = {
  /**
   * Generates a unique cryptographic hash for the contract content
   */
  generateHash: (content: string): string => {
    return createHash('sha256').update(content).digest('hex');
  },

  /**
   * Verifies if the current content matches a stored hash
   */
  verify: (content: string, storedHash: string): boolean => {
    const currentHash = integrityService.generateHash(content);
    return currentHash === storedHash;
  },

  /**
   * Generates a "Digital Fingerprint" for the contract version
   * including key metadata for extra security
   */
  generateFingerprint: (contractId: string, version: number, content: string): string => {
    const data = `${contractId}|${version}|${content}`;
    return integrityService.generateHash(data);
  }
};
