/**
 * Architectural interfaces for Milestone 8:
 * Optional Firebase-powered Live Rooms, QR Join, Spectator Sync & Verifiable Draw Audit Trails.
 *
 * NOTE: Intentionally interface-only in this local-first release.
 * Do not enable live room UI until real Firebase Auth, Firestore security rules,
 * and server-verified draw commitments are provisioned and tested.
 */

export type LiveRoomStatus = 'lobby' | 'spinning' | 'revealed' | 'closed';

export interface LiveRoomParticipant {
  uid: string;
  displayName: string;
  joinedAt: number;
  validated: boolean;
  deviceFingerprintHash?: string;
}

export interface CryptographicDrawAuditRecord {
  drawId: string;
  roomId: string;
  roundNumber: number;
  timestampUtc: string;
  participantCount: number;
  commitmentSha256: string;
  revealedNonce: string;
  winnerIds: string[];
  weighted: boolean;
}

export interface LiveRoomSession {
  roomId: string;
  roomCode: string; // e.g. 6-char uppercase join code
  joinUrl: string;
  hostUid: string;
  title: string;
  status: LiveRoomStatus;
  allowDuplicateNames: boolean;
  spectatorCount: number;
  participants: LiveRoomParticipant[];
  auditHistory: CryptographicDrawAuditRecord[];
  createdAt: number;
}

export interface LiveRoomProvider {
  readonly isConfigured: boolean;
  createRoom(title: string): Promise<LiveRoomSession>;
  joinRoom(roomCode: string, displayName: string): Promise<LiveRoomParticipant>;
  triggerHostDraw(roomId: string): Promise<CryptographicDrawAuditRecord>;
  subscribeRoom(roomId: string, onUpdate: (session: LiveRoomSession) => void): () => void;
  exportAuditHistory(roomId: string): Promise<CryptographicDrawAuditRecord[]>;
}
