import { gmail_v1 } from 'googleapis';
import { getGmailClient } from './gmailClient';
import { GmailAccountConfig, NormalizedEmail } from './gmailTypes';
import { accounts } from '../config/accounts';
import fs from 'fs';

// Helper to normalize a message
async function normalizeMessage(
  accountConfig: GmailAccountConfig,
  message: gmail_v1.Schema$Message
): Promise<NormalizedEmail> {
  const headers = message.payload?.headers || [];
  
  const getHeader = (name: string) => headers.find(h => h.name?.toLowerCase() === name.toLowerCase())?.value || "";
  
  const subject = getHeader("Subject");
  const from = getHeader("From");
  const to = getHeader("To");
  const dateStr = getHeader("Date");
  
  return {
    accountId: accountConfig.id,
    accountLabel: accountConfig.label,
    messageId: message.id!,
    threadId: message.threadId!,
    subject,
    from,
    to,
    date: dateStr,
    internalDate: parseInt(message.internalDate || "0"),
    snippet: message.snippet || ""
  };
}

export async function getClientHistoryFromAccount(
  accountConfig: GmailAccountConfig,
  clientEmail: string,
  limit: number
): Promise<NormalizedEmail[]> {
  try {
    const gmail = await getGmailClient(accountConfig);
    const query = `to:${clientEmail} OR from:${clientEmail}`;
    
    const listRes = await gmail.users.messages.list({
      userId: 'me',
      q: query,
      maxResults: limit
    });
    
    const messages = listRes.data.messages || [];
    if (messages.length === 0) return [];

    // Fetch details in parallel
    const detailsPromises = messages.map(async (msg) => {
      try {
        const detail = await gmail.users.messages.get({
          userId: 'me',
          id: msg.id!,
          format: 'metadata', 
          metadataHeaders: ['Subject', 'From', 'To', 'Date']
        });
        return normalizeMessage(accountConfig, detail.data);
      } catch (e) {
        console.error(`Failed to fetch message ${msg.id} from account ${accountConfig.id}`, e);
        return null;
      }
    });

    const results = await Promise.all(detailsPromises);
    return results.filter((r): r is NormalizedEmail => r !== null);
  } catch (error) {
    console.error(`Error fetching history from account ${accountConfig.id}:`, error);
    throw error;
  }
}

export async function getClientHistoryAcrossAccounts(
  clientEmail: string,
  limit: number = 100
) {
  const results: NormalizedEmail[] = [];
  const warnings: string[] = [];
  
  const promises = accounts.map(async (account) => {
    try {
        if (!fs.existsSync(account.tokenFilePath)) {
            warnings.push(`Account ${account.id} skipped: Token file not found.`);
            return [];
        }
        const msgs = await getClientHistoryFromAccount(account, clientEmail, limit);
        return msgs;
    } catch (e: any) {
        warnings.push(`Failed to fetch from account ${account.id}: ${e.message}`);
        return [];
    }
  });

  const accountResults = await Promise.all(promises);
  accountResults.forEach(msgs => results.push(...msgs));

  // Sort by internalDate ascending (oldest first)
  results.sort((a, b) => a.internalDate - b.internalDate);
  
  const finalResults = results.length > limit ? results.slice(results.length - limit) : results;

  return {
    clientEmail,
    totalCount: finalResults.length,
    messages: finalResults,
    warnings: warnings.length > 0 ? warnings : undefined
  };
}

export async function searchEmailsFromAccount(
    accountConfig: GmailAccountConfig,
    query: string,
    limit: number
  ): Promise<NormalizedEmail[]> {
    try {
      const gmail = await getGmailClient(accountConfig);
      
      const listRes = await gmail.users.messages.list({
        userId: 'me',
        q: query,
        maxResults: limit
      });
      
      const messages = listRes.data.messages || [];
      if (messages.length === 0) return [];
  
      const detailsPromises = messages.map(async (msg) => {
        try {
          const detail = await gmail.users.messages.get({
            userId: 'me',
            id: msg.id!,
            format: 'metadata',
            metadataHeaders: ['Subject', 'From', 'To', 'Date']
          });
          return normalizeMessage(accountConfig, detail.data);
        } catch (e) {
          return null;
        }
      });
  
      const results = await Promise.all(detailsPromises);
      return results.filter((r): r is NormalizedEmail => r !== null);
    } catch (error) {
      console.error(`Error searching account ${accountConfig.id}:`, error);
      throw error;
    }
}

export async function searchEmailsAcrossAccounts(
    query: string,
    limit: number = 100
) {
    const results: NormalizedEmail[] = [];
    const warnings: string[] = [];

    const promises = accounts.map(async (account) => {
        try {
            if (!fs.existsSync(account.tokenFilePath)) {
                warnings.push(`Account ${account.id} skipped: Token file not found.`);
                return [];
            }
            return await searchEmailsFromAccount(account, query, limit);
        } catch (e: any) {
            warnings.push(`Failed to search account ${account.id}: ${e.message}`);
            return [];
        }
    });

    const accountResults = await Promise.all(promises);
    accountResults.forEach(msgs => results.push(...msgs));

    // Sort ascending
    results.sort((a, b) => a.internalDate - b.internalDate);

    const finalResults = results.length > limit ? results.slice(results.length - limit) : results;

    return {
        query,
        totalCount: finalResults.length,
        messages: finalResults,
        warnings: warnings.length > 0 ? warnings : undefined
    };
}
