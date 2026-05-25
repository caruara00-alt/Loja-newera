// ============================================
// COMANDO !stats — Painel de Estatísticas de Vendas
// Cole este código dentro do seu index.js,
// dentro do evento client.on('messageCreate')
// ============================================

// Adicione no topo do seu index.js (se ainda não tiver):
// const { EmbedBuilder } = require('discord.js');

// Variável para armazenar vendas (adicione no topo do index.js):
// Se você já tem um sistema de vendas, pode puxar os dados de lá
let vendas = [];

// Cole isso dentro do client.on('messageCreate', async message => { ... })
// Logo junto dos outros comandos com !

async function statsCommand(message) {
  // Filtra vendas da última semana
  const umaSemanaAtras = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const vendasSemana = vendas.filter(v => v.data >= umaSemanaAtras);

  // Filtra vendas do mês
  const umMesAtras = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const vendasMes = vendas.filter(v => v.data >= umMesAtras);

  // Calcula valores
  const totalSemana = vendasSemana.reduce((acc, v) => acc + v.valor, 0);
  const totalMes = vendasMes.reduce((acc, v) => acc + v.valor, 0);
  const totalGeral = vendas.reduce((acc, v) => acc + v.valor, 0);

  // Top vendedores da semana
  const vendedores = {};
  vendasSemana.forEach(v => {
    vendedores[v.vendedor] = (vendedores[v.vendedor] || 0) + 1;
  });
  const topVendedores = Object.entries(vendedores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map((v, i) => `**${i + 1}.** <@${v[0]}> — ${v[1]} venda(s)`)
    .join('\n') || 'Nenhuma venda esta semana';

  const embed = {
    title: '📊 Estatísticas — REAL COMMUNITY',
    color: 0x00bfff,
    fields: [
      { name: '💰 Vendas (Semana)', value: `${vendasSemana.length} vendas\nR$ ${totalSemana.toFixed(2)}`, inline: true },
      { name: '📅 Vendas (Mês)', value: `${vendasMes.length} vendas\nR$ ${totalMes.toFixed(2)}`, inline: true },
      { name: '📈 Total Geral', value: `${vendas.length} vendas\nR$ ${totalGeral.toFixed(2)}`, inline: true },
      { name: '🏆 Top Vendedores (Semana)', value: topVendedores },
    ],
    footer: { text: 'REAL COMMUNITY — Sistema de Vendas' },
    timestamp: new Date().toISOString(),
  };

  await message.channel.send({ embeds: [embed] });
}

// ============================================
// COMO USAR NO SEU BOT:
// ============================================
//
// 1. No seu index.js, dentro do messageCreate, adicione:
//
//    if (message.content === '!stats') {
//      return statsCommand(message);
//    }
//
// 2. Para registrar uma venda, use !venda @usuario valor:
//
//    if (message.content.startsWith('!venda')) {
//      const usuario = message.mentions.users.first();
//      const args = message.content.split(' ');
//      const valor = parseFloat(args[args.length - 1]) || 0;
//      vendas.push({
//        vendedor: message.author.id,
//        cliente: usuario ? usuario.id : 'desconhecido',
//        valor: valor,
//        data: Date.now(),
//      });
//      message.channel.send(`✅ Venda de R$ ${valor.toFixed(2)} registrada!`);
//    }
//
// ============================================

module.exports = { statsCommand, vendas };
