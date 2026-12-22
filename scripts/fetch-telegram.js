const https = require('https');
const fs = require('fs');
const path = require('path');

function fetchChannelHtml(channel) {
  return new Promise((resolve, reject) => {
    const url = `https://t.me/s/${channel}`;
    const options = {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    };
    https.get(url, options, (res) => {
      if (res.statusCode !== 200) {
        reject(new Error(`Failed to fetch channel ${channel}: HTTP ${res.statusCode}`));
        return;
      }
      let html = '';
      res.on('data', (chunk) => html += chunk);
      res.on('end', () => resolve(html));
    }).on('error', reject);
  });
}

function cleanHtml(html) {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?[^>]+(>|$)/g, '') // strip html tags
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function parseChannel(channelName, html, lookbackDays = 1) {
  const messages = [];
  const messageBlocks = html.split('class="tgme_widget_message_wrap');
  
  // Skip the first split item as it's the header/meta
  for (let i = 1; i < messageBlocks.length; i++) {
    const block = messageBlocks[i];
    
    // 1. Extract datetime
    const dateMatch = block.match(/<time[^>]*datetime="([^"]+)"/);
    if (!dateMatch) continue;
    const msgDate = new Date(dateMatch[1]);
    
    // Check if message is within lookback period
    const now = new Date();
    const diffTime = Math.abs(now - msgDate);
    const diffDays = diffTime / (1000 * 60 * 60 * 24);
    if (diffDays > lookbackDays) continue;

    // 2. Extract message text
    // Handles various containers for text
    const textMatch = block.match(/<div class="tgme_widget_message_text[^>]*>([\s\S]*?)<\/div>/);
    let text = '';
    if (textMatch) {
      text = cleanHtml(textMatch[1]);
    }
    
    // 3. Extract message post link
    const linkMatch = block.match(/href="(https:\/\/t\.me\/s\/[^"]+|https:\/\/t\.me\/[^"]+)"/);
    let link = `https://t.me/${channelName}`;
    if (linkMatch) {
      // Convert /s/ URL to normal telegram post URL if needed
      link = linkMatch[1].replace('/t.me/s/', '/t.me/');
    }

    if (text) {
      messages.push({
        channel: channelName,
        date: msgDate.toISOString().replace('T', ' ').substring(0, 16),
        text: text,
        link: link
      });
    }
  }
  return messages;
}

async function main() {
  // Read interests from MY-INTERESTS.md to find telegram channels
  const interestsPath = path.join(__dirname, '..', '00-inbox', 'MY-INTERESTS.md');
  let channels = ['sectanews']; // default fallback
  let lookbackDays = 1;

  if (fs.existsSync(interestsPath)) {
    const content = fs.readFileSync(interestsPath, 'utf8');
    // Extract lookback days
    const lookbackMatch = content.match(/Lookback Period.*:\s*(\d+)/i);
    if (lookbackMatch) {
      lookbackDays = parseInt(lookbackMatch[1], 10);
    }
    // Extract Telegram channels (lines starting with - containing t.me/ or telegram.me/)
    const tgLines = content.split('\n').filter(line => line.includes('t.me/') || line.includes('telegram.me/') || line.includes('Telegram Channel'));
    const extractedChannels = [];
    tgLines.forEach(line => {
      const match = line.match(/(?:t\.me\/|telegram\.me\/)(s\/)?([a-zA-Z0-9_]+)/);
      if (match && match[2]) {
        extractedChannels.push(match[2]);
      }
    });
    if (extractedChannels.length > 0) {
      channels = [...new Set(extractedChannels)];
    }
  }

  console.log(`Searching Telegram channels: ${channels.join(', ')} (Lookback: ${lookbackDays} days)`);
  
  const allMessages = [];
  for (const channel of channels) {
    try {
      const html = await fetchChannelHtml(channel);
      const msgs = parseChannel(channel, html, lookbackDays);
      allMessages.push(...msgs);
      console.log(`Successfully fetched ${msgs.length} recent messages from @${channel}`);
    } catch (err) {
      console.error(`Error fetching @${channel}:`, err.message);
    }
  }

  // Sort messages by date descending
  allMessages.sort((a, b) => new Date(b.date) - new Date(a.date));

  // Write to 00-inbox/raw-telegram.md
  const targetPath = path.join(__dirname, '..', '00-inbox', 'raw-telegram.md');
  let output = `# Raw Telegram News\n\nGenerated: ${new Date().toISOString().replace('T', ' ').substring(0, 16)}\n\n`;
  
  if (allMessages.length === 0) {
    output += `No messages found in the last ${lookbackDays} days.\n`;
  } else {
    allMessages.forEach(msg => {
      output += `### [@${msg.channel}](${msg.link}) - ${msg.date}\n`;
      output += `${msg.text.split('\n').map(line => `> ${line}`).join('\n')}\n\n---\n\n`;
    });
  }

  fs.writeFileSync(targetPath, output, 'utf8');
  console.log(`Saved compiled Telegram feed to ${targetPath}`);
}

main().catch(err => {
  console.error('Execution failed:', err);
});
