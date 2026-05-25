const discordTranscripts = require('discord-html-transcripts');
const fs = require('fs');
const path = require('path');

const transcriptsDir = path.join(__dirname, '..', '..', 'transcripts');
if (!fs.existsSync(transcriptsDir)) {
  fs.mkdirSync(transcriptsDir, { recursive: true });
}

async function generateTranscript(channel, ticket) {
  try {
    const htmlTranscript = await discordTranscripts.createTranscript(channel, {
      returnType: 'buffer',
      poweredBy: false,
    });

    const fileName = `ticket-${ticket.id}-${ticket.user_id}-${Date.now()}`;

    const htmlPath = path.join(transcriptsDir, `${fileName}.html`);
    fs.writeFileSync(htmlPath, htmlTranscript);

    const messages = await channel.messages.fetch({ limit: 100 });
    const sorted = [...messages.values()].sort(
      (a, b) => a.createdTimestamp - b.createdTimestamp,
    );

    let txtContent = `=== TRANSCRIPT DO TICKET #${ticket.id} ===\n`;
    txtContent += `Usuário: ${ticket.user_id}\n`;
    txtContent += `Assunto: ${ticket.subject}\n`;
    txtContent += `Criado em: ${ticket.created_at}\n`;
    txtContent += `${'='.repeat(40)}\n\n`;

    for (const msg of sorted) {
      const time = msg.createdAt.toLocaleString('pt-BR');
      txtContent += `[${time}] ${msg.author.tag}: ${msg.content}\n`;

      if (msg.attachments.size > 0) {
        msg.attachments.forEach(att => {
          txtContent += `  📎 Anexo: ${att.url}\n`;
        });
      }
    }

    const txtPath = path.join(transcriptsDir, `${fileName}.txt`);
    fs.writeFileSync(txtPath, txtContent, 'utf-8');

    return { htmlPath, txtPath, htmlBuffer: htmlTranscript };
  } catch (err) {
    console.error('Erro ao gerar transcript:', err);
    return null;
  }
}

module.exports = { generateTranscript };
