import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';
import readline from 'readline';
import dotenv from 'dotenv';
import { accounts } from '../config/accounts';

dotenv.config();

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI;

if (!CLIENT_ID || !CLIENT_SECRET || !REDIRECT_URI) {
  console.error("Error: Missing Google OAuth credentials in .env");
  process.exit(1);
}

const SCOPES = ['https://www.googleapis.com/auth/gmail.readonly'];

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function authorize() {
  const args = process.argv.slice(2);
  const accountId = args[0];

  if (accountId !== 'A' && accountId !== 'B') {
    console.error('Usage: npm run authorize [A|B]');
    process.exit(1);
  }

  const accountConfig = accounts.find(a => a.id === accountId);
  if (!accountConfig) {
    console.error(`Account config not found for ID: ${accountId}`);
    process.exit(1);
  }

  const oAuth2Client = new google.auth.OAuth2(
    CLIENT_ID,
    CLIENT_SECRET,
    REDIRECT_URI
  );

  const authUrl = oAuth2Client.generateAuthUrl({
    access_type: 'offline', // Ensure we get a refresh token
    scope: SCOPES,
    prompt: 'consent' // Force consent to get refresh token every time
  });

  console.log(`\nAuthorize Account ${accountId} (${accountConfig.email || 'email not set'})`);
  console.log('Authorize this app by visiting this url:\n');
  console.log(authUrl);
  console.log('\n');

  rl.question('Enter the code from that page here: ', async (code) => {
    try {
      const { tokens } = await oAuth2Client.getToken(code);
      
      // Ensure directory exists
      const dir = path.dirname(accountConfig.tokenFilePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      fs.writeFileSync(accountConfig.tokenFilePath, JSON.stringify(tokens, null, 2));
      console.log(`\nTokens stored to ${accountConfig.tokenFilePath}`);
      process.exit(0);
    } catch (err) {
      console.error('\nError retrieving access token:', err);
      process.exit(1);
    }
  });
}

authorize();
