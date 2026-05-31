const {
  Client,
  GatewayIntentBits,
  AttachmentBuilder,
  PermissionFlagsBits,
  MessageFlags,
  REST,
  Routes,
  SlashCommandBuilder,
  ContainerBuilder,
  TextDisplayBuilder,
  SeparatorBuilder,
  SeparatorSpacingSize,
  MediaGalleryBuilder,
  MediaGalleryItemBuilder,
} = require('discord.js');
const { createCanvas, loadImage } = require('@napi-rs/canvas');
require('dotenv').config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
  ],
});

// ── Channel IDs ──────────────────────────────────────────────────────────────
const WELCOME_CHANNEL_ID   = process.env.WELCOME_CHANNEL_ID;
const RULES_CHANNEL_ID     = '1510657530659999865';
const ROLES_CHANNEL_ID     = '1510658395630469170';
const ANNOUNCE_CHANNEL_ID  = '1510657812857094304';
const EXTRA_CHANNEL_ID     = '1510657371767050300';
const CHAT_CHANNEL_ID      = '1510658864373039124';
const GALLERY_CHANNEL_ID   = '1510659138462552226';
const ADVERTISE_CHANNEL_ID = '1510658214448988241';
const MAIN_CHANNEL_ID      = '1510657371767050300';

// ── Custom server emojis ─────────────────────────────────────────────────────
const E = {
  diamond: '<:94aa265fae4c410780c61ead284814bd:1224105844807827557>',
  grass:   '<:bf96e9260f6c4097be1026898be4bb5e:1224105855864144042>',
  sword:   '<:aef1efa5ee99446d8b4b9cc37c2cb0b2:1224105846485815326>',
  heart:   '<:e694785d175f478687a80f8a4ce75159:1224105848020926515>',
};

// ── Cherry blossom accent colour ─────────────────────────────────────────────
const BLOSSOM = 0xe8a0b4;

function ordinal(n) {
  const s = ['th', 'st', 'nd', 'rd'], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

// ── Components V2 embed builders ─────────────────────────────────────────────

function buildAboutEmbed() {
  return new ContainerBuilder()
    .setAccentColor(BLOSSOM)
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          `# 🌸  The Hideout  🌸`,
          ``,
          `> A **friendly Minecraft gaming community** built for players of every level. Whether you're a seasoned builder, a PvP warrior, or just picking up a pickaxe for the first time — there's a place for you here. ${E.grass} ${E.sword}`,
          ``,
          `*"Build your world. Find your people."* ${E.heart}`,
        ].join('\n')
      )
    )
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large).setDivider(true)
    )
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          `## ✦  About Us`,
          ``,
          `The Hideout started as a small circle of Minecraft friends and grew into a warm, welcoming space where anyone can jump in, explore, create, and connect. We keep things friendly, drama-free, and fun.`,
          ``,
          `${E.diamond}  **Always free to join**`,
          `${E.diamond}  **Active community events**`,
          `${E.diamond}  **Open to all playstyles**`,
        ].join('\n')
      )
    )
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large).setDivider(true)
    )
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          `## ✦  Get Started`,
          ``,
          `<#${RULES_CHANNEL_ID}>  ·  Read the rules first`,
          `<#${ROLES_CHANNEL_ID}>  ·  Pick up some free roles`,
          `<#${MAIN_CHANNEL_ID}>  ·  Say hello in main chat`,
        ].join('\n')
      )
    )
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(false)
    )
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `-# 🌸  The Hideout  •  Minecraft Community`
      )
    );
}

function buildChannelsEmbed() {
  return new ContainerBuilder()
    .setAccentColor(BLOSSOM)
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(`# 🌸  Channel Guide`)
    )
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large).setDivider(true)
    )
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          `## 📖  Rules`,
          `<#${RULES_CHANNEL_ID}>`,
          `Start here — keeps everyone safe and the vibes good.`,
          ``,
          `## 🎭  Roles`,
          `<#${ROLES_CHANNEL_ID}>`,
          `Claim free roles and customise your profile.`,
        ].join('\n')
      )
    )
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large).setDivider(true)
    )
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          `## 🏠  Main`,
          `<#${MAIN_CHANNEL_ID}>`,
          `The heart of the server. Jump in and hang out.`,
          ``,
          `## 💬  Chat`,
          `<#${CHAT_CHANNEL_ID}>`,
          `Meet people, make friends, talk about anything.`,
        ].join('\n')
      )
    )
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large).setDivider(true)
    )
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          `## 🖼️  Gallery`,
          `<#${GALLERY_CHANNEL_ID}>`,
          `Show off your builds, screenshots & captures.`,
          ``,
          `## 📢  Advertise`,
          `<#${ADVERTISE_CHANNEL_ID}>`,
          `Spread the word and help us grow.`,
        ].join('\n')
      )
    )
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(false)
    )
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `-# 🌸  The Hideout  •  Channel Directory`
      )
    );
}

// ── Canvas banner for the rules embed ────────────────────────────────────────
async function generateRulesBanner() {
  const W = 1100, H = 200;
  const canvas = createCanvas(W, H);
  const ctx    = canvas.getContext('2d');

  // Base
  ctx.fillStyle = '#0e0a0f';
  ctx.fillRect(0, 0, W, H);

  // Centred radial bloom
  const bloom = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, 480);
  bloom.addColorStop(0,   'rgba(95,20,55,0.60)');
  bloom.addColorStop(0.5, 'rgba(55,10,35,0.30)');
  bloom.addColorStop(1,   'rgba(0,0,0,0)');
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, W, H);

  // Edge vignette
  const vig = ctx.createRadialGradient(W/2, H/2, H*0.2, W/2, H/2, W*0.75);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.65)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Petals — symmetrical scatter, left & right
  const petals = [
    { x: 55,  y: 28,  s: 13, a: 0.8,  o: 0.30 },
    { x: 130, y: 55,  s: 16, a: 2.2,  o: 0.38 },
    { x: 210, y: 22,  s: 10, a: 1.5,  o: 0.24 },
    { x: 285, y: 60,  s: 14, a: 0.4,  o: 0.32 },
    { x: 55,  y: 155, s: 10, a: 1.8,  o: 0.22 },
    { x: 155, y: 165, s: 13, a: 3.0,  o: 0.26 },
    { x: 260, y: 150, s: 9,  a: 0.6,  o: 0.20 },
    { x: 820, y: 25,  s: 15, a: 1.2,  o: 0.34 },
    { x: 900, y: 58,  s: 11, a: 2.8,  o: 0.28 },
    { x: 975, y: 20,  s: 17, a: 0.3,  o: 0.40 },
    { x: 1050,y: 50,  s: 12, a: 1.9,  o: 0.30 },
    { x: 840, y: 155, s: 9,  a: 2.4,  o: 0.20 },
    { x: 940, y: 165, s: 14, a: 0.7,  o: 0.26 },
    { x: 1040,y: 148, s: 11, a: 3.1,  o: 0.22 },
  ];

  function drawPetal(cx, cy, size, angle, opacity) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.globalAlpha = opacity;
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.55, size * 0.28, size * 0.55, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#f0b8cc';
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.13, 0, Math.PI * 2);
    ctx.fillStyle = '#fce4ee';
    ctx.fill();
    ctx.restore();
  }
  petals.forEach(p => drawPetal(p.x, p.y, p.s, p.a, p.o));

  // Centre text block
  const cx = W / 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  // Small label
  ctx.fillStyle = 'rgba(215,140,168,0.65)';
  ctx.font = '400 11px sans-serif';
  ctx.letterSpacing = '6px';
  ctx.fillText('THE  HIDEOUT', cx, H / 2 - 30);
  ctx.letterSpacing = '0px';

  // Title — glow layers
  ctx.font = 'bold 58px sans-serif';
  ctx.shadowColor = 'rgba(225,130,175,0.55)';
  ctx.shadowBlur  = 24;
  ctx.fillStyle   = 'rgba(255,210,228,0.22)';
  ctx.fillText('RULES & GUIDELINES', cx, H / 2 + 22);

  ctx.shadowBlur  = 10;
  ctx.fillStyle   = 'rgba(255,225,238,0.40)';
  ctx.fillText('RULES & GUIDELINES', cx, H / 2 + 22);

  ctx.shadowBlur  = 0;
  ctx.fillStyle   = '#faeef2';
  ctx.fillText('RULES & GUIDELINES', cx, H / 2 + 22);

  // Flanking accent lines
  const tw = ctx.measureText('RULES & GUIDELINES').width;
  const pad = 24;
  const lineY = H / 2 + 30;

  const lineL = ctx.createLinearGradient(cx - tw / 2 - pad - 80, 0, cx - tw / 2 - pad, 0);
  lineL.addColorStop(0, 'rgba(210,130,165,0)');
  lineL.addColorStop(1, 'rgba(210,130,165,0.75)');
  ctx.strokeStyle = lineL; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(cx - tw / 2 - pad - 80, lineY); ctx.lineTo(cx - tw / 2 - pad, lineY); ctx.stroke();

  const lineR = ctx.createLinearGradient(cx + tw / 2 + pad, 0, cx + tw / 2 + pad + 80, 0);
  lineR.addColorStop(0, 'rgba(210,130,165,0.75)');
  lineR.addColorStop(1, 'rgba(210,130,165,0)');
  ctx.strokeStyle = lineR;
  ctx.beginPath(); ctx.moveTo(cx + tw / 2 + pad, lineY); ctx.lineTo(cx + tw / 2 + pad + 80, lineY); ctx.stroke();

  // Bottom accent bar
  const bar = ctx.createLinearGradient(0, 0, W, 0);
  bar.addColorStop(0,    'rgba(0,0,0,0)');
  bar.addColorStop(0.15, 'rgba(215,125,160,0.80)');
  bar.addColorStop(0.55, 'rgba(170,105,205,0.80)');
  bar.addColorStop(0.85, 'rgba(215,125,160,0.80)');
  bar.addColorStop(1,    'rgba(0,0,0,0)');
  ctx.fillStyle = bar;
  ctx.fillRect(0, H - 3, W, 3);

  return canvas.toBuffer('image/png');
}

async function buildRulesEmbed() {
  const bannerBuffer = await generateRulesBanner();
  const bannerFile   = new AttachmentBuilder(bannerBuffer, { name: 'hideout-rules.png' });

  const container = new ContainerBuilder()
    .setAccentColor(BLOSSOM)

    // Banner
    .addMediaGalleryComponents(
      new MediaGalleryBuilder().addItems(
        new MediaGalleryItemBuilder().setURL('attachment://hideout-rules.png')
      )
    )
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(false)
    )

    // Intro
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `By being here you agree to follow these rules. They exist to keep **The Hideout** a welcoming space for everyone.`
      )
    )

    // Conduct
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large).setDivider(true)
    )
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          `### __🤝  Conduct__`,
          ``,
          `> **1.** Treat all members and staff with respect.`,
          `> **2.** No harassment, hate speech, racism or discrimination.`,
          `> **3.** No toxic, disruptive or deliberately annoying behaviour.`,
          `> **4.** Keep personal arguments out of public channels.`,
        ].join('\n')
      )
    )

    // Content
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large).setDivider(true)
    )
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          `### __💬  Content & Chat__`,
          ``,
          `> **5.** No spam, flooding or mass-pinging members or roles.`,
          `> **6.** No NSFW or disturbing content anywhere on the server.`,
          `> **7.** Post in the correct channels — keep things where they belong.`,
          `> **8.** No advertising other servers or socials without permission.`,
        ].join('\n')
      )
    )

    // Punishments
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large).setDivider(true)
    )
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          `### __⚖️  Punishments__`,
          ``,
          `⚠️  **Warn**  ·  🔇  **Mute**  ·  🚫  **Kick**  ·  🔨  **Ban**`,
          ``,
          `-# Severity and history determine the outcome. Staff have final say.`,
        ].join('\n')
      )
    )

    // Footer
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large).setDivider(true)
    )
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `-# 🌸  **The Hideout**  •  Always follow [Discord's community guidelines](https://discord.com/guidelines).`
      )
    );

  return { components: [container], files: [bannerFile] };
}

// ── Canvas banner for the server info embed ──────────────────────────────────
async function generateServerBanner(guild) {
  const W = 1100, H = 220;
  const canvas = createCanvas(W, H);
  const ctx    = canvas.getContext('2d');

  // ── Rich background ─────────────────────────────────────────────────────────
  // Deep dark base
  ctx.fillStyle = '#100b10';
  ctx.fillRect(0, 0, W, H);

  // Radial plum bloom from left-centre
  const bloom = ctx.createRadialGradient(200, H / 2, 0, 200, H / 2, 420);
  bloom.addColorStop(0,   'rgba(110,30,65,0.55)');
  bloom.addColorStop(0.5, 'rgba(70,15,45,0.30)');
  bloom.addColorStop(1,   'rgba(0,0,0,0)');
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, W, H);

  // Subtle right-side highlight
  const rhigh = ctx.createLinearGradient(W * 0.55, 0, W, H);
  rhigh.addColorStop(0, 'rgba(0,0,0,0)');
  rhigh.addColorStop(1, 'rgba(60,10,40,0.35)');
  ctx.fillStyle = rhigh;
  ctx.fillRect(0, 0, W, H);

  // Vignette edges
  const vig = ctx.createRadialGradient(W/2, H/2, H*0.25, W/2, H/2, H);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // ── Cherry blossom petals ──────────────────────────────────────────────────
  const petals = [
    // top row
    { x: 420, y: 18,  s: 11, a: 0.8,  o: 0.28 },
    { x: 510, y: 36,  s: 15, a: 2.1,  o: 0.38 },
    { x: 600, y: 14,  s: 9,  a: 1.4,  o: 0.22 },
    { x: 680, y: 42,  s: 17, a: 0.5,  o: 0.44 },
    { x: 760, y: 20,  s: 12, a: 3.0,  o: 0.30 },
    { x: 840, y: 50,  s: 19, a: 1.7,  o: 0.40 },
    { x: 920, y: 28,  s: 10, a: 2.4,  o: 0.26 },
    { x: 1000,y: 55,  s: 14, a: 0.3,  o: 0.35 },
    { x: 1070,y: 32,  s: 16, a: 1.9,  o: 0.32 },
    // bottom row
    { x: 450, y: 175, s: 8,  a: 1.1,  o: 0.18 },
    { x: 600, y: 190, s: 11, a: 2.7,  o: 0.22 },
    { x: 720, y: 178, s: 9,  a: 0.6,  o: 0.20 },
    { x: 870, y: 185, s: 12, a: 3.3,  o: 0.24 },
    { x: 1010,y: 192, s: 8,  a: 1.5,  o: 0.18 },
    { x: 1080,y: 170, s: 10, a: 2.0,  o: 0.20 },
    // mid-scatter
    { x: 540, y: 110, s: 7,  a: 0.9,  o: 0.14 },
    { x: 950, y: 100, s: 8,  a: 1.3,  o: 0.16 },
  ];

  function drawPetal(cx, cy, size, angle, opacity) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.globalAlpha = opacity;
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.55, size * 0.28, size * 0.55, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#f0b8cc';
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.13, 0, Math.PI * 2);
    ctx.fillStyle = '#fce4ee';
    ctx.fill();
    ctx.restore();
  }
  petals.forEach(p => drawPetal(p.x, p.y, p.s, p.a, p.o));

  // ── Server icon (left, larger) ─────────────────────────────────────────────
  const ix = 95, iy = H / 2, ir = 74;

  // Multi-layer glow
  for (let r = ir + 50; r > ir; r -= 10) {
    const alpha = 0.04 * (1 - (r - ir) / 50);
    ctx.beginPath();
    ctx.arc(ix, iy, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(230,140,175,${alpha})`;
    ctx.fill();
  }

  // Icon clip
  ctx.save();
  ctx.beginPath(); ctx.arc(ix, iy, ir, 0, Math.PI * 2); ctx.clip();
  try {
    const icon = await loadImage(guild.iconURL({ extension: 'png', size: 512 }));
    ctx.drawImage(icon, ix - ir, iy - ir, ir * 2, ir * 2);
  } catch {
    const fallback = ctx.createRadialGradient(ix, iy, 0, ix, iy, ir);
    fallback.addColorStop(0, '#2a1520'); fallback.addColorStop(1, '#120a0e');
    ctx.fillStyle = fallback; ctx.fillRect(ix - ir, iy - ir, ir * 2, ir * 2);
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(240,160,185,0.6)';
    ctx.font = 'bold 60px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('H', ix, iy + 2);
  }
  ctx.restore();

  // Icon ring — double stroke
  ctx.strokeStyle = 'rgba(240,160,185,0.18)';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(ix, iy, ir + 4, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(215,130,160,0.70)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(ix, iy, ir + 1, 0, Math.PI * 2); ctx.stroke();

  // ── Vertical separator ─────────────────────────────────────────────────────
  const sx = ix + ir + 42;
  const sg = ctx.createLinearGradient(0, 30, 0, H - 30);
  sg.addColorStop(0,   'rgba(210,130,160,0)');
  sg.addColorStop(0.25,'rgba(210,130,160,0.45)');
  sg.addColorStop(0.75,'rgba(210,130,160,0.45)');
  sg.addColorStop(1,   'rgba(210,130,160,0)');
  ctx.strokeStyle = sg; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(sx, 30); ctx.lineTo(sx, H - 30); ctx.stroke();

  // ── Text block ─────────────────────────────────────────────────────────────
  const tx = sx + 44;
  const midY = H / 2;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Top label — spaced caps
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(220,145,170,0.65)';
  ctx.font = '400 11px sans-serif';
  ctx.letterSpacing = '5px';
  ctx.fillText('MINECRAFT  COMMUNITY', tx, midY - 50);
  ctx.letterSpacing = '0px';

  // Title glow layer 1 (wide soft glow)
  ctx.shadowColor = 'rgba(230,140,180,0.6)';
  ctx.shadowBlur  = 22;
  ctx.fillStyle   = 'rgba(255,210,225,0.25)';
  ctx.font        = 'bold 72px sans-serif';
  ctx.fillText('THE HIDEOUT', tx, midY + 16);

  // Title glow layer 2 (tighter)
  ctx.shadowBlur  = 10;
  ctx.fillStyle   = 'rgba(255,225,235,0.45)';
  ctx.fillText('THE HIDEOUT', tx, midY + 16);

  // Title — crisp final pass
  ctx.shadowBlur  = 0;
  ctx.fillStyle   = '#faeef2';
  ctx.fillText('THE HIDEOUT', tx, midY + 16);

  // Thin accent line under title
  const titleWidth = ctx.measureText('THE HIDEOUT').width;
  const lineGrad = ctx.createLinearGradient(tx, 0, tx + titleWidth, 0);
  lineGrad.addColorStop(0,   'rgba(220,140,170,0.85)');
  lineGrad.addColorStop(0.6, 'rgba(180,110,210,0.60)');
  lineGrad.addColorStop(1,   'rgba(180,110,210,0)');
  ctx.strokeStyle = lineGrad; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(tx, midY + 24); ctx.lineTo(tx + titleWidth + 30, midY + 24); ctx.stroke();

  // Tagline
  ctx.fillStyle = 'rgba(205,165,178,0.55)';
  ctx.font      = '300 17px sans-serif';
  ctx.fillText('"Build your world. Find your people."', tx, midY + 50);

  // ── Bottom accent bar ──────────────────────────────────────────────────────
  const bar = ctx.createLinearGradient(0, 0, W, 0);
  bar.addColorStop(0,    'rgba(0,0,0,0)');
  bar.addColorStop(0.15, 'rgba(220,130,165,0.80)');
  bar.addColorStop(0.55, 'rgba(175,110,210,0.80)');
  bar.addColorStop(0.85, 'rgba(220,130,165,0.80)');
  bar.addColorStop(1,    'rgba(0,0,0,0)');
  ctx.fillStyle = bar;
  ctx.fillRect(0, H - 3, W, 3);

  return canvas.toBuffer('image/png');
}

// ── Server info embed (async — generates the banner) ─────────────────────────
async function buildServerMessage(guild) {
  const bannerBuffer = await generateServerBanner(guild);
  const bannerFile   = new AttachmentBuilder(bannerBuffer, { name: 'hideout-banner.png' });

  const container = new ContainerBuilder()
    .setAccentColor(BLOSSOM)

    // Banner image
    .addMediaGalleryComponents(
      new MediaGalleryBuilder().addItems(
        new MediaGalleryItemBuilder().setURL('attachment://hideout-banner.png')
      )
    )
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(false)
    )

    // About
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          `### __About The Hideout__`,
          ``,
          `Welcome to **The Hideout** — a friendly Minecraft gaming community built for players of every level. Whether you're here to build, fight, or just vibe and make friends, **there's always a place for you here.**`,
          ``,
          `> 🌸  **Always free** to join`,
          `> ⚔️  Open to **all playstyles** & skill levels`,
          `> 💬  Active community with **events & good vibes**`,
        ].join('\n')
      )
    )

    // Channels
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large).setDivider(true)
    )
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(`### __Channels__`)
    )
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(false)
    )
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          `📖  **Rules** — <#${RULES_CHANNEL_ID}>`,
          `-# Start here before anything else.`,
          ``,
          `🎭  **Roles** — <#${ROLES_CHANNEL_ID}>`,
          `-# Pick up free roles and customise your profile.`,
          ``,
          `🏠  **Main** — <#${MAIN_CHANNEL_ID}>`,
          `-# The heart of the server — jump in and hang out.`,
          ``,
          `💬  **Chat** — <#${CHAT_CHANNEL_ID}>`,
          `-# Meet people, make friends, talk about anything.`,
          ``,
          `🖼️  **Gallery** — <#${GALLERY_CHANNEL_ID}>`,
          `-# Show off your builds, screenshots & captures.`,
          ``,
          `📢  **Advertise** — <#${ADVERTISE_CHANNEL_ID}>`,
          `-# Spread the word and help us grow.`,
        ].join('\n')
      )
    )

    // Footer
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large).setDivider(true)
    )
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `-# 🌸  **The Hideout**  •  For full rules see <#${RULES_CHANNEL_ID}>  •  Always follow [Discord's community guidelines](https://discord.com/guidelines).`
      )
    );

  return { components: [container], files: [bannerFile] };
}

// ── Canvas banner for the boosts embed ───────────────────────────────────────
async function generateBoostsBanner() {
  const W = 1100, H = 200;
  const canvas = createCanvas(W, H);
  const ctx    = canvas.getContext('2d');

  // Deep base — darker purple-black
  ctx.fillStyle = '#0a0810';
  ctx.fillRect(0, 0, W, H);

  // Centred purple-pink radial bloom
  const bloom = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, 500);
  bloom.addColorStop(0,   'rgba(120,30,160,0.55)');
  bloom.addColorStop(0.4, 'rgba(90,15,110,0.30)');
  bloom.addColorStop(1,   'rgba(0,0,0,0)');
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, W, H);

  // Pink right blush
  const rblush = ctx.createRadialGradient(W, H / 2, 0, W, H / 2, 380);
  rblush.addColorStop(0,   'rgba(200,60,130,0.35)');
  rblush.addColorStop(1,   'rgba(0,0,0,0)');
  ctx.fillStyle = rblush;
  ctx.fillRect(0, 0, W, H);

  // Edge vignette
  const vig = ctx.createRadialGradient(W/2, H/2, H*0.2, W/2, H/2, W*0.75);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.65)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Petals — symmetrical, magenta-pink tint
  const petals = [
    { x: 45,  y: 30,  s: 13, a: 0.7,  o: 0.32 },
    { x: 120, y: 58,  s: 16, a: 2.1,  o: 0.38 },
    { x: 205, y: 22,  s: 10, a: 1.4,  o: 0.26 },
    { x: 280, y: 62,  s: 14, a: 0.4,  o: 0.30 },
    { x: 60,  y: 152, s: 11, a: 1.9,  o: 0.22 },
    { x: 160, y: 165, s: 13, a: 3.1,  o: 0.28 },
    { x: 255, y: 148, s: 9,  a: 0.6,  o: 0.20 },
    { x: 825, y: 28,  s: 15, a: 1.2,  o: 0.36 },
    { x: 905, y: 60,  s: 11, a: 2.7,  o: 0.28 },
    { x: 978, y: 22,  s: 17, a: 0.3,  o: 0.42 },
    { x: 1052,y: 52,  s: 12, a: 1.8,  o: 0.30 },
    { x: 845, y: 152, s: 9,  a: 2.3,  o: 0.22 },
    { x: 942, y: 162, s: 14, a: 0.8,  o: 0.28 },
    { x: 1042,y: 145, s: 11, a: 3.0,  o: 0.24 },
  ];

  function drawPetal(cx, cy, size, angle, opacity) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.globalAlpha = opacity;
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.55, size * 0.28, size * 0.55, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#d880f0';
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.13, 0, Math.PI * 2);
    ctx.fillStyle = '#f0c0ff';
    ctx.fill();
    ctx.restore();
  }
  petals.forEach(p => drawPetal(p.x, p.y, p.s, p.a, p.o));

  // Centre text
  const cx = W / 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  // Small label
  ctx.fillStyle = 'rgba(210,140,240,0.65)';
  ctx.font = '400 11px sans-serif';
  ctx.letterSpacing = '6px';
  ctx.fillText('THE  HIDEOUT', cx, H / 2 - 30);
  ctx.letterSpacing = '0px';

  // Title — 3-layer glow
  ctx.font = 'bold 58px sans-serif';
  ctx.shadowColor = 'rgba(185,80,240,0.60)';
  ctx.shadowBlur  = 28;
  ctx.fillStyle   = 'rgba(230,170,255,0.20)';
  ctx.fillText('SERVER BOOSTERS', cx, H / 2 + 22);

  ctx.shadowBlur  = 12;
  ctx.fillStyle   = 'rgba(240,190,255,0.42)';
  ctx.fillText('SERVER BOOSTERS', cx, H / 2 + 22);

  ctx.shadowBlur  = 0;
  ctx.fillStyle   = '#f5eaff';
  ctx.fillText('SERVER BOOSTERS', cx, H / 2 + 22);

  // Flanking lines
  const tw  = ctx.measureText('SERVER BOOSTERS').width;
  const pad = 24;
  const lineY = H / 2 + 30;

  const lineL = ctx.createLinearGradient(cx - tw/2 - pad - 80, 0, cx - tw/2 - pad, 0);
  lineL.addColorStop(0, 'rgba(185,90,235,0)');
  lineL.addColorStop(1, 'rgba(185,90,235,0.75)');
  ctx.strokeStyle = lineL; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(cx - tw/2 - pad - 80, lineY); ctx.lineTo(cx - tw/2 - pad, lineY); ctx.stroke();

  const lineR = ctx.createLinearGradient(cx + tw/2 + pad, 0, cx + tw/2 + pad + 80, 0);
  lineR.addColorStop(0, 'rgba(185,90,235,0.75)');
  lineR.addColorStop(1, 'rgba(185,90,235,0)');
  ctx.strokeStyle = lineR;
  ctx.beginPath(); ctx.moveTo(cx + tw/2 + pad, lineY); ctx.lineTo(cx + tw/2 + pad + 80, lineY); ctx.stroke();

  // Bottom bar — purple to pink gradient
  const bar = ctx.createLinearGradient(0, 0, W, 0);
  bar.addColorStop(0,    'rgba(0,0,0,0)');
  bar.addColorStop(0.15, 'rgba(155,60,220,0.85)');
  bar.addColorStop(0.55, 'rgba(220,60,140,0.85)');
  bar.addColorStop(0.85, 'rgba(155,60,220,0.85)');
  bar.addColorStop(1,    'rgba(0,0,0,0)');
  ctx.fillStyle = bar;
  ctx.fillRect(0, H - 3, W, 3);

  return canvas.toBuffer('image/png');
}

async function buildBoostsEmbed() {
  const bannerBuffer = await generateBoostsBanner();
  const bannerFile   = new AttachmentBuilder(bannerBuffer, { name: 'hideout-boosters.png' });

  const container = new ContainerBuilder()
    .setAccentColor(0xb060e0)

    // Banner
    .addMediaGalleryComponents(
      new MediaGalleryBuilder().addItems(
        new MediaGalleryItemBuilder().setURL('attachment://hideout-boosters.png')
      )
    )
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(false)
    )

    // Intro
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          `### __💜  Booster Perks__`,
          ``,
          `Boosting **The Hideout** directly supports the server and unlocks exclusive perks as a thank you. Every boost counts. 💜`,
        ].join('\n')
      )
    )

    // Perks list
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large).setDivider(true)
    )
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          `### __✨  Your Perks__`,
          ``,
          `> 🚀  **10% Quicker Level Up** — climb the ranks faster than everyone else.`,
          `> 👑  **Hoisted Role** — stand out visibly under the Boosters section.`,
          `> ✏️  **Change Nickname** — set your own nickname anytime you like.`,
          `> 🔊  **Elite VC Access** — exclusive voice channel just for boosters.`,
          `> 💎  **Nitro VC Access** — access to premium quality voice channels.`,
          `> 🎨  **Any Color Role** — pick any color role to match your style.`,
          `> 🌟  **Custom Role** — a fully personalised role made just for you.`,
        ].join('\n')
      )
    )

    // How to claim
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large).setDivider(true)
    )
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        [
          `### __📩  How to Claim__`,
          ``,
          `> Open a ticket or DM a staff member after boosting to claim your **custom role** and **color role**.`,
          `> Your other perks are applied **automatically** once the boost registers.`,
        ].join('\n')
      )
    )

    // Footer
    .addSeparatorComponents(
      new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large).setDivider(true)
    )
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(
        `-# 💜  **The Hideout**  •  Thank you for supporting the server  •  Perks are active as long as your boost is active.`
      )
    );

  return { components: [container], files: [bannerFile] };
}

// ── Register slash commands ──────────────────────────────────────────────────
async function registerCommands(clientId, guildId) {
  const commands = [
    new SlashCommandBuilder()
      .setName('setup')
      .setDescription('Post a server info embed to a channel')
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
      .addChannelOption(opt =>
        opt.setName('channel')
          .setDescription('Channel to post the embed in')
          .setRequired(true)
      )
      .addStringOption(opt =>
        opt.setName('info')
          .setDescription('Which embed to post')
          .setRequired(true)
          .addChoices(
            { name: '🌸  Server — Full server info (about + channels + rules)', value: 'server' },
            { name: '🌸  About — Welcome & about the server',                   value: 'about' },
            { name: '🗺️  Channels — Full channel directory',                    value: 'channels' },
            { name: '📖  Rules — Server rules & punishments',                   value: 'rules' },
            { name: '💜  Boosters — Booster perks & rewards',                   value: 'boosts' },
          )
      )
      .toJSON(),
  ];

  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_BOT_TOKEN);
  try {
    await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
    console.log(`✓ Slash commands registered in guild ${guildId}`);
  } catch (err) {
    console.error('Failed to register slash commands:', err);
  }
}

// ── Slash command handler ────────────────────────────────────────────────────
client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand() || interaction.commandName !== 'setup') return;

  await interaction.deferReply({ ephemeral: true });

  const target  = interaction.options.getChannel('channel');
  const infoKey = interaction.options.getString('info');

  try {
    if (infoKey === 'server') {
      const { components, files } = await buildServerMessage(interaction.guild);
      await target.send({ components, files, flags: MessageFlags.IsComponentsV2 });
    } else if (infoKey === 'rules') {
      const { components, files } = await buildRulesEmbed();
      await target.send({ components, files, flags: MessageFlags.IsComponentsV2 });
    } else if (infoKey === 'boosts') {
      const { components, files } = await buildBoostsEmbed();
      await target.send({ components, files, flags: MessageFlags.IsComponentsV2 });
    } else {
      const syncMap = { about: buildAboutEmbed, channels: buildChannelsEmbed };
      await target.send({ components: [syncMap[infoKey]()], flags: MessageFlags.IsComponentsV2 });
    }
    await interaction.editReply(`✅ **${infoKey}** embed posted in <#${target.id}>`);
    console.log(`✓ /setup ${infoKey} → #${target.name} by ${interaction.user.tag}`);
  } catch (err) {
    console.error('Error posting embed:', err);
    await interaction.editReply(`❌ Couldn't post in <#${target.id}> — check my Send Messages permission.`);
  }
});

// ── Welcome card ─────────────────────────────────────────────────────────────
async function generateWelcomeCard(member) {
  const W = 1100, H = 380;
  const canvas = createCanvas(W, H);
  const ctx    = canvas.getContext('2d');

  ctx.fillStyle = '#0d0b0e';
  ctx.beginPath(); ctx.roundRect(0, 0, W, H, 20); ctx.fill();

  const wash = ctx.createLinearGradient(W * 0.3, 0, W, H);
  wash.addColorStop(0, 'rgba(0,0,0,0)');
  wash.addColorStop(1, 'rgba(90,30,55,0.18)');
  ctx.fillStyle = wash;
  ctx.beginPath(); ctx.roundRect(0, 0, W, H, 20); ctx.fill();

  const petals = [
    { x: 620, y: 55,  s: 18, a: 0.3,  o: 0.55 },
    { x: 720, y: 30,  s: 13, a: 1.1,  o: 0.35 },
    { x: 820, y: 70,  s: 20, a: 2.2,  o: 0.45 },
    { x: 900, y: 35,  s: 15, a: 0.7,  o: 0.30 },
    { x: 980, y: 80,  s: 22, a: 3.4,  o: 0.50 },
    { x: 1050,y: 45,  s: 14, a: 1.9,  o: 0.38 },
    { x: 670, y: 130, s: 11, a: 2.8,  o: 0.28 },
    { x: 780, y: 155, s: 17, a: 0.5,  o: 0.42 },
    { x: 870, y: 110, s: 12, a: 1.6,  o: 0.32 },
    { x: 960, y: 145, s: 19, a: 2.9,  o: 0.48 },
    { x: 1040,y: 120, s: 16, a: 0.2,  o: 0.36 },
    { x: 640, y: 210, s: 10, a: 3.1,  o: 0.22 },
    { x: 750, y: 240, s: 14, a: 1.4,  o: 0.30 },
    { x: 850, y: 200, s: 18, a: 2.0,  o: 0.40 },
    { x: 940, y: 260, s: 13, a: 0.9,  o: 0.28 },
    { x: 1060,y: 220, s: 20, a: 3.6,  o: 0.44 },
    { x: 700, y: 310, s: 11, a: 1.7,  o: 0.20 },
    { x: 810, y: 340, s: 15, a: 0.4,  o: 0.26 },
    { x: 920, y: 320, s: 17, a: 2.5,  o: 0.32 },
    { x: 1020,y: 355, s: 12, a: 1.2,  o: 0.24 },
    { x: 200, y: 25,  s: 10, a: 0.8,  o: 0.18 },
    { x: 280, y: 50,  s: 8,  a: 2.3,  o: 0.14 },
    { x: 350, y: 20,  s: 12, a: 1.0,  o: 0.16 },
    { x: 580, y: 360, s: 9,  a: 2.7,  o: 0.18 },
    { x: 760, y: 375, s: 11, a: 0.6,  o: 0.20 },
    { x: 990, y: 368, s: 8,  a: 3.2,  o: 0.16 },
  ];

  function drawPetal(cx, cy, size, angle, opacity) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.globalAlpha = opacity;
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / 5);
      ctx.beginPath();
      ctx.ellipse(0, -size * 0.55, size * 0.28, size * 0.55, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#e8a0b4';
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.12, 0, Math.PI * 2);
    ctx.fillStyle = '#f5c8d8';
    ctx.fill();
    ctx.restore();
  }

  petals.forEach(p => drawPetal(p.x, p.y, p.s, p.a, p.o));

  ctx.strokeStyle = 'rgba(180,100,130,0.08)';
  ctx.lineWidth = 1;
  [[1080,0,1060,380],[1020,0,1000,300],[950,0,930,220]].forEach(([x1,y1,x2,y2]) => {
    ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
  });

  ctx.strokeStyle = 'rgba(220,140,170,0.12)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.roundRect(0.5, 0.5, W-1, H-1, 20); ctx.stroke();

  const ax = 110, ay = H / 2, R = 88;
  const glow = ctx.createRadialGradient(ax, ay, R*0.5, ax, ay, R+50);
  glow.addColorStop(0, 'rgba(220,120,160,0.22)');
  glow.addColorStop(1, 'rgba(220,120,160,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(ax, ay, R+50, 0, Math.PI*2); ctx.fill();

  ctx.save();
  ctx.beginPath(); ctx.arc(ax, ay, R, 0, Math.PI*2); ctx.clip();
  try {
    const avatar = await loadImage(member.user.displayAvatarURL({ extension: 'png', size: 512 }));
    ctx.drawImage(avatar, ax-R, ay-R, R*2, R*2);
  } catch {
    ctx.fillStyle = '#1c1520';
    ctx.fillRect(ax-R, ay-R, R*2, R*2);
    ctx.fillStyle = 'rgba(220,140,170,0.4)';
    ctx.font = `300 ${R*0.9}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(member.user.username[0].toUpperCase(), ax, ay+4);
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(210,130,160,0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(ax, ay, R+2, 0, Math.PI*2); ctx.stroke();

  const sepX = ax + R + 48;
  const sepGrad = ctx.createLinearGradient(0, 80, 0, H-80);
  sepGrad.addColorStop(0,   'rgba(200,120,155,0)');
  sepGrad.addColorStop(0.3, 'rgba(200,120,155,0.25)');
  sepGrad.addColorStop(0.7, 'rgba(200,120,155,0.25)');
  sepGrad.addColorStop(1,   'rgba(200,120,155,0)');
  ctx.strokeStyle = sepGrad;
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(sepX, 80); ctx.lineTo(sepX, H-80); ctx.stroke();

  const tx = sepX + 52, midY = H / 2;

  ctx.fillStyle = 'rgba(220,140,170,0.55)';
  ctx.font = '400 11px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.letterSpacing = '3px';
  ctx.fillText('W E L C O M E', tx, midY - 62);
  ctx.letterSpacing = '0px';

  ctx.fillStyle = '#f5eef0';
  ctx.font = '300 54px sans-serif';
  ctx.fillText(member.user.username, tx, midY - 10);

  ctx.fillStyle = 'rgba(200,160,175,0.45)';
  ctx.font = '400 15px sans-serif';
  ctx.fillText(`You are our ${ordinal(member.guild.memberCount)} member`, tx, midY + 28);

  return canvas.toBuffer('image/png');
}

// ── Welcome event ────────────────────────────────────────────────────────────
client.on('guildMemberAdd', async (member) => {
  try {
    const channel = member.guild.channels.cache.get(WELCOME_CHANNEL_ID);
    if (!channel) return console.error('Welcome channel not found.');

    const cardBuffer = await generateWelcomeCard(member);
    const attachment = new AttachmentBuilder(cardBuffer, { name: 'welcome.png' });

    const message = [
      `Welcome <@${member.id}> To **The Hideout**!`,
      ``,
      `__**Overview**__`,
      `<#${RULES_CHANNEL_ID}>ㆍ<#${ROLES_CHANNEL_ID}>ㆍ<#${ANNOUNCE_CHANNEL_ID}>ㆍ<#${EXTRA_CHANNEL_ID}>`,
    ].join('\n');

    await channel.send({ content: message, files: [attachment] });
    console.log(`✓ Welcomed ${member.user.tag}`);
  } catch (err) {
    console.error('Error sending welcome message:', err);
  }
});

// ── Ready ────────────────────────────────────────────────────────────────────
client.once('clientReady', async (c) => {
  console.log(`✓ ${c.user.tag} online`);
  console.log(`✓ Welcome channel: ${WELCOME_CHANNEL_ID}`);
  for (const guild of c.guilds.cache.values()) {
    await registerCommands(c.user.id, guild.id);
  }
  console.log(`✓ /setup ready — choices: about | channels | rules`);
});

client.on('error', (err) => console.error('Discord client error:', err));

const token = process.env.DISCORD_BOT_TOKEN;
if (!token) {
  console.error('ERROR: DISCORD_BOT_TOKEN environment variable is not set.');
  process.exit(1);
}

client.login(token);
