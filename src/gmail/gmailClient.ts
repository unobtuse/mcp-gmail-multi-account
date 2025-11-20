import { google } from 'googleapis';
import fs from 'fs';
import { GmailAccountConfig } from './gmailTypes';
import dotenv from 'dotenv';

dotenv.config();

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI;

export async function getGmailClient(accountConfig: GmailAccountConfig) {
  if (!CLIENT_ID || !CLIENT_SECRET || !REDIRECT_URI) {
    throw new Error("Missing Google OAuth credentials in .env");
  }

  const oAuth2Client = new google.auth.OAuth2(
    CLIENT_ID,
    CLIENT_SECRET,
    REDIRECT_URI
  );

  // Load tokens from file
  if (!fs.existsSync(accountConfig.tokenFilePath)) {
    throw new Error(`Token file not found for account ${accountConfig.id}: ${accountConfig.tokenFilePath}. Please run authorization script.`);
  }

  const tokenContent = fs.readFileSync(accountConfig.tokenFilePath, 'utf-8');
  const tokens = JSON.parse(tokenContent);

  oAuth2Client.setCredentials(tokens);

  // Save refreshed tokens
  oAuth2Client.on('tokens', (newTokens) => {
    // Determine if we need to merge with existing tokens (e.g. refresh_token might not be returned every time)
    const updatedTokens = { ...tokens, ...newTokens };
    fs.writeFileSync(accountConfig.tokenFilePath, JSON.stringify(updatedTokens, null, 2));
  });

  return google.gmail({ version: 'v1', auth: oAuth2Client });
}
