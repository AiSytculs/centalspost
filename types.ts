export type AccountType = 'individual' | 'ip' | 'too';

export type CipqrLevel =
  | 'CNSMS-1' | 'CNSMS-2' | 'CNSMS-3' | 'CNSMS-4'
  | 'CNSMS-5' | 'CNSMS-6' | 'CNSMS-7' | 'CNSMS-8'
  | 'CNSMS-9' | 'CNSMS-10' | 'CNSMS-11' | 'CNSMS-12'
  | 'CNSMS-13' | 'CNSMS-14' | 'CNSMS-15' | 'CNSMS-16';

export interface UserProfile {
  id: string;
  displayName: string;
  accountType: AccountType;
  isVerified: boolean;
  coinsBalance: number;
  tengeBalance: number;
  monthlyPostpaidDebt: number;
  dailyWordsUsed: number;
  dailyRequestsUsed: number;
}

export interface EsmsicMessage {
  id: string;
  senderName: string;
  senderType: AccountType;
  senderVerified: boolean;
  recipientId: string;
  text: string;
  level: CipqrLevel;
  createdAt: string;
  isRead: boolean;
}