import {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  AttachmentBuilder,
  ActivityType,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  PermissionFlagsBits,
  ChannelType,
  OverwriteType,
  Events,
} from "discord.js";
import path from "path";
import { fileURLToPath } from "url";
import "dotenv/config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ── Image Paths ───────────────────────────────────────────────────────────────
const ICON_PATH                = path.join(__dirname, "images", "gvor-icon.png");
const INFO_IMG_PATH            = path.join(__dirname, "images", "info.png");
const AFFILIATION_IMG_PATH     = path.join(__dirname, "images", "affiliation.png");
const SERVER_AFFILIATIONS_PATH = path.join(__dirname, "images", "server-affiliations.png");
const MUTE_TIP_IMG_PATH        = path.join(__dirname, "images", "mute-tip.png");
const GENERAL_IMG_PATH         = path.join(__dirname, "images", "generalsupport.png");
const STAFF_IMG_PATH           = path.join(__dirname, "images", "staffreport.png");
const CIV_IMG_PATH             = path.join(__dirname, "images", "civreport.png");

// ── Config ────────────────────────────────────────────────────────────────────
const TOKEN      = process.env.DISCORD_BOT_TOKEN;
const STAFF_ROLE = "1470065459763220653";
const CATEGORY   = "1470548713465446462";
const COLOR      = 0x77b7e7;
const FOOTER     = "Greenville Oasis Roleplay";
const COMMUNITY_AFFILIATIONS_CHANNEL = "community-affiliations";

if (!TOKEN) throw new Error("Missing DISCORD_BOT_TOKEN in your .env file.");

// ── In-memory ticket tracker ──────────────────────────────────────────────────
const ticketData = new Map();

// ── Discord client ────────────────────────────────────────────────────────────
const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages],
});

// ── Helpers ───────────────────────────────────────────────────────────────────
function icon() {
  return new AttachmentBuilder(ICON_PATH, { name: "gvor-icon.png" });
}

function footer() {
  return { text: FOOTER, iconURL: "attachment://gvor-icon.png" };
}

function ticketControls() {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("claim_ticket")
      .setLabel("Claim")
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId("close_ticket")
      .setLabel("Close Ticket")
      .setStyle(ButtonStyle.Danger),
  );
}

// ── Ready ─────────────────────────────────────────────────────────────────────
client.once(Events.ClientReady, (bot) => {
  console.log(`✅ Logged in as ${bot.user.tag}`);
  bot.user.setActivity("Greenville Oasis Roleplay", { type: ActivityType.Watching });
});

// ── Auto-reply in #community-affiliations ─────────────────────────────────────
client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot) return;
  if (message.channel.name !== COMMUNITY_AFFILIATIONS_CHANNEL) return;

  const muteTip = new AttachmentBuilder(MUTE_TIP_IMG_PATH, { name: "mute-tip.png" });
  const embed = new EmbedBuilder()
    .setColor(COLOR)
    .setDescription(
      `> **Tired of the mentions? <a:bats:1483173593482530877>**\n` +
      `-# If you are tired of the mentions within the channel, heres the steps to stop them!\n\n` +
      `<:green_1:1483173746138284074> Hold on the channel (where it has the name of the channel)\n\n` +
      `<:green_2:1483173760029688012> Click on the button where it says "Mute Channel"\n\n` +
      `<:green_3:1483173777948016681> Then click "Until I turn it back on"\n` +
      `-# Any problems? Open a ticket in <#1476199946234368061>!`
    )
    .setThumbnail("attachment://mute-tip.png")
    .setFooter(footer());

  await message.reply({ embeds: [embed], files: [icon(), muteTip] });
});

// ── Interactions ──────────────────────────────────────────────────────────────
client.on(Events.InteractionCreate, async (interaction) => {

  // ── /membercount ─────────────────────────────────────────────────────────
  if (interaction.isChatInputCommand() && interaction.commandName === "membercount") {
    const guild = interaction.guild;
    if (!guild) return interaction.reply({ content: "Server only.", ephemeral: true });

    const embed = new EmbedBuilder()
      .setColor(COLOR)
      .setTitle("Members")
      .setDescription(`${guild.memberCount}`)
      .setFooter(footer());
    await interaction.reply({ embeds: [embed], files: [icon()] });
  }

  // ── /setup-info ──────────────────────────────────────────────────────────
  if (interaction.isChatInputCommand() && interaction.commandName === "setup-info") {
    const channel = interaction.channel;
    if (!channel) return;

    const infoImg = new AttachmentBuilder(INFO_IMG_PATH, { name: "info.png" });
    const imageEmbed = new EmbedBuilder().setColor(COLOR).setImage("attachment://info.png");
    const textEmbed = new EmbedBuilder()
      .setColor(COLOR)
      .setDescription(
        `<:green_arrow:1483173845501345792> We welcome you to **Greenville Oasis Roleplay!** We are a third-party Greenville Roleplay community dedicated to providing a high-quality, civilian-focused experience. Our goal is to ensure __every member__ enjoys a professional and immersive environment.\n\n` +
        `<:dot:1483173724369977425> To get started, we **highly** recommend you taking a look at our __roleplay regulations and discord server__ information to avoid possible moderation. **Questions? Make your way over to <#1476199946234368061>!**`
      )
      .setFooter(footer());

    const row = new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId("info_select")
        .setPlaceholder("Select an option")
        .addOptions(
          new StringSelectMenuOptionBuilder().setValue("info_guidelines").setLabel("Server Guidelines").setEmoji({ id: "1483174273718816892", name: "pink_information" }),
          new StringSelectMenuOptionBuilder().setValue("info_rp").setLabel("Roleplay Guidelines").setEmoji({ id: "1483174229410185451", name: "pink_faq" }),
          new StringSelectMenuOptionBuilder().setValue("info_vehicles").setLabel("Restricted Vehicles").setEmoji({ id: "1483173686889418843", name: "car" }),
          new StringSelectMenuOptionBuilder().setValue("info_perks").setLabel("Server Perks").setEmoji({ id: "1483173577472737363", name: "GVRA_money" }),
          new StringSelectMenuOptionBuilder().setValue("info_roblox").setLabel("ROBLOX Group").setEmoji({ id: "1483469860607623179", name: "pink_roblox" }),
        ),
    );

    await channel.send({ embeds: [imageEmbed, textEmbed], files: [icon(), infoImg], components: [row] });
    await interaction.reply({ content: "Info panel posted!", ephemeral: true });
  }

  // ── /setup-affiliation ───────────────────────────────────────────────────
  if (interaction.isChatInputCommand() && interaction.commandName === "setup-affiliation") {
    const channel = interaction.channel;
    if (!channel) return;

    const affImg = new AttachmentBuilder(AFFILIATION_IMG_PATH, { name: "affiliation.png" });
    const imageEmbed = new EmbedBuilder().setColor(COLOR).setImage("attachment://affiliation.png");
    const textEmbed = new EmbedBuilder()
      .setColor(COLOR)
      .setDescription(
        `**Affiliation Requirements <:ribbon:1483569369593286859>**\n` +
        `-# <:red_endreply:1483469956355194902> If your server does not meet our requirements, you are welcome to explore a paid partnership through our Roblox group.\n\n` +
        `<:pink_dash:1483174213627150426> 0 - 100 Members will not be pinged within our community; however, you are required to use an @everyone ping for us.\n` +
        `<:pink_dash:1483174213627150426> 100 - 125 Members will receive an @here ping within our community; however, you are required to use an @everyone ping for us.\n` +
        `<:pink_dash:1483174213627150426> 125+ Members will receive an @everyone ping in both communities.\n` +
        `-# This list is subject to change weekly.\n\n` +
        `<:dot:1483173724369977425> You **must** stay in our server to avoid your partnership being **TERMINATED.**\n` +
        `-# Your server must be __Rensselaer County, Greenville Wisconsin, or Mojave Valley based.__`
      )
      .setFooter(footer());

    const row = new ActionRowBuilder().addComponents(
      new StringSelectMenuBuilder()
        .setCustomId("affiliation_select")
        .setPlaceholder("Select an option")
        .addOptions(
          new StringSelectMenuOptionBuilder().setValue("affiliation_roblox").setLabel("ROBLOX Group").setEmoji({ id: "1483469860607623179", name: "pink_roblox" }),
        ),
    );

    await channel.send({ embeds: [imageEmbed, textEmbed], files: [icon(), affImg], components: [row] });
    await interaction.reply({ content: "Affiliation panel posted!", ephemeral: true });
  }

  // ── /setup-server-affiliations ───────────────────────────────────────────
  if (interaction.isChatInputCommand() && interaction.commandName === "setup-server-affiliations") {
    const channel = interaction.channel;
    if (!channel) return;

    const serverAffImg = new AttachmentBuilder(SERVER_AFFILIATIONS_PATH, { name: "server-affiliations.png" });
    const imageEmbed = new EmbedBuilder().setColor(COLOR).setImage("attachment://server-affiliations.png");
    const textEmbed = new EmbedBuilder()
      .setColor(COLOR)
      .setDescription(
        `### **<a:pink_wiggledstar:1483469925912809555> Greenville Oasis Roleplay, Server Affiliations**\n\n` +
        `<:dot:1483173724369977425> At Greenville Oasis Roleplay, we are dedicated to helping other communities grow. We also want to thrive along with to gain visibility & success. You may request a partnership with us through our ⁠tickets channel. **You must read over <#1474971590671339705> to ensure you know what ping you are getting.**`
      )
      .setFooter(footer());

    await channel.send({ embeds: [imageEmbed, textEmbed], files: [icon(), serverAffImg] });
    await interaction.reply({ content: "Server affiliations panel posted!", ephemeral: true });
  }

  // ── Ticket dropdown → show modal ─────────────────────────────────────────
  if (interaction.isStringSelectMenu() && interaction.customId === "ticket_select") {
    const selected = interaction.values[0];

    if (selected === "ticket_general") {
      const modal = new ModalBuilder().setCustomId("modal_general").setTitle("General Support");
      modal.addComponents(
        new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId("question").setLabel("Question/Inquiry").setPlaceholder("Please describe your question or inquiry here...").setStyle(TextInputStyle.Paragraph).setRequired(true),
        ),
        new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId("additional").setLabel("Additional Information").setPlaceholder("Any additional information you'd like to provide...").setStyle(TextInputStyle.Paragraph).setRequired(false),
        ),
      );
      await interaction.showModal(modal);
    }

    if (selected === "ticket_civilian") {
      const modal = new ModalBuilder().setCustomId("modal_civilian").setTitle("Civilian Report");
      modal.addComponents(
        new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId("user").setLabel("User you are reporting").setPlaceholder("Enter their username...").setStyle(TextInputStyle.Short).setRequired(true),
        ),
        new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId("what").setLabel("What they did").setPlaceholder("Describe what they did...").setStyle(TextInputStyle.Paragraph).setRequired(true),
        ),
        new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId("proof").setLabel("Proof").setPlaceholder("Provide links to screenshots or video clips...").setStyle(TextInputStyle.Paragraph).setRequired(true),
        ),
      );
      await interaction.showModal(modal);
    }

    if (selected === "ticket_staff") {
      const modal = new ModalBuilder().setCustomId("modal_staff").setTitle("Staff Report");
      modal.addComponents(
        new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId("user").setLabel("User you are reporting").setPlaceholder("Enter the staff member's username...").setStyle(TextInputStyle.Short).setRequired(true),
        ),
        new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId("what").setLabel("What they did").setPlaceholder("Describe what they did incorrectly...").setStyle(TextInputStyle.Paragraph).setRequired(true),
        ),
        new ActionRowBuilder().addComponents(
          new TextInputBuilder().setCustomId("proof").setLabel("Proof").setPlaceholder("Provide links to screenshots or video clips...").setStyle(TextInputStyle.Paragraph).setRequired(true),
        ),
      );
      await interaction.showModal(modal);
    }
  }

  // ── Info dropdown → ephemeral reply ─────────────────────────────────────
  if (interaction.isStringSelectMenu() && interaction.customId === "info_select") {
    const selected = interaction.values[0];

    if (selected === "info_guidelines") {
      const embed = new EmbedBuilder()
        .setColor(COLOR)
        .setDescription(
          `**Greenville Oasis Roleplay, Server Guidelines <:pink_information:1483174273718816892>**\n\n` +
          `**__1:__ ➜ Discord TOS**\n<:pink_dash:1483174213627150426> All members of this community are expected to follow the Discord Terms of Service. When interacting with others in this server, please be mindful and responsible with what you share. This applies to all content including messages, images, videos, and GIFs posted in any channel.\n\n` +
          `**__2:__ ➜ Roblox TOS**\n<:pink_dash:1483174213627150426> If you take part in a roleplay session within Greenville Oasis Roleplay, you must fully comply with the Roblox Terms of Service. Failure to follow these rules will lead to an unappealable ban from GVOR.\n\n` +
          `**__3:__ ➜ Age Requirement**\n<:pink_dash:1483174213627150426> Anyone that does not meet Discord's minimum age requirement is not permitted to be in the server or participate in roleplay sessions. If you are found to be underage, you will be banned from Greenville Oasis Roleplay.\n\n` +
          `**__4:__ ➜ Leaking**\n<:pink_dash:1483174213627150426> Sharing or leaking anyone's personal information such as adresses, numbers, or similar private details is strictly prohibited. We have a zero-tolerance policy for this behavior. Any violation will result in an unappealable ban from GVOR.\n\n` +
          `**__5:__ ➜ NSFW**\n<:pink_dash:1483174213627150426> Any form of inappropriate behavior including actions, images, or language is strictly prohibited at all times. Posting NSFW content in media channels is not allowed, and discussing NSFW topics in voice chats or lounges is also not allowed. These standards follow Discord's platform rules. Violating this rule will result in a permanent ban and be reported to Discord.\n\n` +
          `**__6:__ ➜ Threats**\n<:pink_dash:1483174213627150426> Any form of threats directed at our community or toward any member within roleplay sessions or server channels will result in immediate disciplinary action within GVOR.\n\n` +
          `**__7:__ ➜ Alternative Accounts**\n<:pink_dash:1483174213627150426> Alternative accounts are not permitted in Greenville Oasis Roleplay unless you have prior permission or a valid reason approved by staff. Using an alternate account to spy on, disrupt, or leak roleplay sessions or server activity will result in an unappealable ban.\n\n` +
          `**__8:__ ➜ Verification**\n<:pink_dash:1483174213627150426> Please make sure you are verified with the correct Roblox account before joining any of our roleplay sessions. If your username is not listed or cannot be confirmed within the server, you may be removed from sessions and treated as a potential leaker, which can result in a ban.\n\n` +
          `**__9:__ ➜ Respect**\n<:pink_dash:1483174213627150426> Please treat all staff members and fellow participants with respect within Greenville Oasis Roleplay and during roleplay sessions. Harassment or disrespectful behavior may result in moderation actions, depending on the severity of the situation.\n\n` +
          `**__10:__ ➜ Language**\n<:pink_dash:1483174213627150426> Please try to keep swearing to a minimum as you also must always use English when speaking or typing in all sessions and server channels. English is the primary language of Greenville Oasis Roleplay, which helps staff and members communicate clearly and consistently.`
        )
        .setFooter(footer());
      await interaction.reply({ embeds: [embed], files: [icon()], ephemeral: true });
    }

    if (selected === "info_rp") {
      const embed = new EmbedBuilder()
        .setColor(COLOR)
        .setDescription(
          `**__1:__ ➜ Peactime + FRP speeds**\n` +
          `> <:dot:1483173724369977425> Strict Peactime:\n-# FRP speeds are 65 and NO crimes are allowed with the exceptions of running stop signs. Double infractions are turned on at this time.\n` +
          `> <:dot:1483173724369977425> Normal Peactime:\n-# FRP speeds are 80 and minor crimes are allowed such as drifting, running stop signs, and breaking things.\n` +
          `> <:dot:1483173724369977425> Peacetime OFF:\n-# FRP speeds are 95(Priority is 130 and LEO is 160) and SOME crimes are allowed like robbing, hitting **objects** (not cars) and running.\n` +
          `> <:dot:1483173724369977425> Construction FRP\n-# FRP speeds are 35 and you should be driving with EXTRA caution.\n\n` +
          `**__2:__ ➜ 911-Call-Centers**\n<:pink_dash:1483174213627150426> Make sure to utilize 911-call-center-1 and 911-call-center-2 depending on which server you are in. Only ask for the departments that are online at the time, if none are online your message will be deleted.\n\n` +
          `**__3:__ ➜ Vehicles**\n<:pink_dash:1483174213627150426> If you are caught driving restricted vehicles without the correct permissions you will be moderated. There is an exception when the PRIO holder has priority, but it is only that time.\n\n` +
          `**__4:__ ➜ Common Knowledge**\n<:pink_dash:1483174213627150426> Use common knowledge, if something wasn't stated on here that you think you could get moderated for you probably shouldn't do it. Such as respawning without permissions, or hit and then proceeding to run. What myself and the GVOR management team asks is for you to just think before you do a border line risky move.\n\n` +
          `**__5:__ ➜ P/S**\n<:pink_dash:1483174213627150426> If their is P/S online with their sirens on, when you are driving we kindly ask you to move over. This also goes for staff cars with active lights and sirens.\n\n` +
          `**__6:__ ➜ House Claiming**\n<:pink_dash:1483174213627150426> Here in GVOR house claiming is always on, the host will not put it in their startup message because of that.\n\n` +
          `**__7:__ ➜ Shop**\n<:pink_dash:1483174213627150426> If you would like to buy something from the shop, please click [here.](https://www.roblox.com/communities/698466312/Rensselaer-County-Roleplay-Pines#!/store) These are some things available for purchase in <#1470094028602216711>!\n\n` +
          `**__8:__ ➜ FRP**\n<:pink_dash:1483174213627150426> This is just common knowledge, no reckless driving, cutting users off, running over people, or anything deemed reckless will result in heavy moderation. If you would like to know if you can do something / want to get permissions from the host to do something, just say it in chat by following this format: !host (question / inquiry)`
        )
        .setFooter(footer());
      await interaction.reply({ embeds: [embed], files: [icon()], ephemeral: true });
    }

    if (selected === "info_vehicles") {
      const embed = new EmbedBuilder()
        .setColor(COLOR)
        .setDescription(`Click [__here__](https://docs.google.com/document/d/12rigYHos4-bKSxpMoO0MhiSik4B2FeUKwUpuGgyKueI/edit?tab=t.0) to access the **Restricted Vehicles List.**`)
        .setFooter(footer());
      await interaction.reply({ embeds: [embed], files: [icon()], ephemeral: true });
    }

    if (selected === "info_perks") {
      const embed = new EmbedBuilder()
        .setColor(COLOR)
        .setDescription(
          `**Greenville Oasis Roleplay, Boosting Perks** <:GVRA_money:1483173577472737363>\n\n` +
          `> 1 Boost:\n<:dot:1483173724369977425> Image Permissions\n<:dot:1483173724369977425> Early Access\n<:dot:1483173724369977425> Custom <@&1472050792453378201> role.\n\n` +
          `> 2 Boosts:\n<:dot:1483173724369977425> All perks for __1 boost.__\n<:dot:1483173724369977425> Restricted Vehicles Access\n<:dot:1483173724369977425> Custom Role **(Same color as <@&1470065078828138608>)**\n\n` +
          `> 3+ Boosts\n<:dot:1483173724369977425> All perks for __1 + 2 boosts.__\n<:dot:1483173724369977425> Custom Role **(Any color / gradient)**\n<:dot:1483173724369977425> **FULLY** Restricted Vehicles Access`
        )
        .setFooter(footer());
      await interaction.reply({ embeds: [embed], files: [icon()], ephemeral: true });
    }

    if (selected === "info_roblox") {
      const embed = new EmbedBuilder()
        .setColor(COLOR)
        .setDescription(`You must click **[here](https://www.roblox.com/communities/698466312/Rensselaer-County-Roleplay-Pines#!/store)** to access the **'ROBLOX'** Group`)
        .setFooter(footer());
      await interaction.reply({ embeds: [embed], files: [icon()], ephemeral: true });
    }
  }

  // ── Affiliation dropdown ─────────────────────────────────────────────────
  if (interaction.isStringSelectMenu() && interaction.customId === "affiliation_select") {
    if (interaction.values[0] === "affiliation_roblox") {
      const embed = new EmbedBuilder()
        .setColor(COLOR)
        .setDescription(`You must click **[here](https://www.roblox.com/communities/698466312/Rensselaer-County-Roleplay-Pines#!/store)** to access the **'ROBLOX'** Group`)
        .setFooter(footer());
      await interaction.reply({ embeds: [embed], files: [icon()], ephemeral: true });
    }
  }

  // ── Ticket buttons ───────────────────────────────────────────────────────
  if (interaction.isButton()) {
    const channel = interaction.channel;

    if (interaction.customId === "claim_ticket") {
      if (!interaction.member.roles.cache.has(STAFF_ROLE)) {
        return interaction.reply({ content: "Only Staff Team members can claim tickets.", ephemeral: true });
      }
      await interaction.reply({
        content: `<:green_arrow:1483173863037730938> <@${interaction.user.id}> will be taking care of this ticket. **Any assistance** may reach out to that user.`,
      });
      const disabledRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("claim_ticket").setLabel("Claimed").setStyle(ButtonStyle.Primary).setDisabled(true),
        new ButtonBuilder().setCustomId("close_ticket").setLabel("Close Ticket").setStyle(ButtonStyle.Danger),
      );
      await interaction.message.edit({ components: [disabledRow] });
    }

    if (interaction.customId === "close_ticket") {
      const confirmRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId("confirm_close").setLabel("Close").setStyle(ButtonStyle.Danger),
      );
      await interaction.reply({
        content: "Are you sure you want to **close** your ticket? This cannot be **undone**.",
        components: [confirmRow],
        ephemeral: true,
      });
    }

    if (interaction.customId === "confirm_close") {
      await interaction.reply({ content: "Closing ticket...", ephemeral: true });
      const info = ticketData.get(channel.id);
      const closeTime = Math.floor(Date.now() / 1000);

      if (info) {
        try {
          const creator = await client.users.fetch(info.creatorId);
          const dmEmbed = new EmbedBuilder()
            .setColor(COLOR)
            .setDescription(
              `### Ticket Closed\n` +
              `Thank you for opening a ticket in Greenville Oasis Roleplay™. Your ticket has now been closed. If you need any additional assistance please feel free to open a new ticket. We hope you got assistance with what you needed.\n\n` +
              `**Ticket ID**\n${channel.id}\n\n` +
              `**Ticket Open**\n<t:${info.openTime}:F>\n\n` +
              `**Ticket Close**\n<t:${closeTime}:F>\n\n` +
              `**Closed By**\n<@${interaction.user.id}>`
            )
            .setFooter(footer());
          await creator.send({ embeds: [dmEmbed], files: [icon()] });
        } catch {
          // User has DMs disabled — silently continue
        }
        ticketData.delete(channel.id);
      }

      await channel.delete();
    }
  }

  // ── Modal submissions → create ticket channel ─────────────────────────────
  if (interaction.isModalSubmit()) {
    const guild = interaction.guild;
    if (!guild) return;

    const user = interaction.user;
    const safeName = user.username.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 20);

    async function createTicketChannel(channelName) {
      const ch = await guild.channels.create({
        name: channelName,
        type: ChannelType.GuildText,
        parent: CATEGORY,
        permissionOverwrites: [
          { id: guild.roles.everyone.id, type: OverwriteType.Role, deny: [PermissionFlagsBits.ViewChannel] },
          { id: STAFF_ROLE, type: OverwriteType.Role, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles] },
          { id: user.id, type: OverwriteType.Member, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles] },
        ],
      });
      ticketData.set(ch.id, { creatorId: user.id, openTime: Math.floor(Date.now() / 1000) });
      return ch;
    }

    if (interaction.customId === "modal_general") {
      const question   = interaction.fields.getTextInputValue("question");
      const additional = interaction.fields.getTextInputValue("additional");

      await interaction.deferReply({ ephemeral: true });
      const ticketCh = await createTicketChannel(`ticket-general-${safeName}`);

      const img = new AttachmentBuilder(GENERAL_IMG_PATH, { name: "generalsupport.png" });
      const embed = new EmbedBuilder()
        .setColor(COLOR)
        .setDescription(
          `**Welcome to General Support!** <a:heartexclamation:1483174138695909447>\n` +
          `> <:red_endreply:1483469956355194902> Within General Support, you are able to open tickets for any questions or queries about the server, claiming server perks, having issues around the server or to appeal for infractions or warnings you believe are false. __This may also be used for partnership requests!__\n\n` +
          `**Question/Inquiry:** ${question}\n` +
          `**Additional Information:** ${additional || "N/A"}\n\n` +
          `-# If this is for a partnership, please make sure you are informed of what it is in <#1474971590671339705>.`
        )
        .setImage("attachment://generalsupport.png")
        .setFooter(footer());

      await ticketCh.send({ content: `<@&${STAFF_ROLE}> <@${user.id}>`, embeds: [embed], files: [icon(), img] });
      await ticketCh.send({ components: [ticketControls()] });
      await interaction.editReply({ content: `Your ticket has been created: ${ticketCh}` });
    }

    if (interaction.customId === "modal_civilian") {
      const reportedUser = interaction.fields.getTextInputValue("user");
      const whatDid      = interaction.fields.getTextInputValue("what");
      const proof        = interaction.fields.getTextInputValue("proof");

      await interaction.deferReply({ ephemeral: true });
      const ticketCh = await createTicketChannel(`ticket-civilian-${safeName}`);

      const img = new AttachmentBuilder(CIV_IMG_PATH, { name: "civreport.png" });
      const embed = new EmbedBuilder()
        .setColor(COLOR)
        .setDescription(
          `**Welcome to Civilian Reports!** <a:heartexclamation:1483174138695909447>\n` +
          `> <:red_endreply:1483469956355194902> Within Civilian Reports you may report a civilian for something they did, said, or something else. **DMs are not moderated unless high command thinks that it is serious enough that something should be done.**\n\n` +
          `**User you are reporting:** ${reportedUser}\n` +
          `**What they did:** ${whatDid}\n` +
          `**Proof:** ${proof}`
        )
        .setImage("attachment://civreport.png")
        .setFooter(footer());

      await ticketCh.send({ content: `<@&${STAFF_ROLE}> <@${user.id}>`, embeds: [embed], files: [icon(), img] });
      await ticketCh.send({ components: [ticketControls()] });
      await interaction.editReply({ content: `Your ticket has been created: ${ticketCh}` });
    }

    if (interaction.customId === "modal_staff") {
      const reportedUser = interaction.fields.getTextInputValue("user");
      const whatDid      = interaction.fields.getTextInputValue("what");
      const proof        = interaction.fields.getTextInputValue("proof");

      await interaction.deferReply({ ephemeral: true });
      const ticketCh = await createTicketChannel(`ticket-staff-${safeName}`);

      const img = new AttachmentBuilder(STAFF_IMG_PATH, { name: "staffreport.png" });
      const embed = new EmbedBuilder()
        .setColor(COLOR)
        .setDescription(
          `**Welcome to Staff Reports!** <a:heartexclamation:1483174138695909447>\n` +
          `> <:red_endreply:1483469956355194902> Within Staff Reports you may report a staff member for something they did or how they handled a situation. **Please ensure you have proof before filing a report.**\n\n` +
          `**User you are reporting:** ${reportedUser}\n` +
          `**What they did:** ${whatDid}\n` +
          `**Proof:** ${proof}`
        )
        .setImage("attachment://staffreport.png")
        .setFooter(footer());

      await ticketCh.send({ content: `<@&${STAFF_ROLE}> <@${user.id}>`, embeds: [embed], files: [icon(), img] });
      await ticketCh.send({ components: [ticketControls()] });
      await interaction.editReply({ content: `Your ticket has been created: ${ticketCh}` });
    }
  }
});

client.login(TOKEN);
