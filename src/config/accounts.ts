import dotenv from 'dotenv';
import path from 'path';
import { GmailAccountConfig } from '../gmail/gmailTypes';

dotenv.config();

const tokensDir = path.join(__dirname, '../../tokens');

export const accounts: GmailAccountConfig[] = [
  {
    id: "A",
    label: "Primary",
    email: process.env.GMAIL_ACCOUNT_A_EMAIL || "",
    tokenFilePath: path.join(tokensDir, 'accountA.json')
  },
  {
    id: "B",
    label: "Secondary",
    email: process.env.GMAIL_ACCOUNT_B_EMAIL || "",
    tokenFilePath: path.join(tokensDir, 'accountB.json')
  }
];
