/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./styles.css";

import { playAudio } from "@api/AudioPlayer";
import { showNotification } from "@api/Notifications";
import definePlugin from "@utils/types";
import { User } from "@vencord/discord-types";
import { ChannelStore, MediaEngineStore, SelectedChannelStore, showToast, VoiceActions } from "@webpack/common";

import { SlotIndicator } from "./components/SlotIndicator";
import { settings } from "./settings";
import { getVoiceSlotEntries, seedDefaultKeybinds, slotAction, SLOTS } from "./utils";

function toggleSlot(slot: number) {
    const channelId = SelectedChannelStore.getVoiceChannelId();
    if (!channelId) return;
    const channel = ChannelStore.getChannel(channelId);
    if (!channel) return;

    const entry = getVoiceSlotEntries(channel)[slot - 1];
    if (!entry) return;

    VoiceActions.toggleLocalMute(entry.user.id);

    const isMuted = MediaEngineStore.isLocalMute(entry.user.id);
    const name = entry.nick ?? entry.user.globalName ?? entry.user.username;
    const actionLabel = isMuted ? "Muted" : "Unmuted";

    if (settings.store.playSound) {
        playAudio(isMuted ? "mute" : "unmute", { volume: settings.store.soundVolume });
    }

    if (settings.store.showToast && document.hasFocus()) {
        showToast({ text: `${actionLabel} ${name} (Slot ${slot})` });
    }

    if (settings.store.showUnfocusedNotification && !document.hasFocus()) {
        showNotification({
            title: `${actionLabel} ${name}`,
            body: `Voice Slot ${slot}`,
            icon: entry.user.getAvatarURL(channel.guild_id, 64),
            noPersist: true
        });
    }
}

export default definePlugin({
    name: "VoiceSlotMute",
    description: "Locally mute people in your voice call with global keybinds based on their position in the list.",
    tags: ["Voice"],
    searchTerms: ["keybind", "mute", "slot", "overlay"],
    authors: [{ name: "hol", id: 0n }],
    settings,

    keybindActions: Object.fromEntries(SLOTS.map(slot => [slotAction(slot), {
        onTrigger: () => toggleSlot(slot),
        keyEvents: { keyup: false, keydown: true, blurred: true, focused: true }
    }])),
    keybindLabels: Object.fromEntries(SLOTS.map(slot => [slotAction(slot), `Mute Voice Slot ${slot}`])),
    keybindOptions: SLOTS.map(slot => ({
        id: `voice-slot-mute-${slot}`,
        value: slotAction(slot),
        label: `Mute Voice Slot ${slot}`
    })),

    patches: [
        {
            find: "DISCONNECT_FROM_VOICE_CHANNEL]",
            replacement: {
                match: /\[\i\.\i\.DISCONNECT_FROM_VOICE_CHANNEL/,
                replace: "...$self.keybindActions,$&"
            }
        },
        {
            find: ".PUSH_TO_TALK_PRIORITY:return",
            replacement: {
                match: /(?<=function\((\i)\)\{)(?=switch\(\1\)\{case \i\.\i\.UNASSIGNED:)/,
                replace: "if($1 in $self.keybindLabels)return $self.keybindLabels[$1];"
            }
        },
        {
            find: '"push-to-talk-priority"',
            replacement: {
                match: /=\[(\{id:.{0,25}value:\i\.\i\.UNASSIGNED)/,
                replace: "=[...$self.keybindOptions,$1"
            }
        },
        {
            find: ".VOICE_PANEL}}",
            replacement: {
                match: /\}\),children:\[(?=.{0,50}#{intl::PRIORITY_SPEAKER})/,
                replace: "$&$self.renderSlotIndicator(arguments[0]?.user),"
            }
        }
    ],

    renderSlotIndicator(user?: User) {
        return <SlotIndicator user={user} />;
    },

    start() {
        if (settings.store.seededDefaults) return;
        seedDefaultKeybinds(false);
        settings.store.seededDefaults = true;
    }
});
